import {
  applyCompleteToSnapshot,
  applyVisitToSnapshot,
  buildSyncItems,
  MAX_LOGS,
  reconcileProgressInSnapshot,
  reconcileVisitInSnapshot,
  removeLogFromSnapshot,
  toCompletePayload,
  toVisitPayload,
} from "./contract";
import type {
  LocalHistoryStore,
  PendingHistoryMutation,
  PendingHistoryQueue,
  RemoteHistoryAdapter,
  UserHistoryCache,
} from "./ports";
import {
  EMPTY_HISTORY,
  isSyntheticLogId,
  localDateKey,
  normalizeVisitInput,
  progressMapKey,
  syntheticLogId,
  type HistoryKind,
  type HistorySnapshot,
  type ReadingLog,
  type ReadingProgress,
  type VisitInput,
  type VisitPayload,
} from "./types";

export type HistorySyncErrorCode =
  | "sync_failed"
  | "visit_failed"
  | "complete_failed"
  | "delete_log_failed"
  | "clear_failed";

export type HistoryEngineState = {
  hydrated: boolean;
  syncing: boolean;
  syncError: HistorySyncErrorCode | null;
  remoteActive: boolean;
  /** Number of signed-in mutations currently queued for the active user in the offline outbox (always 0 when signed out or no pendingQueue is wired). */
  pendingCount: number;
  snapshot: HistorySnapshot;
};

export type HistoryEngineDeps = {
  local: LocalHistoryStore;
  remote?: RemoteHistoryAdapter | null;
  /** Optional offline outbox for signed-in users. Omit to keep immediate rollback on remote failures. */
  pendingQueue?: PendingHistoryQueue | null;
  /** Optional per-user persistent snapshot cache so cold-starting offline shows cached history & streak immediately. */
  userCache?: UserHistoryCache | null;
  /** Classifies whether a failed remote mutation should be queued in `pendingQueue` (defaults to `isRetryableHistoryError`). */
  isRetryableError?: (error: unknown) => boolean;
  now?: () => Date;
};

export type HistoryEngine = {
  getState(): HistoryEngineState;
  subscribe(listener: (state: HistoryEngineState) => void): () => void;
  hydrateLocal(): void;
  activateUser(userId: string): Promise<void>;
  deactivateUser(): void;
  recordVisit(input: VisitInput): Promise<void>;
  toggleCompleted(input: VisitInput & { completed: boolean }): Promise<void>;
  deleteLog(id: string): Promise<void>;
  clearAll(): Promise<void>;
  refresh(): Promise<void>;
  flushPending(): Promise<void>;
};

function extractHttpStatus(error: unknown): number | null {
  if (error && typeof error === "object" && "status" in error) {
    const raw = error.status;
    if (typeof raw === "number" && Number.isInteger(raw) && raw >= 100 && raw < 600) {
      return raw;
    }
  }
  if (error instanceof Error) {
    const match = /^HTTP (\d{3})\b/u.exec(error.message);
    if (match) return Number(match[1]);
  }
  return null;
}

function isAuthTokenError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  if ("name" in error && error.name === "WorkosTokenError") return true;
  if ("errorCode" in error && error.errorCode === "invalid_grant") return true;
  return false;
}

/** Returns true for transport/connectivity failures where queuing into an offline outbox is safe. */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof TypeError) return true;
  if (error instanceof Error) {
    if (/^HTTP \d{3}\b/u.test(error.message)) return false;
    if (error.name === "NetworkError" || error.name === "AbortError") return true;
    return /\b(?:network|failed to fetch|fetch failed|offline|load failed|econnrefused|enotfound|etimedout|econnreset|timeout)\b/iu.test(
      error.message,
    );
  }
  return false;
}

/**
 * Returns true for transport/connectivity failures and transient HTTP 408/429/5xx errors
 * (including transient WorkOS token-refresh errors carrying `status`) that should be queued into the offline outbox.
 */
export function isRetryableHistoryError(error: unknown): boolean {
  if (isNetworkError(error)) return true;
  const status = extractHttpStatus(error);
  if (status !== null) {
    return status === 408 || status === 429 || (status >= 500 && status < 600);
  }
  return false;
}

/**
 * Returns true for deterministic client payload/resource errors (HTTP 400, 404, 422, etc.)
 * that can never succeed on retry and must be dropped from the outbox instead of wedging sync.
 * Auth errors (401, Session expired, WorkosTokenError/invalid_grant), timeouts (408),
 * rate limits (429), 5xx, and network errors return false and stay queued.
 */
function isDeterministicClientError(error: unknown): boolean {
  if (isAuthTokenError(error)) return false;
  const status = extractHttpStatus(error);
  if (status === null) return false;
  return status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429;
}

function isOwnedByUser(mutation: PendingHistoryMutation, userId: string): boolean {
  return typeof mutation.userId === "string" && mutation.userId.length > 0 && mutation.userId === userId;
}

function matchesMutation(candidate: PendingHistoryMutation, target: PendingHistoryMutation): boolean {
  if (typeof target.id === "string" && target.id.length > 0) {
    return candidate.id === target.id;
  }
  return (
    candidate.userId === target.userId &&
    candidate.kind === target.kind &&
    candidate.queuedAt === target.queuedAt
  );
}

function removeOneMutation(
  all: PendingHistoryMutation[],
  target: PendingHistoryMutation,
): PendingHistoryMutation[] {
  const idx = all.findIndex((m) => matchesMutation(m, target));
  if (idx < 0) return all;
  return [...all.slice(0, idx), ...all.slice(idx + 1)];
}

function sameSnapshotItem(
  a: { kind: HistoryKind; itemKey: string },
  b: { kind: HistoryKind; itemKey: string },
): boolean {
  return progressMapKey(a.kind, a.itemKey) === progressMapKey(b.kind, b.itemKey);
}

function applyPendingVisit(
  current: HistorySnapshot,
  initialBase: HistorySnapshot,
  payload: VisitPayload,
  queuedAt: string,
): HistorySnapshot {
  const iso = payload.readAt ?? queuedAt;
  const readDate = payload.readDate;
  const completedFlag = payload.completed ?? false;

  // Idempotency against cached optimistic state: if `initialBase` already reflects this visit timestamp,
  // skip re-applying so cold-starting offline does not double-increment readCount.
  const baseProgress = initialBase.progress.find((p) => sameSnapshotItem(p, payload));
  const baseLog = initialBase.logs.find((l) => sameSnapshotItem(l, payload) && l.readDate === readDate);
  if (baseProgress && baseProgress.lastReadAt >= iso && baseLog && baseLog.readAt >= iso) {
    return current;
  }

  const existingProgress = current.progress.find((p) => sameSnapshotItem(p, payload));
  const existingLog = current.logs.find((l) => sameSnapshotItem(l, payload) && l.readDate === readDate);

  const nextProgressRow: ReadingProgress = existingProgress
    ? {
        ...existingProgress,
        title: payload.title,
        subtitle: payload.subtitle,
        firstReadAt: existingProgress.firstReadAt < iso ? existingProgress.firstReadAt : iso,
        lastReadAt: existingProgress.lastReadAt > iso ? existingProgress.lastReadAt : iso,
        readCount: existingProgress.readCount + 1,
        completed: existingProgress.completed || completedFlag,
        completedAt: existingProgress.completedAt ?? (completedFlag ? iso : null),
      }
    : {
        kind: payload.kind,
        itemKey: payload.itemKey,
        bookSlug: payload.bookSlug ?? null,
        chapter: payload.chapter ?? null,
        title: payload.title,
        subtitle: payload.subtitle,
        firstReadAt: iso,
        lastReadAt: iso,
        readCount: Math.max(1, payload.readCount ?? 1),
        completed: completedFlag,
        completedAt: completedFlag ? iso : null,
      };

  const progress = [nextProgressRow, ...current.progress.filter((p) => !sameSnapshotItem(p, payload))];

  const nextLogRow: ReadingLog = {
    id: existingLog?.id ?? syntheticLogId(readDate, payload.kind, payload.itemKey),
    kind: payload.kind,
    itemKey: payload.itemKey,
    bookSlug: payload.bookSlug ?? null,
    chapter: payload.chapter ?? null,
    title: payload.title,
    subtitle: payload.subtitle,
    readDate,
    readAt: existingLog && existingLog.readAt > iso ? existingLog.readAt : iso,
  };

  const logs = [
    nextLogRow,
    ...current.logs.filter((l) => !(sameSnapshotItem(l, payload) && l.readDate === readDate)),
  ].slice(0, MAX_LOGS);

  return { progress, logs };
}

function applyPendingMutationsToSnapshot(
  base: HistorySnapshot,
  mutations: PendingHistoryMutation[],
): HistorySnapshot {
  let current = base;
  for (const item of mutations) {
    switch (item.kind) {
      case "visit": {
        current = applyPendingVisit(current, base, item.payload, item.queuedAt);
        break;
      }
      case "complete": {
        const iso = item.payload.readAt ?? item.queuedAt;
        const exists = current.progress.some((p) => sameSnapshotItem(p, item.payload));
        if (exists) {
          current = {
            progress: current.progress.map((p) =>
              sameSnapshotItem(p, item.payload)
                ? {
                    ...p,
                    completed: item.payload.completed,
                    completedAt: item.payload.completed ? (p.completedAt ?? iso) : null,
                  }
                : p,
            ),
            logs: current.logs,
          };
        } else if (item.payload.title && item.payload.subtitle && item.payload.readDate) {
          current = applyPendingVisit(
            current,
            base,
            {
              kind: item.payload.kind,
              itemKey: item.payload.itemKey,
              bookSlug: item.payload.bookSlug ?? null,
              chapter: item.payload.chapter ?? null,
              title: item.payload.title,
              subtitle: item.payload.subtitle,
              readDate: item.payload.readDate,
              readAt: item.payload.readAt,
              completed: item.payload.completed,
            },
            item.queuedAt,
          );
        }
        break;
      }
      case "delete_log": {
        current = removeLogFromSnapshot(current, item.logId);
        break;
      }
      default: {
        const _exhaustive: never = item;
        return _exhaustive;
      }
    }
  }
  return current;
}

function restoreProgressRow(
  current: HistorySnapshot,
  kind: ReadingProgress["kind"],
  itemKey: string,
  previous: ReadingProgress | undefined,
): ReadingProgress[] {
  const target = progressMapKey(kind, itemKey);
  const without = current.progress.filter((p) => progressMapKey(p.kind, p.itemKey) !== target);
  return previous ? [previous, ...without] : without;
}

function restoreLogRow(
  current: HistorySnapshot,
  kind: ReadingLog["kind"],
  itemKey: string,
  readDate: string,
  previous: ReadingLog | undefined,
): ReadingLog[] {
  const target = progressMapKey(kind, itemKey);
  const without = current.logs.filter(
    (l) => !(progressMapKey(l.kind, l.itemKey) === target && l.readDate === readDate),
  );
  return previous ? [previous, ...without] : without;
}

/**
 * Deep, framework-agnostic client reading-history engine.
 * Owns local hydration, guest-to-cloud sync, per-user offline snapshot caching,
 * user-isolated FIFO outbox queuing with serialized mutations and poison-pill resilience,
 * session-generation race guards, and synthetic optimistic log ID reconciliation.
 */
export function createHistoryEngine(deps: HistoryEngineDeps): HistoryEngine {
  const now = deps.now ?? (() => new Date());
  const remote = deps.remote ?? null;
  const pendingQueue = deps.pendingQueue ?? null;
  const userCache = deps.userCache ?? null;
  const isRetryableError = deps.isRetryableError ?? isRetryableHistoryError;

  let sessionGeneration = 0;
  let activeUserId: string | null = null;
  let mutationCounter = 0;
  let mutationEpoch = 0;
  const pendingSyntheticVisits = new Map<string, Promise<string | null>>();
  const deletedPendingSyntheticIds = new Set<string>();
  const persistedProgressKeys = new Set<string>();
  const inFlightSyntheticDeletes = new Set<Promise<void>>();
  const inFlightItemChains = new Map<string, Promise<void>>();
  const itemMutationVersion = new Map<string, number>();
  let activeFlush: { gen: number; promise: Promise<boolean> } | null = null;
  let queueOpChain: Promise<void> = Promise.resolve();

  let state: HistoryEngineState = {
    hydrated: false,
    syncing: false,
    syncError: null,
    remoteActive: false,
    pendingCount: 0,
    snapshot: EMPTY_HISTORY,
  };

  const listeners = new Set<(next: HistoryEngineState) => void>();

  const setState = (patch: Partial<HistoryEngineState>) => {
    state = { ...state, ...patch };
    for (const listener of listeners) {
      listener(state);
    }
  };

  const canUseRemote = () => state.remoteActive && remote !== null && activeUserId !== null;

  const nextMutationId = (): string => {
    mutationCounter += 1;
    const rand = Math.random().toString(36).slice(2, 8);
    return `${now().getTime().toString(36)}-${mutationCounter}-${rand}`;
  };

  const persistUserSnapshot = (userId: string | null, snapshot: HistorySnapshot) => {
    if (!userId || !userCache) return;
    userCache.write(userId, snapshot);
  };

  const bumpItemVersion = (key: string): number => {
    const next = (itemMutationVersion.get(key) ?? 0) + 1;
    itemMutationVersion.set(key, next);
    return next;
  };

  /** Serializes direct signed-in mutations per `(kind, itemKey)` so older hung writes never clobber newer ones. */
  const serializeItemMutation = <T>(key: string, run: () => Promise<T>): Promise<T> => {
    const prev = inFlightItemChains.get(key) ?? Promise.resolve();
    const next = prev.then(run, run);
    const tracked = next.then(
      () => undefined,
      () => undefined,
    );
    inFlightItemChains.set(key, tracked);
    void tracked.finally(() => {
      if (inFlightItemChains.get(key) === tracked) {
        inFlightItemChains.delete(key);
      }
    });
    return next;
  };

  /** Serializes all read-modify-write operations on `pendingQueue` without holding the lock across network I/O. */
  const withQueueLock = <T>(fn: () => Promise<T>): Promise<T> => {
    const next = queueOpChain.then(fn, fn);
    queueOpChain = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  };

  const hasPersistedServerRow = (kind: HistoryKind, itemKey: string): boolean => {
    const key = progressMapKey(kind, itemKey);
    if (persistedProgressKeys.has(key)) return true;
    return state.snapshot.logs.some(
      (l) => !isSyntheticLogId(l.id) && progressMapKey(l.kind, l.itemKey) === key,
    );
  };

  const enqueueForUser = async (mutation: PendingHistoryMutation, gen: number): Promise<void> => {
    if (!pendingQueue) return;
    const ownedCount = await withQueueLock(async () => {
      await pendingQueue.enqueue(mutation);
      const all = await pendingQueue.read();
      return all.filter((m) => isOwnedByUser(m, mutation.userId)).length;
    });
    if (gen !== sessionGeneration || activeUserId !== mutation.userId) return;
    setState({ pendingCount: ownedCount, syncError: null });
  };

  /**
   * Atomically enqueues `mutation` at the tail if `activeUserId` already has queued items,
   * preserving strict FIFO order instead of racing ahead of older offline mutations.
   */
  const enqueueIfQueueNonEmpty = async (
    mutation: PendingHistoryMutation,
    gen: number,
  ): Promise<{ enqueued: boolean; flushAlreadyRunning: boolean }> => {
    if (!pendingQueue) return { enqueued: false, flushAlreadyRunning: false };
    const result = await withQueueLock(async () => {
      if (gen !== sessionGeneration || activeUserId !== mutation.userId) {
        return { enqueued: false, flushAlreadyRunning: false, count: 0 };
      }
      const all = await pendingQueue.read();
      const ownedCount = all.filter((m) => isOwnedByUser(m, mutation.userId)).length;
      if (ownedCount === 0) {
        return { enqueued: false, flushAlreadyRunning: false, count: 0 };
      }
      await pendingQueue.enqueue(mutation);
      const updated = await pendingQueue.read();
      const nextCount = updated.filter((m) => isOwnedByUser(m, mutation.userId)).length;
      const flushAlreadyRunning = activeFlush !== null && activeFlush.gen === gen;
      return { enqueued: true, flushAlreadyRunning, count: nextCount };
    });
    if (result.enqueued && gen === sessionGeneration && activeUserId === mutation.userId) {
      setState({ pendingCount: result.count, syncError: null });
    }
    return { enqueued: result.enqueued, flushAlreadyRunning: result.flushAlreadyRunning };
  };

  const removeSettledMutation = async (
    target: PendingHistoryMutation,
    userId: string,
    gen: number,
  ): Promise<void> => {
    if (!pendingQueue) return;
    const remainingOwned = await withQueueLock(async () => {
      const all = await pendingQueue.read();
      const next = removeOneMutation(all, target);
      if (next.length !== all.length) {
        await pendingQueue.replace(next);
      }
      return next.filter((m) => isOwnedByUser(m, userId)).length;
    });
    if (gen === sessionGeneration && activeUserId === userId) {
      setState({ pendingCount: remainingOwned });
    }
  };

  const stripQueuedSyntheticVisitAndOrphans = (
    all: PendingHistoryMutation[],
    synthId: string,
    userId: string,
  ): PendingHistoryMutation[] => {
    const removedItemKeys = new Set<string>();
    let next = all.filter((m) => {
      if (
        isOwnedByUser(m, userId) &&
        m.kind === "visit" &&
        syntheticLogId(m.payload.readDate, m.payload.kind, m.payload.itemKey) === synthId
      ) {
        removedItemKeys.add(progressMapKey(m.payload.kind, m.payload.itemKey));
        return false;
      }
      return true;
    });

    if (removedItemKeys.size > 0) {
      next = next.filter((m) => {
        if (!isOwnedByUser(m, userId) || m.kind !== "complete") return true;
        const itemKey = progressMapKey(m.payload.kind, m.payload.itemKey);
        if (!removedItemKeys.has(itemKey)) return true;
        const hasOtherQueuedVisit = next.some(
          (other) =>
            isOwnedByUser(other, userId) &&
            other.kind === "visit" &&
            progressMapKey(other.payload.kind, other.payload.itemKey) === itemKey,
        );
        if (hasOtherQueuedVisit || hasPersistedServerRow(m.payload.kind, m.payload.itemKey)) {
          return true;
        }
        return false;
      });
    }

    return next;
  };

  const removeQueuedSyntheticVisit = async (
    synthId: string,
    userId: string,
    gen: number,
  ): Promise<void> => {
    if (!pendingQueue) return;
    const remainingOwned = await withQueueLock(async () => {
      const all = await pendingQueue.read();
      const next = stripQueuedSyntheticVisitAndOrphans(all, synthId, userId);
      if (next.length !== all.length) {
        await pendingQueue.replace(next);
      }
      return next.filter((m) => isOwnedByUser(m, userId)).length;
    });
    if (gen === sessionGeneration && activeUserId === userId) {
      setState({ pendingCount: remainingOwned });
    }
  };

  const clearUserQueue = async (userId: string): Promise<void> => {
    if (!pendingQueue) return;
    await withQueueLock(async () => {
      const all = await pendingQueue.read();
      const next = all.filter((m) => !isOwnedByUser(m, userId));
      if (next.length !== all.length) {
        await pendingQueue.replace(next);
      }
    });
  };

  const flushQueueInternal = async (gen: number, userId: string): Promise<boolean> => {
    if (!pendingQueue || !canUseRemote() || activeUserId !== userId) return true;
    if (activeFlush && activeFlush.gen === gen) {
      return activeFlush.promise;
    }

    const run = (async (): Promise<boolean> => {
      while (true) {
        if (gen !== sessionGeneration || activeUserId !== userId) return false;

        const step = await withQueueLock(async () => {
          if (gen !== sessionGeneration || activeUserId !== userId) {
            return { status: "stale" as const };
          }
          const all = await pendingQueue.read();
          const owned = all.filter((m) => isOwnedByUser(m, userId));
          if (owned.length === 0) {
            if (activeFlush?.promise === run) activeFlush = null;
            return { status: "empty" as const };
          }
          return { status: "next" as const, item: owned[0] };
        });

        if (step.status === "stale") return false;
        if (step.status === "empty") {
          if (gen === sessionGeneration && activeUserId === userId && state.pendingCount !== 0) {
            setState({ pendingCount: 0 });
          }
          return true;
        }

        const item = step.item;
        let visitDeletedInFlight = false;

        try {
          switch (item.kind) {
            case "visit": {
              const synthId = syntheticLogId(item.payload.readDate, item.payload.kind, item.payload.itemKey);
              const remoteCall = remote!.recordVisit(item.payload);
              const syntheticResolution: Promise<string | null> = remoteCall
                .then(async (saved) => {
                  if (gen !== sessionGeneration || activeUserId !== userId) return null;
                  persistedProgressKeys.add(progressMapKey(saved.progress.kind, saved.progress.itemKey));
                  const wasDeleted = deletedPendingSyntheticIds.has(synthId);
                  deletedPendingSyntheticIds.delete(synthId);
                  const nextSnapshot = reconcileVisitInSnapshot(state.snapshot, saved, { skipLog: wasDeleted });
                  setState({ snapshot: nextSnapshot });
                  persistUserSnapshot(userId, nextSnapshot);
                  await removeSettledMutation(item, userId, gen);
                  return saved.log.id;
                })
                .catch(() => {
                  if (gen === sessionGeneration && activeUserId === userId) {
                    visitDeletedInFlight = deletedPendingSyntheticIds.has(synthId);
                    deletedPendingSyntheticIds.delete(synthId);
                  }
                  return null;
                })
                .finally(() => {
                  if (pendingSyntheticVisits.get(synthId) === syntheticResolution) {
                    pendingSyntheticVisits.delete(synthId);
                  }
                });

              pendingSyntheticVisits.set(synthId, syntheticResolution);
              try {
                await remoteCall;
                await syntheticResolution;
              } catch (err) {
                await syntheticResolution;
                throw err;
              }
              break;
            }
            case "complete": {
              const saved = await remote!.setCompleted(item.payload);
              if (gen !== sessionGeneration || activeUserId !== userId) return false;
              persistedProgressKeys.add(progressMapKey(saved.progress.kind, saved.progress.itemKey));
              const nextSnapshot = reconcileProgressInSnapshot(state.snapshot, saved.progress);
              setState({ snapshot: nextSnapshot });
              persistUserSnapshot(userId, nextSnapshot);
              await removeSettledMutation(item, userId, gen);
              break;
            }
            case "delete_log": {
              await remote!.deleteLog(item.logId);
              if (gen !== sessionGeneration || activeUserId !== userId) return false;
              await removeSettledMutation(item, userId, gen);
              break;
            }
            default: {
              const _exhaustive: never = item;
              return _exhaustive;
            }
          }
        } catch (err) {
          if (gen !== sessionGeneration || activeUserId !== userId) return false;

          // If the user deleted this synthetic visit while its flush request failed, drop it & orphans and move on.
          if (item.kind === "visit" && visitDeletedInFlight) {
            const synthId = syntheticLogId(item.payload.readDate, item.payload.kind, item.payload.itemKey);
            await removeQueuedSyntheticVisit(synthId, userId, gen);
            continue;
          }

          // Drop deterministic 4xx client poison pills (400/404/422) so sync cannot wedge permanently.
          if (isDeterministicClientError(err)) {
            await removeSettledMutation(item, userId, gen);
            continue;
          }

          // Keep retryable/auth errors (network, 401, 408, 429, 5xx, Session expired) queued and stop flushing.
          const remainingOwned = await withQueueLock(async () => {
            if (activeFlush?.promise === run) activeFlush = null;
            const all = await pendingQueue.read();
            return all.filter((m) => isOwnedByUser(m, userId)).length;
          });
          if (gen === sessionGeneration && activeUserId === userId) {
            setState({ pendingCount: remainingOwned });
          }
          return false;
        }
      }
    })().finally(() => {
      if (activeFlush?.promise === run) activeFlush = null;
    });

    activeFlush = { gen, promise: run };
    return run;
  };

  const waitForInFlightSyntheticDeletes = async (): Promise<void> => {
    while (inFlightSyntheticDeletes.size > 0) {
      await Promise.all(inFlightSyntheticDeletes);
    }
  };

  const hydrateLocal = () => {
    if (state.hydrated) return;
    setState({
      hydrated: true,
      snapshot: deps.local.read(),
      pendingCount: 0,
    });
  };

  const loadFromRemote = async (mergeGuest: boolean, gen: number, userId: string): Promise<void> => {
    if (!remote) return;
    setState({ syncing: true, syncError: null });
    try {
      if (pendingQueue) {
        const flushed = await flushQueueInternal(gen, userId);
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        if (!flushed) {
          setState({ syncing: false, syncError: "sync_failed" });
          return;
        }
      }
      if (inFlightSyntheticDeletes.size > 0) {
        await waitForInFlightSyntheticDeletes();
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        if (pendingQueue) {
          const flushed = await flushQueueInternal(gen, userId);
          if (gen !== sessionGeneration || activeUserId !== userId) return;
          if (!flushed) {
            setState({ syncing: false, syncError: "sync_failed" });
            return;
          }
        }
      }

      const guest = mergeGuest ? deps.local.read() : EMPTY_HISTORY;
      const syncItems = mergeGuest ? buildSyncItems(guest) : [];
      const startEpoch = mutationEpoch;
      const cloud = syncItems.length > 0 ? await remote.syncGuest(syncItems) : await remote.fetchHistory();
      if (gen !== sessionGeneration || activeUserId !== userId) return;
      if (syncItems.length > 0) deps.local.clear();

      // If a local mutation started while `fetchHistory` / `syncGuest` was in flight, do not overwrite
      // the fresher local snapshot or `userCache` with a stale server response.
      if (mutationEpoch !== startEpoch) {
        for (const p of cloud.progress) {
          persistedProgressKeys.add(progressMapKey(p.kind, p.itemKey));
        }
        setState({ remoteActive: true, syncing: false, syncError: null });
        return;
      }

      persistedProgressKeys.clear();
      for (const p of cloud.progress) {
        persistedProgressKeys.add(progressMapKey(p.kind, p.itemKey));
      }

      let finalSnapshot = cloud;
      let finalPendingCount = 0;
      if (pendingQueue) {
        const owned = await withQueueLock(async () => {
          const all = await pendingQueue.read();
          return all.filter((m) => isOwnedByUser(m, userId));
        });
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        finalPendingCount = owned.length;
        if (owned.length > 0) {
          finalSnapshot = applyPendingMutationsToSnapshot(cloud, owned);
        }
      }

      setState({
        snapshot: finalSnapshot,
        remoteActive: true,
        syncing: false,
        syncError: null,
        pendingCount: finalPendingCount,
      });
      persistUserSnapshot(userId, finalSnapshot);
    } catch {
      if (gen !== sessionGeneration || activeUserId !== userId) return;
      // Preserve local/cached snapshot on cloud failure so no guest or offline reads are lost.
      setState({
        syncing: false,
        syncError: "sync_failed",
      });
    }
  };

  const activateUser = async (userId: string): Promise<void> => {
    if (!userId) return;
    if (activeUserId === userId && state.remoteActive) return;

    const switchingUsers = activeUserId !== null && activeUserId !== userId;
    sessionGeneration += 1;
    mutationEpoch += 1;
    const gen = sessionGeneration;
    activeUserId = userId;
    pendingSyntheticVisits.clear();
    deletedPendingSyntheticIds.clear();
    persistedProgressKeys.clear();
    inFlightSyntheticDeletes.clear();
    inFlightItemChains.clear();
    itemMutationVersion.clear();
    activeFlush = null;

    const cachedSnapshot = userCache?.read(userId) ?? null;
    const baseSnapshot = cachedSnapshot ?? (switchingUsers ? EMPTY_HISTORY : state.snapshot);

    if (!remote) {
      setState({
        remoteActive: false,
        syncing: false,
        syncError: null,
        pendingCount: 0,
        snapshot: baseSnapshot,
      });
      return;
    }

    setState({
      remoteActive: true,
      syncError: null,
      pendingCount: 0,
      snapshot: baseSnapshot,
    });

    if (pendingQueue) {
      const owned = await withQueueLock(async () => {
        const all = await pendingQueue.read();
        return all.filter((m) => isOwnedByUser(m, userId));
      });
      if (gen !== sessionGeneration || activeUserId !== userId) return;

      if (cachedSnapshot) {
        const queuedVisitKeys = new Set(
          owned
            .filter((m) => m.kind === "visit")
            .map((m) => progressMapKey(m.payload.kind, m.payload.itemKey)),
        );
        for (const p of cachedSnapshot.progress) {
          const key = progressMapKey(p.kind, p.itemKey);
          const hasNonSynthLog = cachedSnapshot.logs.some(
            (l) => !isSyntheticLogId(l.id) && progressMapKey(l.kind, l.itemKey) === key,
          );
          if (hasNonSynthLog || !queuedVisitKeys.has(key)) {
            persistedProgressKeys.add(key);
          }
        }
      }

      const replayed = owned.length > 0 ? applyPendingMutationsToSnapshot(baseSnapshot, owned) : baseSnapshot;
      setState({
        snapshot: replayed,
        pendingCount: owned.length,
      });
    } else if (cachedSnapshot) {
      for (const p of cachedSnapshot.progress) {
        persistedProgressKeys.add(progressMapKey(p.kind, p.itemKey));
      }
    }

    await loadFromRemote(true, gen, userId);
  };

  const deactivateUser = (): void => {
    sessionGeneration += 1;
    mutationEpoch += 1;
    activeUserId = null;
    pendingSyntheticVisits.clear();
    deletedPendingSyntheticIds.clear();
    persistedProgressKeys.clear();
    inFlightSyntheticDeletes.clear();
    inFlightItemChains.clear();
    itemMutationVersion.clear();
    activeFlush = null;

    // Keep userId-scoped outbox entries intact so transient session loss never destroys unsynced reads;
    // cross-user ownership checks guarantee no other user can see or flush them.
    setState({
      remoteActive: false,
      syncing: false,
      syncError: null,
      pendingCount: 0,
      snapshot: state.hydrated ? deps.local.read() : EMPTY_HISTORY,
    });
  };

  const recordVisit = async (rawInput: VisitInput): Promise<void> => {
    mutationEpoch += 1;
    const input = normalizeVisitInput(rawInput);
    const at = now();
    const readDate = localDateKey(at);
    const key = progressMapKey(input.kind, input.itemKey);
    const itemVer = bumpItemVersion(key);

    const prevProgress = state.snapshot.progress.find((p) => progressMapKey(p.kind, p.itemKey) === key);
    const prevLog = state.snapshot.logs.find(
      (l) => progressMapKey(l.kind, l.itemKey) === key && l.readDate === readDate,
    );

    const next = applyVisitToSnapshot(state.snapshot, input, at);
    setState({ snapshot: next });

    if (!canUseRemote()) {
      deps.local.write(next);
      return;
    }

    const gen = sessionGeneration;
    const userId = activeUserId!;
    persistUserSnapshot(userId, next);

    const synthId = syntheticLogId(readDate, input.kind, input.itemKey);
    const payload = toVisitPayload(input, at);
    const mutation: PendingHistoryMutation = {
      id: nextMutationId(),
      userId,
      kind: "visit",
      payload,
      queuedAt: at.toISOString(),
    };

    const requestPromise: Promise<string | null> = serializeItemMutation(key, async () => {
      if (gen !== sessionGeneration || activeUserId !== userId) return null;

      if (pendingQueue) {
        const queuedBehind = await enqueueIfQueueNonEmpty(mutation, gen);
        if (gen !== sessionGeneration || activeUserId !== userId) return null;
        if (queuedBehind.enqueued) {
          if (!queuedBehind.flushAlreadyRunning) {
            await flushQueueInternal(gen, userId);
          }
          return null;
        }
      }

      try {
        const saved = await remote!.recordVisit(payload);
        if (gen !== sessionGeneration || activeUserId !== userId) return null;
        persistedProgressKeys.add(progressMapKey(saved.progress.kind, saved.progress.itemKey));
        const wasDeletedInFlight = deletedPendingSyntheticIds.has(synthId);
        deletedPendingSyntheticIds.delete(synthId);
        if (itemMutationVersion.get(key) === itemVer) {
          const reconciled = reconcileVisitInSnapshot(state.snapshot, saved, {
            skipLog: wasDeletedInFlight,
          });
          setState({ syncError: null, snapshot: reconciled });
          persistUserSnapshot(userId, reconciled);
        } else if (!wasDeletedInFlight) {
          // A newer mutation for this item superseded our progress state; still replace the synthetic log ID cleanly.
          const logs = state.snapshot.logs.map((l) => (l.id === synthId ? saved.log : l));
          const reconciled = { ...state.snapshot, logs };
          setState({ syncError: null, snapshot: reconciled });
          persistUserSnapshot(userId, reconciled);
        }
        return saved.log.id;
      } catch (err) {
        if (gen !== sessionGeneration || activeUserId !== userId) return null;
        const wasDeletedInFlight = deletedPendingSyntheticIds.has(synthId);
        deletedPendingSyntheticIds.delete(synthId);

        if (pendingQueue && isRetryableError(err)) {
          if (!wasDeletedInFlight) {
            await enqueueForUser(mutation, gen);
          }
          return null;
        }

        if (itemMutationVersion.get(key) === itemVer) {
          const rolledBack: HistorySnapshot = {
            progress: restoreProgressRow(state.snapshot, input.kind, input.itemKey, prevProgress),
            logs: restoreLogRow(state.snapshot, input.kind, input.itemKey, readDate, prevLog),
          };
          setState({ syncError: "visit_failed", snapshot: rolledBack });
          persistUserSnapshot(userId, rolledBack);
        }
        return null;
      }
    }).finally(() => {
      if (pendingSyntheticVisits.get(synthId) === requestPromise) {
        pendingSyntheticVisits.delete(synthId);
      }
    });

    pendingSyntheticVisits.set(synthId, requestPromise);
    await requestPromise;
  };

  const toggleCompleted = async (rawInput: VisitInput & { completed: boolean }): Promise<void> => {
    mutationEpoch += 1;
    const input = normalizeVisitInput(rawInput);
    const at = now();
    const readDate = localDateKey(at);
    const key = progressMapKey(input.kind, input.itemKey);
    const itemVer = bumpItemVersion(key);

    const prevProgress = state.snapshot.progress.find((p) => progressMapKey(p.kind, p.itemKey) === key);
    const prevLog = state.snapshot.logs.find(
      (l) => progressMapKey(l.kind, l.itemKey) === key && l.readDate === readDate,
    );

    const next = applyCompleteToSnapshot(state.snapshot, input, at);
    setState({ snapshot: next });

    if (!canUseRemote()) {
      deps.local.write(next);
      return;
    }

    const gen = sessionGeneration;
    const userId = activeUserId!;
    persistUserSnapshot(userId, next);

    const payload = toCompletePayload(input, at);
    const mutation: PendingHistoryMutation = {
      id: nextMutationId(),
      userId,
      kind: "complete",
      payload,
      queuedAt: at.toISOString(),
    };

    await serializeItemMutation(key, async () => {
      if (gen !== sessionGeneration || activeUserId !== userId) return;

      if (pendingQueue) {
        const queuedBehind = await enqueueIfQueueNonEmpty(mutation, gen);
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        if (queuedBehind.enqueued) {
          if (!queuedBehind.flushAlreadyRunning) {
            await flushQueueInternal(gen, userId);
          }
          return;
        }
      }

      try {
        const saved = await remote!.setCompleted(payload);
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        persistedProgressKeys.add(progressMapKey(saved.progress.kind, saved.progress.itemKey));
        if (itemMutationVersion.get(key) === itemVer) {
          const reconciled = reconcileProgressInSnapshot(state.snapshot, saved.progress);
          setState({ syncError: null, snapshot: reconciled });
          persistUserSnapshot(userId, reconciled);
        }
      } catch (err) {
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        if (pendingQueue && isRetryableError(err)) {
          await enqueueForUser(mutation, gen);
          return;
        }
        if (itemMutationVersion.get(key) === itemVer) {
          const rolledBack: HistorySnapshot = {
            progress: restoreProgressRow(state.snapshot, input.kind, input.itemKey, prevProgress),
            logs: prevProgress
              ? state.snapshot.logs
              : restoreLogRow(state.snapshot, input.kind, input.itemKey, readDate, prevLog),
          };
          setState({ syncError: "complete_failed", snapshot: rolledBack });
          persistUserSnapshot(userId, rolledBack);
        }
      }
    });
  };

  const deleteLog = async (id: string): Promise<void> => {
    mutationEpoch += 1;
    const removed = state.snapshot.logs.find((l) => l.id === id);
    const removedIndex = state.snapshot.logs.findIndex((l) => l.id === id);
    const next = removeLogFromSnapshot(state.snapshot, id);
    setState({ snapshot: next });

    if (!canUseRemote()) {
      deps.local.write(next);
      return;
    }

    const gen = sessionGeneration;
    const userId = activeUserId!;
    persistUserSnapshot(userId, next);

    const sendOrQueueDelete = async (remoteId: string): Promise<void> => {
      const mutation: PendingHistoryMutation = {
        id: nextMutationId(),
        userId,
        kind: "delete_log",
        logId: remoteId,
        queuedAt: now().toISOString(),
      };

      if (pendingQueue) {
        const queuedBehind = await enqueueIfQueueNonEmpty(mutation, gen);
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        if (queuedBehind.enqueued) {
          if (!queuedBehind.flushAlreadyRunning) {
            await flushQueueInternal(gen, userId);
          }
          return;
        }
      }

      try {
        await remote!.deleteLog(remoteId);
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        setState({ syncError: null });
      } catch (err) {
        if (gen !== sessionGeneration || activeUserId !== userId) return;
        if (pendingQueue && isRetryableError(err)) {
          await enqueueForUser(mutation, gen);
          return;
        }
        const logs = [...state.snapshot.logs];
        if (removed) {
          const restored = isSyntheticLogId(removed.id) ? { ...removed, id: remoteId } : removed;
          logs.splice(Math.min(Math.max(0, removedIndex), logs.length), 0, restored);
        }
        const rolledBack: HistorySnapshot = { ...state.snapshot, logs };
        setState({ syncError: "delete_log_failed", snapshot: rolledBack });
        persistUserSnapshot(userId, rolledBack);
      }
    };

    if (isSyntheticLogId(id)) {
      const pending = pendingSyntheticVisits.get(id);
      if (!pending) {
        // Optimistic log is not in flight: strip any queued visit (and orphaned complete) without sending a synthetic ID.
        if (pendingQueue) {
          await removeQueuedSyntheticVisit(id, userId, gen);
        }
        return;
      }
      deletedPendingSyntheticIds.add(id);
      const work = (async () => {
        const resolvedId = await pending;
        if (gen !== sessionGeneration || activeUserId !== userId || !resolvedId) return;
        await sendOrQueueDelete(resolvedId);
      })();
      inFlightSyntheticDeletes.add(work);
      try {
        await work;
      } finally {
        inFlightSyntheticDeletes.delete(work);
      }
      return;
    }

    await sendOrQueueDelete(id);
  };

  const clearAll = async (): Promise<void> => {
    mutationEpoch += 1;
    const prev = state.snapshot;
    setState({ snapshot: EMPTY_HISTORY });

    if (!canUseRemote()) {
      deps.local.clear();
      return;
    }

    const gen = sessionGeneration;
    const userId = activeUserId!;
    try {
      await remote!.clearAll();
      if (gen !== sessionGeneration || activeUserId !== userId) return;
      await clearUserQueue(userId);
      if (gen !== sessionGeneration || activeUserId !== userId) return;
      persistedProgressKeys.clear();
      userCache?.clear(userId);
      setState({ syncError: null, pendingCount: 0 });
    } catch {
      if (gen !== sessionGeneration || activeUserId !== userId) return;
      setState({
        syncError: "clear_failed",
        snapshot: prev,
      });
    }
  };

  const flushPending = async (): Promise<void> => {
    if (!canUseRemote() || !pendingQueue || !activeUserId) return;
    const gen = sessionGeneration;
    const userId = activeUserId;
    setState({ syncing: true, syncError: null });
    const flushed = await flushQueueInternal(gen, userId);
    if (gen !== sessionGeneration || activeUserId !== userId) return;
    setState({ syncing: false, syncError: flushed ? null : "sync_failed" });
  };

  const refresh = async (): Promise<void> => {
    if (!canUseRemote() || !activeUserId) {
      setState({ snapshot: deps.local.read(), syncError: null });
      return;
    }
    await loadFromRemote(false, sessionGeneration, activeUserId);
  };

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    hydrateLocal,
    activateUser,
    deactivateUser,
    recordVisit,
    toggleCompleted,
    deleteLog,
    clearAll,
    refresh,
    flushPending,
  };
}
