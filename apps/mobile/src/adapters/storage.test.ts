import {
  chapterItemKey,
  createHistoryEngine,
  createMemoryHistoryRepository,
  createMemoryRemoteHistoryAdapter,
  EMPTY_HISTORY,
  type PendingHistoryMutation,
  type RemoteHistoryAdapter,
} from "@moingaymotdoan/core/history";
import { describe, expect, it } from "vitest";
import {
  CachedAsyncStorageStore,
  createMobileLocalHistoryStore,
  createMobilePendingHistoryQueue,
  createMobileUserSnapshotCache,
  readStorage,
  writeStorage,
  type AsyncStorageLike,
} from "./storage";

function createFakeAsyncStorage(initial: Record<string, string> = {}): AsyncStorageLike & {
  data: Map<string, string>;
} {
  const data = new Map<string, string>(Object.entries(initial));
  return {
    data,
    async getAllKeys() {
      return [...data.keys()];
    },
    async multiGet(keys) {
      return keys.map((k) => [k, data.get(k) ?? null] as const);
    },
    async setItem(key, value) {
      data.set(key, value);
    },
    async removeItem(key) {
      data.delete(key);
    },
  };
}

describe("CachedAsyncStorageStore", () => {
  it("hydrates keys once and serves synchronous reads/writes with background persistence", async () => {
    const backend = createFakeAsyncStorage({ "kt:locale:v1": "en" });
    const store = new CachedAsyncStorageStore(backend);

    expect(store.isHydrated()).toBe(false);
    await store.hydrate();
    expect(store.isHydrated()).toBe(true);
    expect(readStorage("kt:locale:v1", store)).toBe("en");

    writeStorage("kt:theme:v1", "sepia", store);
    expect(readStorage("kt:theme:v1", store)).toBe("sepia");
    await store.flush();
    expect(backend.data.get("kt:theme:v1")).toBe("sepia");

    writeStorage("kt:theme:v1", null, store);
    expect(readStorage("kt:theme:v1", store)).toBeNull();
    await store.flush();
    expect(backend.data.has("kt:theme:v1")).toBe(false);
  });

  it("preserves synchronous writes made before hydration completes", async () => {
    let releaseHydrate!: () => void;
    const delayedBackend: AsyncStorageLike = {
      async getAllKeys() {
        await new Promise<void>((resolve) => {
          releaseHydrate = resolve;
        });
        return ["kt:theme:v1", "kt:locale:v1"];
      },
      async multiGet() {
        return [
          ["kt:theme:v1", "dark"],
          ["kt:locale:v1", "en"],
        ];
      },
      async setItem() {},
      async removeItem() {},
    };

    const store = new CachedAsyncStorageStore(delayedBackend);
    const hydrating = store.hydrate();
    store.set("kt:theme:v1", "lotus");
    releaseHydrate();
    await hydrating;

    expect(store.get("kt:theme:v1")).toBe("lotus");
    expect(store.get("kt:locale:v1")).toBe("en");
  });

  it("serializes rapid concurrent writes per key so disk persistence never lands out of order", async () => {
    const writes: string[] = [];
    let releaseFirst!: () => void;
    let firstStarted = false;

    const slowFirstBackend: AsyncStorageLike = {
      async getAllKeys() {
        return [];
      },
      async multiGet() {
        return [];
      },
      async setItem(_key, value) {
        if (!firstStarted) {
          firstStarted = true;
          await new Promise<void>((resolve) => {
            releaseFirst = resolve;
          });
        }
        writes.push(value);
      },
      async removeItem() {
        writes.push("<removed>");
      },
    };

    const store = new CachedAsyncStorageStore(slowFirstBackend);
    await store.hydrate();

    store.set("kt:theme:v1", "first");
    store.set("kt:theme:v1", "second");
    store.set("kt:theme:v1", null);

    // Wait a microtask to ensure the first write is awaiting releaseFirst while later writes wait in queue.
    await Promise.resolve();
    expect(writes).toEqual([]);

    releaseFirst();
    await store.flush();
    expect(writes).toEqual(["first", "second", "<removed>"]);
  });
});

describe("mobile local history store & offline outbox queue", () => {
  it("reads/writes snapshots and recovers from corrupt JSON", async () => {
    const backend = createFakeAsyncStorage({ "kt:guest-history:v1": "{not-json" });
    const store = new CachedAsyncStorageStore(backend);
    await store.hydrate();

    const local = createMobileLocalHistoryStore(store);
    expect(local.read()).toEqual(EMPTY_HISTORY);

    local.write({
      progress: [
        {
          kind: "chapter",
          itemKey: chapterItemKey("sang-the-ky", 1),
          title: "Sáng-thế Ký 1",
          subtitle: "Sáng tạo trời đất",
          bookSlug: "sang-the-ky",
          chapter: 1,
          completed: true,
          completedAt: "2026-12-25T08:00:00.000Z",
          firstReadAt: "2026-12-25T08:00:00.000Z",
          lastReadAt: "2026-12-25T08:00:00.000Z",
          readCount: 1,
        },
      ],
      logs: [],
    });
    expect(local.read().progress).toHaveLength(1);

    local.clear();
    expect(local.read()).toEqual(EMPTY_HISTORY);
  });

  it("queues signed-in offline mutations and flushes them in order upon reconnect", async () => {
    const backend = createFakeAsyncStorage();
    const store = new CachedAsyncStorageStore(backend);
    await store.hydrate();

    const local = createMobileLocalHistoryStore(store);
    const pendingQueue = createMobilePendingHistoryQueue(store);
    const backingRemote = createMemoryRemoteHistoryAdapter(
      createMemoryHistoryRepository(),
      () => "user-1",
    );

    let online = true;
    const flakyRemote: RemoteHistoryAdapter = {
      fetchHistory: () => (online ? backingRemote.fetchHistory() : Promise.reject(new TypeError("Failed to fetch"))),
      recordVisit: (payload) =>
        online ? backingRemote.recordVisit(payload) : Promise.reject(new TypeError("Network request failed")),
      setCompleted: (payload) =>
        online ? backingRemote.setCompleted(payload) : Promise.reject(new TypeError("Network request failed")),
      syncGuest: (items) =>
        online ? backingRemote.syncGuest(items) : Promise.reject(new TypeError("Network request failed")),
      deleteLog: (id) =>
        online ? backingRemote.deleteLog(id) : Promise.reject(new TypeError("Network request failed")),
      clearAll: () =>
        online ? backingRemote.clearAll() : Promise.reject(new TypeError("Network request failed")),
    };

    const engine = createHistoryEngine({
      local,
      remote: flakyRemote,
      pendingQueue,
      now: () => new Date("2026-12-25T09:00:00.000Z"),
    });

    engine.hydrateLocal();
    await engine.activateUser("user-1");

    const key = chapterItemKey("giang", 3);
    // Go offline and record a chapter visit + completion.
    online = false;
    await engine.recordVisit({
      kind: "chapter",
      itemKey: key,
      title: "Giăng 3",
      subtitle: "Tái sinh bởi Thánh Linh",
      bookSlug: "giang",
      chapter: 3,
    });
    await engine.toggleCompleted({
      kind: "chapter",
      itemKey: key,
      title: "Giăng 3",
      subtitle: "Tái sinh bởi Thánh Linh",
      bookSlug: "giang",
      chapter: 3,
      completed: true,
    });

    expect(engine.getState().pendingCount).toBe(2);
    expect(engine.getState().syncError).toBeNull();
    const queued = (await pendingQueue.read()) as PendingHistoryMutation[];
    expect(queued.map((m) => m.kind)).toEqual(["visit", "complete"]);

    // Reconnect and flush.
    online = true;
    await engine.flushPending();
    expect(engine.getState().pendingCount).toBe(0);

    const cloud = await backingRemote.fetchHistory();
    expect(cloud.progress).toHaveLength(1);
    expect(cloud.progress[0]?.itemKey).toBe(key);
    expect(cloud.progress[0]?.completed).toBe(true);
  });

  it("preserves optional id and userId fields on pending queue roundtrip and caches per-user snapshots offline", async () => {
    const backend = createFakeAsyncStorage();
    const store = new CachedAsyncStorageStore(backend);
    await store.hydrate();

    const pendingQueue = createMobilePendingHistoryQueue(store);
    const taggedMutation = {
      id: "mut_1",
      userId: "user_a",
      kind: "delete_log",
      logId: "42",
      queuedAt: "2026-12-25T10:00:00.000Z",
    } as unknown as PendingHistoryMutation;

    pendingQueue.enqueue(taggedMutation);
    const restored = (await pendingQueue.read()) as unknown as Array<Record<string, unknown>>;
    expect(restored).toHaveLength(1);
    expect(restored[0]).toMatchObject({
      id: "mut_1",
      userId: "user_a",
      kind: "delete_log",
      logId: "42",
    });

    const userCache = createMobileUserSnapshotCache(store);
    expect(userCache.read("user_a")).toBeNull();
    userCache.write("user_a", {
      progress: [
        {
          kind: "chapter",
          itemKey: chapterItemKey("thi-thien", 23),
          title: "Thi-thiên 23",
          subtitle: "Đấng chăn giữ",
          bookSlug: "thi-thien",
          chapter: 23,
          completed: true,
          completedAt: "2026-12-25T08:00:00.000Z",
          firstReadAt: "2026-12-25T08:00:00.000Z",
          lastReadAt: "2026-12-25T08:00:00.000Z",
          readCount: 1,
        },
      ],
      logs: [],
    });

    expect(userCache.read("user_a")?.progress).toHaveLength(1);
    expect(userCache.read("user_b")).toBeNull();

    userCache.clear("user_a");
    expect(userCache.read("user_a")).toBeNull();
  });
});
