import {
  createHttpHistoryAdapter,
  createHttpProfileRemote,
  createHttpStreakMarksRemote,
  EMPTY_HISTORY,
  type HistorySnapshot,
  type HttpHistoryAdapterOptions,
  type LocalHistoryStore,
} from "@moingaymotdoan/core/history";

export {
  createHttpHistoryAdapter,
  createHttpProfileRemote,
  createHttpStreakMarksRemote,
  type HttpHistoryAdapterOptions,
};

export const DEFAULT_GUEST_STORAGE_KEY = "kt:guest-history:v1";

/** Returns the configured cloud reading-history endpoint base URL (empty string if unset). */
export function getHistoryApiUrl(): string {
  return (import.meta.env.VITE_HISTORY_API_URL ?? "").trim().replace(/\/+$/u, "");
}

/** Browser localStorage implementation of the LocalHistoryStore seam. */
export function createBrowserLocalHistoryStore(
  storageKey = DEFAULT_GUEST_STORAGE_KEY,
  storage?: Pick<Storage, "getItem" | "setItem" | "removeItem"> | null,
): LocalHistoryStore {
  const resolveStorage = () => {
    if (storage !== undefined) return storage;
    return typeof window === "undefined" ? null : window.localStorage;
  };

  return {
    read(): HistorySnapshot {
      const store = resolveStorage();
      if (!store) return EMPTY_HISTORY;
      try {
        const raw = store.getItem(storageKey);
        if (!raw) return EMPTY_HISTORY;
        const parsed = JSON.parse(raw) as Partial<HistorySnapshot>;
        return {
          progress: Array.isArray(parsed.progress) ? parsed.progress : [],
          logs: Array.isArray(parsed.logs) ? parsed.logs : [],
        };
      } catch {
        return EMPTY_HISTORY;
      }
    },
    write(snapshot: HistorySnapshot): void {
      const store = resolveStorage();
      if (!store) return;
      try {
        store.setItem(storageKey, JSON.stringify(snapshot));
      } catch {
        // Ignore storage quota or private-mode restrictions.
      }
    },
    clear(): void {
      const store = resolveStorage();
      if (!store) return;
      try {
        store.removeItem(storageKey);
      } catch {
        // ignore
      }
    },
  };
}
