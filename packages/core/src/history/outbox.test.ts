import { describe, expect, it } from "vitest";
import { createHistoryEngine, isNetworkError, isRetryableHistoryError } from "./engine";
import { createHttpHistoryAdapter, HttpStatusError } from "./http-adapters";
import {
  createMemoryHistoryRepository,
  createMemoryLocalHistoryStore,
  createMemoryPendingHistoryQueue,
  createMemoryRemoteHistoryAdapter,
  createMemoryUserHistoryCache,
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

const JOHN_3: VisitInput = {
  kind: "chapter",
  itemKey: "giang/3",
  bookSlug: "giang",
  chapter: 3,
  title: "Tái sinh bởi Thánh Linh",
  subtitle: "Giăng 3",
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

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

describe("isNetworkError & isRetryableHistoryError", () => {
  it("classifies transport/offline errors in isNetworkError and adds transient 408/429/5xx in isRetryableHistoryError", () => {
    expect(isNetworkError(new TypeError("Failed to fetch"))).toBe(true);
    expect(isNetworkError(new TypeError("Network request failed"))).toBe(true);
    expect(isNetworkError(new Error("fetch failed"))).toBe(true);
    expect(isNetworkError(new Error("Device offline"))).toBe(true);
    expect(isNetworkError(new Error("HTTP 400"))).toBe(false);
    expect(isNetworkError(new Error("HTTP 500"))).toBe(false);
    expect(isNetworkError(new Error("Session expired"))).toBe(false);

    expect(isRetryableHistoryError(new TypeError("Failed to fetch"))).toBe(true);
    expect(isRetryableHistoryError(new HttpStatusError(408))).toBe(true);
    expect(isRetryableHistoryError(new HttpStatusError(429))).toBe(true);
    expect(isRetryableHistoryError(new HttpStatusError(503))).toBe(true);
    expect(isRetryableHistoryError(Object.assign(new Error("WorkOS unavailable"), { status: 503 }))).toBe(true);
    expect(isRetryableHistoryError(new HttpStatusError(400))).toBe(false);
    expect(isRetryableHistoryError(new HttpStatusError(401))).toBe(false);
    expect(isRetryableHistoryError(new HttpStatusError(404))).toBe(false);
    expect(isRetryableHistoryError(new HttpStatusError(422))).toBe(false);
    expect(isRetryableHistoryError(new Error("Session expired"))).toBe(false);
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

    // Optimistic snapshot stayed intact (no rollback!), and 3 mutations sit in the outbox with id & userId.
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(3);
    expect(engine.getState().snapshot.progress.map((p) => p.itemKey)).toContain("thi-thien/23");
    expect(engine.getState().snapshot.progress.find((p) => p.itemKey === "thi-thien/23")?.completed).toBe(true);
    expect(engine.getState().snapshot.logs.map((l) => l.id)).not.toContain(genesisLogId);
    const queued = await pendingQueue.read();
    expect(queued.map((m) => m.kind)).toEqual(["visit", "complete", "delete_log"]);
    expect(queued.every((m) => m.userId === "user_1" && m.id.length > 0)).toBe(true);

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

  it("rolls back on non-retryable 4xx/auth errors while queueing transient 5xx/429 errors", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async (p) => {
        if (p.itemKey === "sang-the-ky/1") throw new HttpStatusError(400);
        throw new HttpStatusError(503);
      },
      setCompleted: async () => {
        throw new Error("Session expired");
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

    // Transient 503 queues into outbox instead of dropping the user's visit.
    await engine.recordVisit(PSALM_23);
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(1);
    expect(engine.getState().snapshot.progress.map((p) => p.itemKey)).toEqual(["thi-thien/23"]);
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

  it("cleans up queued visit + orphaned queued complete on offline synthetic delete, and preserves user-scoped outbox on sign-out", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");
    let offline = false;

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.recordVisit(p);
      },
      setCompleted: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.setCompleted(p);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Offline visit + complete for an item with NO prior server row.
    offline = true;
    await engine.recordVisit(GENESIS_1);
    await engine.toggleCompleted({ ...GENESIS_1, completed: true });
    const synthId = engine.getState().snapshot.logs[0].id;
    expect(isSyntheticLogId(synthId)).toBe(true);
    expect(engine.getState().pendingCount).toBe(2);

    // Deleting the unsynced synthetic log removes BOTH the queued visit and its orphaned queued complete.
    await engine.deleteLog(synthId);
    expect(engine.getState().pendingCount).toBe(0);
    expect(engine.getState().snapshot.logs).toHaveLength(0);
    expect(await pendingQueue.read()).toEqual([]);

    // Queue another offline visit, then sign out -> UI resets to guest (pendingCount=0),
    // while user_1's scoped outbox entry is retained safely for when user_1 signs back in.
    await engine.recordVisit(PSALM_23);
    expect(engine.getState().pendingCount).toBe(1);
    engine.deactivateUser();
    expect(engine.getState().pendingCount).toBe(0);
    expect(engine.getState().snapshot.logs).toHaveLength(0);
    const remaining = await pendingQueue.read();
    expect(remaining).toHaveLength(1);
    expect(remaining[0].userId).toBe("user_1");

    // User 1 signs back in online -> preserved outbox flushes cleanly!
    offline = false;
    await engine.activateUser("user_1");
    expect(engine.getState().pendingCount).toBe(0);
    expect((await repo.fetchUserHistory("user_1")).progress.map((p) => p.itemKey)).toEqual(["thi-thien/23"]);
  });

  it("preserves queued complete when deleting a new offline synthetic visit for an item that already exists on the server", async () => {
    let clock = new Date(2026, 10, 24, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");
    let offline = false;

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.recordVisit(p);
      },
      setCompleted: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.setCompleted(p);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => clock });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Day 1 online: Genesis 1 is persisted on the server.
    await engine.recordVisit(GENESIS_1);

    // Day 2 offline: re-visit Genesis 1 (new synthetic log for day 2), toggle completed=true, then delete day 2's synthetic log.
    offline = true;
    clock = new Date(2026, 10, 25, 9, 0);
    await engine.recordVisit(GENESIS_1);
    await engine.toggleCompleted({ ...GENESIS_1, completed: true });
    const day2SynthLog = engine.getState().snapshot.logs.find((l) => l.readDate === "2026-11-25")!;
    expect(isSyntheticLogId(day2SynthLog.id)).toBe(true);

    await engine.deleteLog(day2SynthLog.id);
    // Day 2's queued visit was removed, but the queued complete stays because Genesis 1 already exists on the server.
    const remaining = await pendingQueue.read();
    expect(remaining.map((m) => m.kind)).toEqual(["complete"]);

    offline = false;
    await engine.refresh();
    const cloud = await repo.fetchUserHistory("user_1");
    expect(cloud.progress.find((p) => p.itemKey === "sang-the-ky/1")?.completed).toBe(true);
    expect(cloud.logs).toHaveLength(1);
    expect(cloud.logs[0].readDate).toBe("2026-11-24");
  });

  it("isolates outbox mutations across users on restart, direct switch, clearAll, and legacy entries without userId", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue([
      // Simulate a legacy persisted entry from before userId ownership was introduced.
      {
        id: "",
        userId: "",
        kind: "visit",
        queuedAt: now.toISOString(),
        payload: {
          kind: "chapter",
          itemKey: "giang/3",
          bookSlug: "giang",
          chapter: 3,
          title: JOHN_3.title,
          subtitle: JOHN_3.subtitle,
          readDate: "2026-11-25",
          readAt: now.toISOString(),
        },
      },
    ]);
    const repo = createMemoryHistoryRepository();
    let currentTokenUser: string | null = "user_a";
    let offline = false;

    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => currentTokenUser);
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
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.recordVisit(p);
      },
      setCompleted: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.setCompleted(p);
      },
      deleteLog: async (id) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.deleteLog(id);
      },
      clearAll: async () => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.clearAll();
      },
    };

    // Session 1: User A records Genesis 1 offline.
    const engine1 = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine1.hydrateLocal();
    await engine1.activateUser("user_a");
    expect(engine1.getState().pendingCount).toBe(0); // Legacy entry without userId is ignored.

    offline = true;
    await engine1.recordVisit(GENESIS_1);
    expect(engine1.getState().pendingCount).toBe(1);

    // Direct user switch A -> B while online: must NOT leak A's snapshot or flush A's outbox with B's token!
    offline = false;
    currentTokenUser = "user_b";
    await engine1.activateUser("user_b");

    expect(engine1.getState().pendingCount).toBe(0);
    expect(engine1.getState().snapshot.progress).toEqual([]);
    expect((await repo.fetchUserHistory("user_b")).progress).toEqual([]);
    expect((await repo.fetchUserHistory("user_a")).progress).toEqual([]);

    // User B queues Psalm 23 offline, then restarts into a fresh engine as User B -> only B's mutation flushes.
    offline = true;
    await engine1.recordVisit(PSALM_23);
    expect(engine1.getState().pendingCount).toBe(1);

    const engine2 = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine2.hydrateLocal();
    offline = false;
    await engine2.activateUser("user_b");

    expect(engine2.getState().pendingCount).toBe(0);
    expect((await repo.fetchUserHistory("user_b")).progress.map((p) => p.itemKey)).toEqual(["thi-thien/23"]);
    expect((await repo.fetchUserHistory("user_a")).progress).toEqual([]);

    // User B calls clearAll() -> must NOT delete User A's queued outbox entry!
    await engine2.clearAll();
    const afterBClear = await pendingQueue.read();
    expect(afterBClear.some((m) => m.userId === "user_a")).toBe(true);

    // Finally User A signs in -> User A's outbox flushes under User A's token (legacy entry still untouched).
    currentTokenUser = "user_a";
    await engine2.activateUser("user_a");
    expect(engine2.getState().pendingCount).toBe(0);
    expect((await repo.fetchUserHistory("user_a")).progress.map((p) => p.itemKey)).toEqual(["sang-the-ky/1"]);
    expect((await repo.fetchUserHistory("user_b")).progress).toEqual([]);
  });

  it("preserves concurrently enqueued mutations while a flush HTTP request is in flight", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createAsyncPendingQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    let offline = false;
    let blockGenesis = false;
    const genesisStarted = deferred<void>();
    const genesisGate = deferred<void>();
    const flushedKeys: string[] = [];

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        if (blockGenesis && p.itemKey === "sang-the-ky/1") {
          genesisStarted.resolve();
          await genesisGate.promise;
        }
        flushedKeys.push(`visit:${p.itemKey}`);
        return baseRemote.recordVisit(p);
      },
      setCompleted: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        flushedKeys.push(`complete:${p.itemKey}:${p.completed}`);
        return baseRemote.setCompleted(p);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Queue Genesis 1 while offline.
    offline = true;
    await engine.recordVisit(GENESIS_1);
    expect(engine.getState().pendingCount).toBe(1);

    // Start flushing Genesis 1 (in flight, blocked on gate).
    offline = false;
    blockGenesis = true;
    const flushPromise = engine.flushPending();
    await genesisStarted.promise;

    // While Genesis 1 flush is in flight, enqueue Psalm 23 visit and completion concurrently!
    await engine.recordVisit(PSALM_23);
    await engine.toggleCompleted({ ...PSALM_23, completed: true });
    expect(engine.getState().pendingCount).toBe(3);

    // Unblock Genesis 1 -> flush removes ONLY Genesis 1 by id and proceeds to flush Psalm 23 visit & complete.
    genesisGate.resolve();
    await flushPromise;

    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(0);
    expect(await pendingQueue.read()).toEqual([]);
    expect(flushedKeys).toEqual(["visit:sang-the-ky/1", "visit:thi-thien/23", "complete:thi-thien/23:true"]);

    const cloud = await repo.fetchUserHistory("user_1");
    expect(cloud.progress.map((p) => p.itemKey).sort()).toEqual(["sang-the-ky/1", "thi-thien/23"]);
    expect(cloud.progress.find((p) => p.itemKey === "thi-thien/23")?.completed).toBe(true);
  });

  it("deletes server-created log and does not resurrect it when deleteLog(synthId) arrives during an active queued visit flush", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createAsyncPendingQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    let offline = false;
    let blockVisit = false;
    const visitStarted = deferred<void>();
    const visitGate = deferred<void>();
    const deletedIds: string[] = [];

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        if (blockVisit) {
          visitStarted.resolve();
          await visitGate.promise;
        }
        return baseRemote.recordVisit(p);
      },
      deleteLog: async (id) => {
        if (offline) throw new TypeError("Failed to fetch");
        deletedIds.push(id);
        return baseRemote.deleteLog(id);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Offline visit -> synthetic log appears and visit sits in outbox.
    offline = true;
    await engine.recordVisit(GENESIS_1);
    const synthId = engine.getState().snapshot.logs[0].id;
    expect(isSyntheticLogId(synthId)).toBe(true);

    // Reconnect and trigger refresh() (which flushes queue then fetches history).
    offline = false;
    blockVisit = true;
    const refreshPromise = engine.refresh();
    await visitStarted.promise;

    // User deletes the synthetic log while its queued visit is actively flushing!
    const deletePromise = engine.deleteLog(synthId);
    expect(engine.getState().snapshot.logs).toHaveLength(0);

    // Unblock the visit -> engine resolves the real numeric server ID, skips resurrecting the log,
    // deletes it on the server, and refresh() finishes with 0 logs!
    visitGate.resolve();
    await Promise.all([refreshPromise, deletePromise]);

    expect(deletedIds).toHaveLength(1);
    expect(/^\d+$/u.test(deletedIds[0])).toBe(true);
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(0);
    expect(engine.getState().snapshot.logs).toHaveLength(0);
    expect((await repo.fetchUserHistory("user_1")).logs).toHaveLength(0);
  });

  it("drops deterministic 4xx poison pills (400/404/422) so subsequent mutations succeed, while retaining 401/429/5xx", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue([
      {
        id: "poison-404",
        userId: "user_1",
        kind: "complete",
        queuedAt: now.toISOString(),
        payload: { kind: "chapter", itemKey: "missing/99", completed: true },
      },
      {
        id: "poison-400",
        userId: "user_1",
        kind: "delete_log",
        queuedAt: now.toISOString(),
        logId: "not-a-number",
      },
      {
        id: "poison-422",
        userId: "user_1",
        kind: "visit",
        queuedAt: now.toISOString(),
        payload: {
          kind: "chapter",
          itemKey: "bad/1",
          bookSlug: "bad",
          chapter: 1,
          title: "Bad",
          subtitle: "Bad 1",
          readDate: "2026-11-25",
          readAt: now.toISOString(),
        },
      },
      {
        id: "valid-psalm",
        userId: "user_1",
        kind: "visit",
        queuedAt: now.toISOString(),
        payload: {
          kind: "chapter",
          itemKey: "thi-thien/23",
          bookSlug: "thi-thien",
          chapter: 23,
          title: PSALM_23.title,
          subtitle: PSALM_23.subtitle,
          readDate: "2026-11-25",
          readAt: now.toISOString(),
        },
      },
    ]);
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      setCompleted: async (p) => {
        if (p.itemKey === "missing/99") throw new HttpStatusError(404);
        return baseRemote.setCompleted(p);
      },
      recordVisit: async (p) => {
        if (p.itemKey === "bad/1") throw new HttpStatusError(422);
        return baseRemote.recordVisit(p);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // All three deterministic 4xx poison pills were dropped and Psalm 23 flushed cleanly!
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(0);
    expect(await pendingQueue.read()).toEqual([]);
    expect((await repo.fetchUserHistory("user_1")).progress.map((p) => p.itemKey)).toEqual(["thi-thien/23"]);

    // Verify retryable / auth errors (401, 408, 429, 503, Session expired, WorkosTokenError invalid_grant) are NOT dropped!
    const keptErrors: { label: string; err: unknown }[] = [
      { label: "401", err: new HttpStatusError(401) },
      { label: "408", err: new HttpStatusError(408) },
      { label: "429", err: new HttpStatusError(429) },
      { label: "503", err: new HttpStatusError(503) },
      { label: "session-expired", err: new Error("Session expired") },
      {
        label: "invalid-grant",
        err: Object.assign(new Error("invalid_grant"), {
          name: "WorkosTokenError",
          status: 400,
          errorCode: "invalid_grant",
        }),
      },
    ];
    for (const { label, err } of keptErrors) {
      const q = createMemoryPendingHistoryQueue([
        {
          id: `keep-${label}`,
          userId: "user_1",
          kind: "visit",
          queuedAt: now.toISOString(),
          payload: {
            kind: "chapter",
            itemKey: "sang-the-ky/1",
            bookSlug: "sang-the-ky",
            chapter: 1,
            title: GENESIS_1.title,
            subtitle: GENESIS_1.subtitle,
            readDate: "2026-11-25",
            readAt: now.toISOString(),
          },
        },
      ]);
      const retryEngine = createHistoryEngine({
        local: createMemoryLocalHistoryStore(),
        pendingQueue: q,
        remote: {
          ...baseRemote,
          recordVisit: async () => {
            throw err;
          },
        },
        now: () => now,
      });
      retryEngine.hydrateLocal();
      await retryEngine.activateUser("user_1");
      expect(retryEngine.getState().syncError).toBe("sync_failed");
      expect(retryEngine.getState().pendingCount).toBe(1);
      expect((await q.read()).map((m) => m.id)).toEqual([`keep-${label}`]);
    }
  });

  it("preserves strict FIFO ordering when new mutations arrive while outbox is non-empty", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    let offline = false;
    const callOrder: string[] = [];

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      recordVisit: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        callOrder.push(`visit:${p.itemKey}`);
        return baseRemote.recordVisit(p);
      },
      setCompleted: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        callOrder.push(`complete:${p.itemKey}:${p.completed}`);
        return baseRemote.setCompleted(p);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Offline: visit Genesis 1, then mark completed=true.
    offline = true;
    await engine.recordVisit(GENESIS_1);
    await engine.toggleCompleted({ ...GENESIS_1, completed: true });
    expect(engine.getState().pendingCount).toBe(2);

    // Back online (without calling flushPending first): user immediately toggles completed=false!
    // Must enqueue behind pending mutations and flush in exact FIFO order so completed=false wins!
    offline = false;
    await engine.toggleCompleted({ ...GENESIS_1, completed: false });

    expect(callOrder).toEqual([
      "visit:sang-the-ky/1",
      "complete:sang-the-ky/1:true",
      "complete:sang-the-ky/1:false",
    ]);
    expect(engine.getState().pendingCount).toBe(0);
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().snapshot.progress.find((p) => p.itemKey === "sang-the-ky/1")?.completed).toBe(false);
    expect((await repo.fetchUserHistory("user_1")).progress.find((p) => p.itemKey === "sang-the-ky/1")?.completed).toBe(
      false,
    );
  });

  it("loads per-user cached snapshot and replays pending outbox idempotently on offline cold start", async () => {
    let clock = new Date(2026, 10, 25, 8, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const userCache = createMemoryUserHistoryCache();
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
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.recordVisit(p);
      },
      setCompleted: async (p) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.setCompleted(p);
      },
      deleteLog: async (id) => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.deleteLog(id);
      },
      clearAll: async () => {
        if (offline) throw new TypeError("Failed to fetch");
        return baseRemote.clearAll();
      },
    };

    // Session 1 (online): read Genesis 1 -> persisted to server & userCache.
    const engine1 = createHistoryEngine({ local, remote, pendingQueue, userCache, now: () => clock });
    engine1.hydrateLocal();
    await engine1.activateUser("user_1");
    await engine1.recordVisit(GENESIS_1);
    const syncedSnapshotBeforeOffline = userCache.read("user_1")!;
    expect(syncedSnapshotBeforeOffline.progress).toHaveLength(1);

    // Go offline and read Psalm 23 + mark completed -> cached & queued.
    offline = true;
    clock = new Date(2026, 10, 25, 9, 0);
    await engine1.recordVisit(PSALM_23);
    await engine1.toggleCompleted({ ...PSALM_23, completed: true });
    expect(engine1.getState().pendingCount).toBe(2);

    // Cold-start session 2 completely OFFLINE: must immediately show Genesis 1 + Psalm 23 without double-counting!
    const engine2 = createHistoryEngine({ local, remote, pendingQueue, userCache, now: () => clock });
    engine2.hydrateLocal();
    await engine2.activateUser("user_1");

    expect(engine2.getState().pendingCount).toBe(2);
    expect(engine2.getState().syncError).toBe("sync_failed");
    expect(engine2.getState().snapshot.progress.map((p) => p.itemKey).sort()).toEqual([
      "sang-the-ky/1",
      "thi-thien/23",
    ]);
    expect(engine2.getState().snapshot.progress.find((p) => p.itemKey === "thi-thien/23")).toMatchObject({
      readCount: 1,
      completed: true,
    });

    // Also verify cold-start when userCache only has the pre-offline synced snapshot (outbox replay populates Psalm 23).
    userCache.write("user_1", syncedSnapshotBeforeOffline);
    const engine3 = createHistoryEngine({ local, remote, pendingQueue, userCache, now: () => clock });
    engine3.hydrateLocal();
    await engine3.activateUser("user_1");

    expect(engine3.getState().snapshot.progress.map((p) => p.itemKey).sort()).toEqual([
      "sang-the-ky/1",
      "thi-thien/23",
    ]);
    expect(engine3.getState().snapshot.progress.find((p) => p.itemKey === "thi-thien/23")).toMatchObject({
      readCount: 1,
      completed: true,
    });
  });

  it("queues offline mutations when createHttpHistoryAdapter's getAccessToken throws network, 429, or 5xx errors", async () => {
    const now = new Date(2026, 10, 25, 9, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();

    let tokenMode: "ok" | "network" | "503" | "429" | "revoked" = "ok";
    const postedUrls: string[] = [];

    const httpRemote = createHttpHistoryAdapter({
      baseUrl: "https://api.moingaymotdoan.xyz",
      getAccessToken: async () => {
        if (tokenMode === "network") throw new TypeError("Network request failed");
        if (tokenMode === "503") {
          throw Object.assign(new Error("WorkOS unavailable"), { name: "WorkosTokenError", status: 503 });
        }
        if (tokenMode === "429") {
          throw Object.assign(new Error("Rate limited"), { name: "WorkosTokenError", status: 429 });
        }
        if (tokenMode === "revoked") return null;
        return "valid-jwt";
      },
      fetchImpl: async (input, init) => {
        const url = String(input);
        const method = init?.method ?? "GET";
        if (method === "GET" && url.endsWith("/history")) {
          return new Response(JSON.stringify({ progress: [], logs: [] }), { status: 200 });
        }
        if (method === "POST" && url.endsWith("/history/visit")) {
          postedUrls.push(url);
          const body = JSON.parse(String(init?.body ?? "{}")) as {
            kind: "chapter" | "mood";
            itemKey: string;
            bookSlug: string | null;
            chapter: number | null;
            title: string;
            subtitle: string;
            readDate: string;
            readAt: string;
          };
          return new Response(
            JSON.stringify({
              progress: {
                kind: body.kind,
                itemKey: body.itemKey,
                bookSlug: body.bookSlug,
                chapter: body.chapter,
                title: body.title,
                subtitle: body.subtitle,
                firstReadAt: body.readAt,
                lastReadAt: body.readAt,
                readCount: 1,
                completed: false,
                completedAt: null,
              },
              log: {
                id: String(postedUrls.length),
                kind: body.kind,
                itemKey: body.itemKey,
                bookSlug: body.bookSlug,
                chapter: body.chapter,
                title: body.title,
                subtitle: body.subtitle,
                readDate: body.readDate,
                readAt: body.readAt,
              },
            }),
            { status: 200 },
          );
        }
        return new Response(null, { status: 404 });
      },
    });

    const engine = createHistoryEngine({ local, remote: httpRemote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Token refresh fails due to offline network error -> queued into outbox (NOT "Session expired" rollback!).
    tokenMode = "network";
    await engine.recordVisit(GENESIS_1);
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(1);

    // Token refresh fails due to WorkOS 503 -> queued behind Genesis 1.
    tokenMode = "503";
    await engine.recordVisit(PSALM_23);
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(2);

    // Token refresh fails due to WorkOS 429 -> queued behind Psalm 23.
    tokenMode = "429";
    await engine.recordVisit(JOHN_3);
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(3);

    // Token refresh recovers -> all 3 visits flush cleanly!
    tokenMode = "ok";
    await engine.flushPending();
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().pendingCount).toBe(0);
    expect(postedUrls).toHaveLength(3);

    // Real session revocation (getAccessToken returns null -> "Session expired") still rolls back live writes.
    tokenMode = "revoked";
    await engine.recordVisit({
      kind: "mood",
      itemKey: "binh-an",
      title: "Bình an",
      subtitle: "Chuyên mục",
    });
    expect(engine.getState().syncError).toBe("visit_failed");
    expect(engine.getState().pendingCount).toBe(0);
  });

  it("does not overwrite a direct mutation or userCache with a stale in-flight refresh response", async () => {
    const now = new Date(2026, 10, 25, 10, 0);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const userCache = createMemoryUserHistoryCache();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    let holdNextFetch = false;
    let releaseStaleFetch!: () => void;
    let markFetchStarted!: () => void;
    const fetchStarted = new Promise<void>((resolve) => {
      markFetchStarted = resolve;
    });

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      fetchHistory: async () => {
        if (!holdNextFetch) return baseRemote.fetchHistory();
        holdNextFetch = false;
        const staleSnapshot = await baseRemote.fetchHistory();
        markFetchStarted();
        await new Promise<void>((resolve) => {
          releaseStaleFetch = resolve;
        });
        return staleSnapshot;
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, userCache, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");

    // Start a refresh whose fetchHistory snapshot is still empty.
    holdNextFetch = true;
    const refreshPromise = engine.refresh();
    await fetchStarted;

    // While refresh is in flight, the reader opens Genesis 1 and marks it completed.
    await engine.recordVisit(GENESIS_1);
    await engine.toggleCompleted({ ...GENESIS_1, completed: true });

    // Now the stale empty refresh response resolves.
    releaseStaleFetch();
    await refreshPromise;

    expect(engine.getState().syncing).toBe(false);
    expect(engine.getState().syncError).toBeNull();
    expect(engine.getState().snapshot.progress.find((p) => p.itemKey === "sang-the-ky/1")).toMatchObject({
      completed: true,
    });
    expect(userCache.read("user_1")?.progress.find((p) => p.itemKey === "sang-the-ky/1")).toMatchObject({
      completed: true,
    });
  });

  it("serializes rapid same-key direct toggles so an older hung toggle cannot overwrite a newer toggle", async () => {
    const now = new Date(2026, 10, 25, 10, 30);
    const local = createMemoryLocalHistoryStore();
    const pendingQueue = createMemoryPendingHistoryQueue();
    const repo = createMemoryHistoryRepository();
    const baseRemote = createMemoryRemoteHistoryAdapter(repo, () => "user_1");

    let holdFirstToggle = true;
    let releaseFirstToggle!: () => void;
    let markFirstToggleStarted!: () => void;
    const firstToggleStarted = new Promise<void>((resolve) => {
      markFirstToggleStarted = resolve;
    });
    const receivedOrder: boolean[] = [];

    const remote: RemoteHistoryAdapter = {
      ...baseRemote,
      setCompleted: async (payload) => {
        receivedOrder.push(payload.completed);
        if (holdFirstToggle) {
          holdFirstToggle = false;
          markFirstToggleStarted();
          await new Promise<void>((resolve) => {
            releaseFirstToggle = resolve;
          });
        }
        return baseRemote.setCompleted(payload);
      },
    };

    const engine = createHistoryEngine({ local, remote, pendingQueue, now: () => now });
    engine.hydrateLocal();
    await engine.activateUser("user_1");
    await engine.recordVisit(GENESIS_1);

    const first = engine.toggleCompleted({ ...GENESIS_1, completed: true });
    await firstToggleStarted;

    // User immediately untoggles before the first request returns.
    const second = engine.toggleCompleted({ ...GENESIS_1, completed: false });
    expect(engine.getState().snapshot.progress.find((p) => p.itemKey === "sang-the-ky/1")?.completed).toBe(false);

    releaseFirstToggle();
    await Promise.all([first, second]);

    expect(receivedOrder).toEqual([true, false]);
    expect(engine.getState().snapshot.progress.find((p) => p.itemKey === "sang-the-ky/1")?.completed).toBe(false);
    expect((await repo.fetchUserHistory("user_1")).progress.find((p) => p.itemKey === "sang-the-ky/1")?.completed).toBe(
      false,
    );
  });
});
