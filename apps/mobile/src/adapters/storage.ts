import {
  EMPTY_HISTORY,
  type HistorySnapshot,
  type LocalHistoryStore,
  type PendingHistoryMutation,
  type PendingHistoryQueue,
} from "@moingaymotdoan/core/history";
import { PROGRAM_STORAGE_KEY } from "@moingaymotdoan/core/worship";
import { THEME_STORAGE_KEY } from "@moingaymotdoan/tokens/themes";
import { FONT_STORAGE_KEY, SCALE_STORAGE_KEY } from "@moingaymotdoan/tokens/typography";

/** Canonical AsyncStorage keys shared across mobile providers and adapters. */
export const STORAGE_KEYS = {
  theme: THEME_STORAGE_KEY,
  font: FONT_STORAGE_KEY,
  scale: SCALE_STORAGE_KEY,
  locale: "kt:locale:v1",
  guestHistory: "kt:guest-history:v1",
  userSnapshotPrefix: "kt:user-snapshot:v1:",
  pendingHistory: "kt:pending-history:v1",
  streak: "kt:streak:v1",
  reminderEnabled: "kt:reminder-enabled:v1",
  profile: "kt:profile:v1",
  cardIdentity: "kt:card-identity:v1",
  worshipProgram: PROGRAM_STORAGE_KEY,
  onboardingDone: "kt:onboarding-done:v1",
} as const;

/** Minimal AsyncStorage subset required by `CachedAsyncStorageStore`. */
export type AsyncStorageLike = {
  getAllKeys(): Promise<readonly string[]>;
  multiGet(keys: readonly string[]): Promise<readonly (readonly [string, string | null])[]>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

function loadDefaultAsyncStorage(): AsyncStorageLike {
  // Static require keeps Metro bundling intact while allowing Node unit tests to inject a fake backend.
  const mod = require("@react-native-async-storage/async-storage") as { default?: AsyncStorageLike } & AsyncStorageLike;
  return mod.default ?? mod;
}

/**
 * In-memory synchronous cache hydrated once from AsyncStorage at boot.
 * Allows domain engines (`LocalHistoryStore`, preferences, streak, profile) to read/write synchronously
 * without async waterfalls while persisting every mutation durably in the background.
 */
export class CachedAsyncStorageStore {
  private readonly cache = new Map<string, string>();
  private readonly dirtyKeys = new Set<string>();
  private readonly keyWriteChains = new Map<string, Promise<void>>();
  private readonly pendingWrites = new Set<Promise<void>>();
  private hydrated = false;
  private hydratePromise: Promise<void> | null = null;
  private backend: AsyncStorageLike | null;

  constructor(backend?: AsyncStorageLike) {
    this.backend = backend ?? null;
  }

  private resolveBackend(): AsyncStorageLike {
    if (!this.backend) {
      this.backend = loadDefaultAsyncStorage();
    }
    return this.backend;
  }

  isHydrated(): boolean {
    return this.hydrated;
  }

  hydrate(): Promise<void> {
    if (this.hydrated) return Promise.resolve();
    if (this.hydratePromise) return this.hydratePromise;

    this.hydratePromise = (async () => {
      try {
        const backend = this.resolveBackend();
        const keys = await backend.getAllKeys();
        if (keys.length > 0) {
          const pairs = await backend.multiGet(keys);
          for (const [key, value] of pairs) {
            // Preserve any synchronous writes that arrived before hydration finished.
            if (this.dirtyKeys.has(key)) continue;
            if (value !== null) {
              this.cache.set(key, value);
            }
          }
        }
      } catch {
        // Proceed with empty/in-memory cache if AsyncStorage fails to read.
      } finally {
        this.hydrated = true;
      }
    })();

    return this.hydratePromise;
  }

  get(key: string): string | null {
    return this.cache.get(key) ?? null;
  }

  set(key: string, value: string | null): void {
    this.dirtyKeys.add(key);
    if (value === null) {
      this.cache.delete(key);
      this.trackWrite(key, () => this.resolveBackend().removeItem(key));
      return;
    }
    this.cache.set(key, value);
    this.trackWrite(key, () => this.resolveBackend().setItem(key, value));
  }

  remove(key: string): void {
    this.set(key, null);
  }

  /** Awaits all background AsyncStorage writes queued so far (primarily for tests). */
  async flush(): Promise<void> {
    while (this.pendingWrites.size > 0) {
      await Promise.all(this.pendingWrites);
    }
  }

  /** Serializes disk writes per key so rapid successive mutations never land out of order. */
  private trackWrite(key: string, run: () => Promise<void>): void {
    const previous = this.keyWriteChains.get(key) ?? Promise.resolve();
    const task = previous
      .then(run)
      .catch(() => {
        // Never crash callers on disk write errors; in-memory state remains consistent.
      })
      .finally(() => {
        this.pendingWrites.delete(task);
        if (this.keyWriteChains.get(key) === task) {
          this.keyWriteChains.delete(key);
        }
      });
    this.keyWriteChains.set(key, task);
    this.pendingWrites.add(task);
  }
}

/** Shared app-wide hydrated storage instance. */
export const mobileStorage = new CachedAsyncStorageStore();

export function hydrateMobileStorage(): Promise<void> {
  return mobileStorage.hydrate();
}

/** Synchronous read against the hydrated AsyncStorage cache. */
export function readStorage(key: string, store: CachedAsyncStorageStore = mobileStorage): string | null {
  return store.get(key);
}

/** Synchronous write into the cache with durable background persistence (`null` deletes). */
export function writeStorage(
  key: string,
  value: string | null,
  store: CachedAsyncStorageStore = mobileStorage,
): void {
  store.set(key, value);
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPendingMutation(value: unknown): value is PendingHistoryMutation {
  if (!isObjectRecord(value) || typeof value.kind !== "string" || typeof value.queuedAt !== "string") {
    return false;
  }
  if ("id" in value && value.id !== undefined && typeof value.id !== "string") {
    return false;
  }
  if ("userId" in value && value.userId !== undefined && typeof value.userId !== "string") {
    return false;
  }
  switch (value.kind) {
    case "visit":
    case "complete":
      return isObjectRecord(value.payload);
    case "delete_log":
      return typeof value.logId === "string" && value.logId.length > 0;
    default:
      return false;
  }
}

export type MobileUserSnapshotCache = {
  read(userId: string): HistorySnapshot | null;
  write(userId: string, snapshot: HistorySnapshot): void;
  clear(userId: string): void;
};

/** Per-user offline snapshot cache so cold-starting while signed in & offline preserves history & streak. */
export function createMobileUserSnapshotCache(
  store: CachedAsyncStorageStore = mobileStorage,
  keyPrefix: string = STORAGE_KEYS.userSnapshotPrefix,
): MobileUserSnapshotCache {
  const keyFor = (userId: string) => `${keyPrefix}${userId}`;
  return {
    read(userId: string): HistorySnapshot | null {
      const raw = store.get(keyFor(userId));
      if (!raw) return null;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!isObjectRecord(parsed)) return null;
        return {
          progress: Array.isArray(parsed.progress) ? parsed.progress : [],
          logs: Array.isArray(parsed.logs) ? parsed.logs : [],
        };
      } catch {
        return null;
      }
    },
    write(userId: string, snapshot: HistorySnapshot): void {
      store.set(keyFor(userId), JSON.stringify(snapshot));
    },
    clear(userId: string): void {
      store.remove(keyFor(userId));
    },
  };
}

/** Synchronous `LocalHistoryStore` backed by `CachedAsyncStorageStore`. */
export function createMobileLocalHistoryStore(
  store: CachedAsyncStorageStore = mobileStorage,
  storageKey: string = STORAGE_KEYS.guestHistory,
): LocalHistoryStore {
  return {
    read(): HistorySnapshot {
      const raw = store.get(storageKey);
      if (!raw) return EMPTY_HISTORY;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!isObjectRecord(parsed)) return EMPTY_HISTORY;
        return {
          progress: Array.isArray(parsed.progress) ? parsed.progress : [],
          logs: Array.isArray(parsed.logs) ? parsed.logs : [],
        };
      } catch {
        return EMPTY_HISTORY;
      }
    },
    write(snapshot: HistorySnapshot): void {
      store.set(storageKey, JSON.stringify(snapshot));
    },
    clear(): void {
      store.remove(storageKey);
    },
  };
}

/** Durable offline outbox (`PendingHistoryQueue`) backed by `CachedAsyncStorageStore`. */
export function createMobilePendingHistoryQueue(
  store: CachedAsyncStorageStore = mobileStorage,
  storageKey: string = STORAGE_KEYS.pendingHistory,
): PendingHistoryQueue {
  const readList = (): PendingHistoryMutation[] => {
    const raw = store.get(storageKey);
    if (!raw) return [];
    try {
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter(isPendingMutation) : [];
    } catch {
      return [];
    }
  };

  return {
    read: readList,
    enqueue(mutation: PendingHistoryMutation): void {
      const next = [...readList(), mutation];
      store.set(storageKey, JSON.stringify(next));
    },
    replace(mutations: PendingHistoryMutation[]): void {
      if (mutations.length === 0) {
        store.remove(storageKey);
      } else {
        store.set(storageKey, JSON.stringify(mutations));
      }
    },
    clear(): void {
      store.remove(storageKey);
    },
  };
}
