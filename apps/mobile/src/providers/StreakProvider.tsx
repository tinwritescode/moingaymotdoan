import {
  createHttpStreakMarksRemote,
  localDateKey,
  type StreakMarksRemote,
} from "@moingaymotdoan/core/history";
import {
  computeStreak,
  DEFAULT_REMIND_HOUR,
  EMPTY_MARKS,
  firstMonth as computeFirstMonth,
  isDateKey,
  isRemindHour,
  mergeMarks,
  monthGrid,
  readDaysFromLogs,
  weekStrip,
  type DayMark,
  type StreakInput,
  type StreakMarks,
  type StreakState,
} from "@moingaymotdoan/core/streak";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { requestReminderPermissionAsync, syncDailyReminder } from "../adapters/notifications";
import { readStorage, STORAGE_KEYS, writeStorage } from "../adapters/storage";
import { getHistoryApiUrl } from "../config/env";
import { useAuth } from "./AuthProvider";
import { useHistory } from "./HistoryProvider";
import { useLocale } from "./LocaleProvider";

/** Resilient field-by-field parser matching web's `parseStreakMarks`. */
export function parseStoredStreakMarks(raw: string | null): StreakMarks {
  try {
    const v: unknown = raw ? JSON.parse(raw) : null;
    if (typeof v !== "object" || v === null) return EMPTY_MARKS;
    const restDays = "restDays" in v && Array.isArray(v.restDays) ? v.restDays.filter(isDateKey) : [];
    const restartedOn = "restartedOn" in v && isDateKey(v.restartedOn) ? v.restartedOn : null;
    const remindHour = "remindHour" in v && isRemindHour(v.remindHour) ? v.remindHour : DEFAULT_REMIND_HOUR;
    return { restDays, restartedOn, remindHour };
  } catch {
    return EMPTY_MARKS;
  }
}

export type StreakContextValue = {
  ready: boolean;
  state: StreakState;
  week: { date: string; mark: DayMark }[];
  month: (month: string) => ReturnType<typeof monthGrid>;
  firstMonth: string;
  atRisk: boolean;
  now: Date;
  remindHour: number;
  reminderEnabled: boolean;
  readDays: ReadonlyMap<string, number>;
  rest: () => void;
  restart: () => void;
  setRemindHour: (hour: number) => void;
  /** Enables or disables local daily reminders; requests OS permission when enabling. */
  setReminderEnabled: (enabled: boolean) => Promise<boolean>;
};

const FALLBACK_STREAK: StreakContextValue = {
  ready: false,
  state: { kind: "today", days: 0, record: 0 },
  week: [],
  month: () => ({ lead: 0, days: [] }),
  firstMonth: localDateKey(new Date()).slice(0, 7),
  atRisk: false,
  now: new Date(),
  remindHour: DEFAULT_REMIND_HOUR,
  reminderEnabled: false,
  readDays: new Map(),
  rest: () => {},
  restart: () => {},
  setRemindHour: () => {},
  setReminderEnabled: async () => false,
};

const StreakContext = createContext<StreakContextValue>(FALLBACK_STREAK);

export function StreakProvider({
  remoteFor,
  children,
}: {
  remoteFor?: (userId: string) => StreakMarksRemote | null;
  children: ReactNode;
}) {
  const history = useHistory();
  const auth = useAuth();
  const { locale } = useLocale();

  const [marks, setMarks] = useState<StreakMarks>(() =>
    parseStoredStreakMarks(readStorage(STORAGE_KEYS.streak)),
  );
  const [reminderEnabled, setReminderEnabledState] = useState<boolean>(
    () => readStorage(STORAGE_KEYS.reminderEnabled) === "1",
  );
  const [now, setNow] = useState<Date>(() => new Date());

  // Re-evaluate clock every minute and immediately when app returns to foreground.
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    let lastState: AppStateStatus | string | null | undefined = AppState.currentState;
    const sub = AppState.addEventListener("change", (next) => {
      if (lastState !== "active" && next === "active") {
        setNow(new Date());
      }
      lastState = next;
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);

  const saveMarks = useCallback((next: StreakMarks) => {
    setMarks((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    writeStorage(STORAGE_KEYS.streak, JSON.stringify(next));
  }, []);

  const readDays = useMemo(() => readDaysFromLogs(history.logs), [history.logs]);
  const today = localDateKey(now);

  const input = useMemo<StreakInput>(
    () => ({
      readDays,
      restDays: new Set(marks.restDays),
      restartedOn: marks.restartedOn,
      today,
    }),
    [readDays, marks.restDays, marks.restartedOn, today],
  );

  const state = useMemo(() => computeStreak(input), [input]);
  const week = useMemo(() => weekStrip(input), [input]);
  const firstMonth = useMemo(() => computeFirstMonth(input), [input]);
  const atRisk = state.kind === "today" && state.days > 0 && now.getHours() >= marks.remindHour;
  const month = useCallback((m: string) => monthGrid(input, m), [input]);

  // Cloud streak marks sync via React Query when signed in.
  const userId = auth.user?.id ?? null;
  const getTokenRef = useRef(auth.getAccessToken);
  getTokenRef.current = auth.getAccessToken;

  const remote = useMemo<StreakMarksRemote | null>(() => {
    if (!userId) return null;
    if (remoteFor) return remoteFor(userId);
    const baseUrl = getHistoryApiUrl();
    return baseUrl
      ? createHttpStreakMarksRemote({
          baseUrl,
          getAccessToken: (force) => getTokenRef.current(force),
        })
      : null;
  }, [userId, remoteFor]);

  const pulled = useQuery({
    queryKey: ["streak-marks", userId],
    queryFn: async () => (remote ? remote.fetch() : null),
    enabled: remote !== null,
    staleTime: Infinity,
  });

  const pushMutation = useMutation({
    mutationFn: (args: { server: StreakMarksRemote; nextMarks: StreakMarks }) =>
      args.server.merge(args.nextMarks),
  });
  const pushMutateRef = useRef(pushMutation.mutateAsync);
  pushMutateRef.current = pushMutation.mutateAsync;

  const mergedForRef = useRef<string | null>(null);
  const marksKey = JSON.stringify(marks);

  useEffect(() => {
    if (!userId || !remote || !pulled.isSuccess) return;
    const isFirstMerge = mergedForRef.current !== userId;
    mergedForRef.current = userId;
    let cancelled = false;
    const payload = isFirstMerge && pulled.data ? mergeMarks(marks, pulled.data) : marks;
    void pushMutateRef
      .current({ server: remote, nextMarks: payload })
      .then((merged) => {
        if (!cancelled) saveMarks(merged);
      })
      .catch(() => {
        // Failed push retries on next mark change or session start.
      });
    return () => {
      cancelled = true;
    };
    // `marksKey` tracks value equality to prevent redundant pushes after server merge.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, remote, pulled.isSuccess, pulled.data, marksKey, saveMarks]);

  // Keep local daily reading reminder synchronized with streak state, hour, and locale.
  useEffect(() => {
    if (!history.hydrated) return;
    void syncDailyReminder({
      enabled: reminderEnabled,
      remindHour: marks.remindHour,
      locale,
      streakDays: state.days,
      readToday: state.kind === "done",
      streakState: state,
    }).catch(() => {});
  }, [history.hydrated, reminderEnabled, marks.remindHour, locale, state.kind, state.days, state]);

  const rest = useCallback(() => {
    if (state.kind !== "rescue" || !state.restAvailable) return;
    saveMarks({ ...marks, restDays: [...marks.restDays, state.missed] });
  }, [marks, state, saveMarks]);

  const restart = useCallback(() => {
    saveMarks({ ...marks, restartedOn: localDateKey(new Date()) });
  }, [marks, saveMarks]);

  const setRemindHour = useCallback(
    (hour: number) => {
      if (!isRemindHour(hour)) return;
      saveMarks({ ...marks, remindHour: hour });
    },
    [marks, saveMarks],
  );

  const setReminderEnabled = useCallback(
    async (enabled: boolean): Promise<boolean> => {
      if (enabled) {
        const granted = await requestReminderPermissionAsync(locale);
        if (!granted) {
          setReminderEnabledState(false);
          writeStorage(STORAGE_KEYS.reminderEnabled, "0");
          return false;
        }
      }
      setReminderEnabledState(enabled);
      writeStorage(STORAGE_KEYS.reminderEnabled, enabled ? "1" : "0");
      return enabled;
    },
    [locale],
  );

  const value = useMemo<StreakContextValue>(
    () => ({
      ready: history.hydrated,
      state,
      week,
      month,
      firstMonth,
      atRisk,
      now,
      remindHour: marks.remindHour,
      reminderEnabled,
      readDays,
      rest,
      restart,
      setRemindHour,
      setReminderEnabled,
    }),
    [
      history.hydrated,
      state,
      week,
      month,
      firstMonth,
      atRisk,
      now,
      marks.remindHour,
      reminderEnabled,
      readDays,
      rest,
      restart,
      setRemindHour,
      setReminderEnabled,
    ],
  );

  return <StreakContext.Provider value={value}>{children}</StreakContext.Provider>;
}

export function useStreak(): StreakContextValue {
  return useContext(StreakContext);
}
