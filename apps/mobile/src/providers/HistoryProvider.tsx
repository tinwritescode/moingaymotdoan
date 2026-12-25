import { canonicalBookSlug } from "@moingaymotdoan/core/content";
import {
  buildBookSummaries,
  buildProgressMap,
  computeReadingStats,
  createHistoryEngine,
  createHttpHistoryAdapter,
  EMPTY_HISTORY,
  findLatestChapter,
  progressMapKey,
  type BookReadSummary,
  type HistoryEngine,
  type HistoryEngineState,
  type HistoryKind,
  type HistorySyncErrorCode,
  type ReadingLog,
  type ReadingProgress,
  type ReadingStats,
  type VisitInput,
} from "@moingaymotdoan/core/history";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AppState, type AppStateStatus } from "react-native";
import {
  createMobileLocalHistoryStore,
  createMobilePendingHistoryQueue,
} from "../adapters/storage";
import { getHistoryApiUrl } from "../config/env";
import { useAuth } from "./AuthProvider";

export type HistoryContextValue = {
  hydrated: boolean;
  syncing: boolean;
  syncError: HistorySyncErrorCode | null;
  remoteActive: boolean;
  pendingCount: number;
  progress: ReadingProgress[];
  logs: ReadingLog[];
  latestChapter: ReadingProgress | null;
  stats: ReadingStats;
  progressFor: (kind: HistoryKind, itemKey: string) => ReadingProgress | undefined;
  bookSummary: (bookSlug: string) => BookReadSummary | undefined;
  recordVisit: (input: VisitInput) => Promise<void>;
  toggleCompleted: (input: VisitInput & { completed: boolean }) => Promise<void>;
  deleteLog: (id: string) => Promise<void>;
  clearAllHistory: () => Promise<void>;
  refreshHistory: () => Promise<void>;
  flushPending: () => Promise<void>;
};

const EMPTY_STATS: ReadingStats = {
  chaptersRead: 0,
  chaptersCompleted: 0,
  booksOpened: 0,
  moodsRead: 0,
  readingDays: 0,
};

const FALLBACK_HISTORY: HistoryContextValue = {
  hydrated: false,
  syncing: false,
  syncError: null,
  remoteActive: false,
  pendingCount: 0,
  progress: [],
  logs: [],
  latestChapter: null,
  stats: EMPTY_STATS,
  progressFor: () => undefined,
  bookSummary: () => undefined,
  recordVisit: async () => {},
  toggleCompleted: async () => {},
  deleteLog: async () => {},
  clearAllHistory: async () => {},
  refreshHistory: async () => {},
  flushPending: async () => {},
};

const HistoryContext = createContext<HistoryContextValue>(FALLBACK_HISTORY);

export function HistoryProvider({
  engine: injectedEngine,
  children,
}: {
  engine?: HistoryEngine;
  children: ReactNode;
}) {
  const auth = useAuth();
  const getTokenRef = useRef(auth.getAccessToken);
  getTokenRef.current = auth.getAccessToken;

  const ownedEngineRef = useRef<HistoryEngine | null>(null);
  if (!injectedEngine && !ownedEngineRef.current) {
    const baseUrl = getHistoryApiUrl();
    ownedEngineRef.current = createHistoryEngine({
      local: createMobileLocalHistoryStore(),
      pendingQueue: createMobilePendingHistoryQueue(),
      remote: baseUrl
        ? createHttpHistoryAdapter({
            baseUrl,
            getAccessToken: (forceRefresh) => getTokenRef.current(forceRefresh),
          })
        : null,
    });
  }
  const engine = injectedEngine ?? ownedEngineRef.current!;

  const [state, setState] = useState<HistoryEngineState>(() => ({
    hydrated: false,
    syncing: false,
    syncError: null,
    remoteActive: false,
    pendingCount: 0,
    snapshot: EMPTY_HISTORY,
  }));

  useEffect(() => {
    const unsubscribe = engine.subscribe(setState);
    engine.hydrateLocal();
    setState(engine.getState());
    return unsubscribe;
  }, [engine]);

  const wasSignedInRef = useRef(false);
  const userId = auth.user?.id ?? null;

  useEffect(() => {
    if (!state.hydrated) return;
    if (userId) {
      wasSignedInRef.current = true;
      void engine.activateUser(userId);
    } else if (wasSignedInRef.current) {
      wasSignedInRef.current = false;
      engine.deactivateUser();
    }
  }, [engine, state.hydrated, userId]);

  // Flush offline outbox and refresh cloud history whenever the app returns to foreground.
  useEffect(() => {
    let lastAppState: AppStateStatus | string | null | undefined = AppState.currentState;
    const subscription = AppState.addEventListener("change", (nextState) => {
      const becameActive = lastAppState !== "active" && nextState === "active";
      lastAppState = nextState;
      if (!becameActive) return;
      void (async () => {
        await engine.flushPending();
        await engine.refresh();
      })();
    });
    return () => subscription.remove();
  }, [engine]);

  const progress = state.snapshot.progress;
  const logs = state.snapshot.logs;
  const progressByKey = useMemo(() => buildProgressMap(progress), [progress]);
  const bookSummaries = useMemo(() => buildBookSummaries(progress), [progress]);
  const latestChapter = useMemo(() => findLatestChapter(progress), [progress]);
  const stats = useMemo(() => computeReadingStats(state.snapshot), [state.snapshot]);

  const progressFor = useCallback(
    (kind: HistoryKind, itemKey: string) => progressByKey.get(progressMapKey(kind, itemKey)),
    [progressByKey],
  );

  const bookSummary = useCallback(
    (bookSlug: string) => bookSummaries.get(canonicalBookSlug(bookSlug) ?? bookSlug),
    [bookSummaries],
  );

  const recordVisit = useCallback((input: VisitInput) => engine.recordVisit(input), [engine]);
  const toggleCompleted = useCallback(
    (input: VisitInput & { completed: boolean }) => engine.toggleCompleted(input),
    [engine],
  );
  const deleteLog = useCallback((id: string) => engine.deleteLog(id), [engine]);
  const clearAllHistory = useCallback(() => engine.clearAll(), [engine]);
  const refreshHistory = useCallback(() => engine.refresh(), [engine]);
  const flushPending = useCallback(() => engine.flushPending(), [engine]);

  const value = useMemo<HistoryContextValue>(
    () => ({
      hydrated: state.hydrated,
      syncing: state.syncing,
      syncError: state.syncError,
      remoteActive: state.remoteActive,
      pendingCount: state.pendingCount,
      progress,
      logs,
      latestChapter,
      stats,
      progressFor,
      bookSummary,
      recordVisit,
      toggleCompleted,
      deleteLog,
      clearAllHistory,
      refreshHistory,
      flushPending,
    }),
    [
      state.hydrated,
      state.syncing,
      state.syncError,
      state.remoteActive,
      state.pendingCount,
      progress,
      logs,
      latestChapter,
      stats,
      progressFor,
      bookSummary,
      recordVisit,
      toggleCompleted,
      deleteLog,
      clearAllHistory,
      refreshHistory,
      flushPending,
    ],
  );

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
}

export function useHistory(): HistoryContextValue {
  return useContext(HistoryContext);
}
