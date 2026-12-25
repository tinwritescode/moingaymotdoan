import { describe, expect, it } from "vitest";
import { createHistoryEngine, isNetworkError } from "./engine";
import {
  createMemoryHistoryRepository,
  createMemoryLocalHistoryStore,
  createMemoryPendingHistoryQueue,
  createMemoryRemoteHistoryAdapter,
} from "./memory-adapters";
import type { PendingHistoryMutation, PendingHistoryQueue, RemoteHistoryAdapter } from "./ports";
import { isSyntheticLogId, type VisitInput } from "./types";

const GENESIS_1: VisitInput = {
  kind: "chapter",
  itemKey: "sang-the-ky/1",
  bookSlug: "sang-the-ky",
  chapter: 1,
  title: "Chúa dựng nên trời đất",
  subtitle: "Sáng-thế Ký 1",
};

const PSALM_23: VisitInput = {
  kind: "chapter",
  itemKey: "thi-thien/23",
  bookSlug: "thi-thien",
  chapter: 23,
  title: "Chúa là Đấng chăn giữ tôi",
  subtitle: "Thi-thiên 23",
};

function createAsyncPendingQueue(initial: PendingHistoryMutation[] = []): PendingHistoryQueue {
  let items = [...initial];
  const tick = () => new Promise<void>((r) => setTimeout(r, 0));
  return {
    async read() {
      await tick();
      return items.map((m) => ({ ...m }));
    },
    async enqueue(m) {
      await tick();
      items = [...items, { ...m }];
    },
    async replace(next) {
      await tick();
      items = next.map((m) => ({ ...m }));
    },
    async clear() {
      await tick();
      items = [];
    },
  };
}

describe("isNetworkError", () => {
  it("classifies transport/offline errors as retryable and HTTP status errors as non-retryable", () => {
    expect(isNetworkError(new TypeError("Failed to fetch"))).toBe(true);
    expect(isNetworkError(new TypeError("Network request failed"))).toBe(true);
    expect(isNetworkError(new Error("fetch failed"))).toBe(true);
    expect(isNetworkError(new Error("Device offline"))).toBe(true);
    expect(isNetworkError(new Error("HTTP 400"))).toBe(false);
    expect(isNetworkError(new Error("HTTP 500"))).toBe(false);
    expect(isNetworkError(new Error("Session expired"))).toBe(false);
  });
});

describe("createHistoryEngine offline outbox (pendingQueue)", () => {
  it("queues visit, complete, and deleteLog on network errors and flushes them FIFO on refresh()", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");
    let offline = false;

    const remote: RemoteHistoryAdapter = {
      fetchHistory: async () => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.fetchHistory();
      },
      syncGuest: async (items) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.syncGuest(items);
      },
      recordVisit: async (p) => {
        if (offline) throw new TypeError("Network request failed");
        return baseRemote.recordVisit(p);
      },
      setCompleted: async (p) => {
        if (offline) throw new TypeError("Network request failed");
        return baseRemote.setCompleted(p);
      },
      deleteLog: async (id) => {
        if (offline) throw new TypeError("Network request failed");
        return baseRemote.deleteLog(id);
      },
      clearAll: async () => {
        if (offline) throw new TypeError("Network request failed");
        return baseRemote.clearAll();
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Online seed: persist Genesis 1 so we have a real numeric log ID to delete later offline.
    await engine.recordVisit(GENESIS_1);
    const genesisLogId = engine.getState().snapshot.logs[0].id;
    expect(/^\d+$/u.test(genesisLogId)).toBe(true);

    // Go offline: record Psalm 23 visit, mark Psalm 23 completed, delete Genesis 1 log.
    offline = true;
    await engine.recordVisit(PSALM_23);
    await engine.toggleCompleted({ ...PSALM_23, completed: true });
    await engine.deleteLog(genesisLogId);

    // Optimistic snapshot stayed intact (no rollback!), and 3 mutations sit in the outbox.
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(3);
    expect(engine.getState().snapshot.progress.map((p) => p.itemKey)).toContain("thi-thien/23");
    expect(engine.getState().snapshot.progress.find((p) => p.itemKey === "thi-thien/23")?.completed).toBe(true);
    expect(engine.getState().snapshot.logs.map((l) => l.id)).not.toContain(genesisLogId);
    expect((await pendingQueue.read()).map((m) => m.kind)).toEqual(["visit", "complete", "delete_log"]);

    // Still offline -> refresh preserves optimistic snapshot and leaves all 3 mutations queued.
    await engine.refresh();
    expect(engine.getState().syncError).toBe("sync_failed");
    expect(engine.getState().pendingCount).toBe(3);
    expect(engine.getState().snapshot.progress.find((p) => p.itemKey === "thi-thien/23")?.completed).toBe(true);

    // Reconnect -> refresh flushes FIFO and reconciles with canonical server state.
    offline = false;
    await engine.refresh();

    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(0);
    expect(await pendingQueue.read()).toEqual([]);

    const cloud = await repo.fetchUserHistory("user_1");
    expect(cloud.progress.find((p) => p.itemKey === "thi-thien/23")).toMatchObject({
      completed: true,
      readCount: 1,
    });
    expect(cloud.logs.map((l) => l.itemKey)).toEqual(["thi-thien/23"]);
    expect(/^\d+$/u.test(engine.getState().snapshot.logs[0].id)).toBe(true);
  });

  it("still rolls back on non-network HTTP errors even when pendingQueue is configured", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async () => {
        throw new Error("HTTP 400");
      },
      setCompleted: async () => {
        throw new Error("HTTP 500");
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    await engine.recordVisit(GENESIS_1);
    expect(engine.getState().syncError).toBe("visit_failed");
    expect(engine.getState().pendingCount).toBe(0);
    expect(engine.getState().snapshot.progress).toHaveLength(0);

    await engine.toggleCompleted({ ...GENESIS_1, completed: true });
    expect(engine.getState().syncError).toBe("complete_failed");
    expect(engine.getState().pendingCount).toBe(0);
    expect(engine.getState().snapshot.progress).toHaveLength(0);
  });

  it("handles partial flush failure without double-replaying already-succeeded items", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createAsyncPendingQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    let mode: "offline" | "fail-second" | "online" = "offline";
    let visitCalls = 0;

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async (p) => {
        if (mode === "offline") throw new TypeError("Failed to fetch");
        visitCalls += 1;
        if (mode === "fail-second" && visitCalls === 2) {
          throw new TypeError("Network dropped mid-flush");
        }
        return baseRemote.recordVisit(p);
      },
      setCompleted: async (p) => {
        if (mode === "offline") throw new TypeError("Failed to fetch");
        return baseRemote.setCompleted(p);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Queue 2 visits while offline.
    await engine.recordVisit(GENESIS_1);
    await engine.recordVisit(PSALM_23);
    expect(engine.getState().pendingCount).toBe(2);

    // First item flushes, second drops offline.
    mode = "fail-second";
    await engine.flushPending();
    expect(engine.getState().syncError).toBe("sync_failed");
    expect(engine.getState().pendingCount).toBe(1);
    expect((await pendingQueue.read()).map((m) => (m.kind === "visit" ? m.payload.itemKey : ""))).toEqual([
      "thi-thien/23",
    ]);
    // Genesis 1 was persisted exactly once (readCount=1).
    expect((await repo.fetchUserHistory("user_1")).progress.find((p) => p.itemKey === "sang-the-ky/1")?.readCount).toBe(
      1,
    );

    // Full reconnect -> only Psalm 23 replays; Genesis 1 is NOT replayed a second time.
    mode = "online";
    await engine.refresh();
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(0);
    const cloud = await repo.fetchUserHistory("user_1");
    expect(cloud.progress.find((p) => p.itemKey === "sang-the-ky/1")?.readCount).toBe(1);
    expect(cloud.progress.find((p) => p.itemKey === "thi-thien/23")?.readCount).toBe(1);
  });

  it("drops a queued offline visit when its synthetic log is deleted before reconnect, and clears outbox on sign-out", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");
    let offline = true;

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.recordVisit(p);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    offline = false;
    await engine.activateUser("user_1");

    offline = true;
    await engine.recordVisit(GENESIS_1);
    const synthId = engine.getState().snapshot.logs[0].id;
    expect(isSyntheticLogId(synthId)).toBe(true);
    expect(engine.getState().pendingCount).toBe(1);

    // Deleting the offline synthetic log removes the queued visit cleanly.
    await engine.deleteLog(synthId);
    expect(engine.getState().pendingCount).toBe(0);
    expect(engine.getState().snapshot.logs).toHaveLength(0);

    // Queue another offline visit, then sign out -> outbox clears.
    await engine.recordVisit(PSALM_23);
    expect(engine.getState().pendingCount).toBe(1);
    engine.deactivateUser();
    expect(engine.getState().pendingCount).toBe(0);
    expect(await pendingQueue.read()).toEqual([]);
  });
});
