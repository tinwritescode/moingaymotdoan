import { messagesFor, type Locale } from "@moingaymotdoan/core/i18n";
import {
  DEFAULT_REMIND_HOUR,
  isRemindHour,
  type StreakState,
} from "@moingaymotdoan/core/streak";
import { THEME_PALETTES } from "@moingaymotdoan/tokens/themes";

export const REMINDER_CHANNEL_ID = "reading-reminders";
export const REMINDER_ID_PREFIX = "mmdd-daily-reading-reminder";
const SCHEDULE_HORIZON_DAYS = 7;

export type ReminderPermissionStatus = "granted" | "denied" | "undetermined";

export type SyncDailyReminderParams = {
  enabled: boolean;
  remindHour: number;
  locale: Locale;
  streakDays: number;
  readToday: boolean;
  /** Optional full streak state to surface `notifyRescue` copy when yesterday was missed. */
  streakState?: StreakState;
  now?: Date;
  horizonDays?: number;
};

export type PlannedReminder = {
  identifier: string;
  fireDate: Date;
  title: string;
  body: string;
  url: string;
  channelId: string;
};

export type NotificationsBackend = {
  getPermissionStatus(): Promise<ReminderPermissionStatus>;
  ensureChannel(locale: Locale): Promise<void>;
  cancelExisting(prefix: string): Promise<void>;
  schedule(reminder: PlannedReminder): Promise<void>;
};

/**
 * Pure scheduler that computes the exact upcoming local reminder times and localized copy
 * from `@moingaymotdoan/core/i18n` & `@moingaymotdoan/core/streak`.
 *
 * Key rules:
 * - When `enabled` is `false`, returns `[]` (cancels all pending reminders).
 * - When `readToday` is `true`, skips today completely and schedules the first reminder for tomorrow at `remindHour:00`.
 * - When `readToday` is `false` and `remindHour:00` is still ahead today, schedules today; otherwise tomorrow.
 * - Schedules up to `horizonDays` (default 7) future daily reminders so offline users keep receiving reminders
 *   even if they don't reopen the app for several days.
 */
export function computeReminderSchedule(params: SyncDailyReminderParams): PlannedReminder[] {
  if (!params.enabled) return [];

  const now = params.now ?? new Date();
  const hour = isRemindHour(params.remindHour) ? params.remindHour : DEFAULT_REMIND_HOUR;
  const horizon = Math.max(1, Math.min(14, params.horizonDays ?? SCHEDULE_HORIZON_DAYS));
  const t = messagesFor(params.locale).streak;
  const url = "/(tabs)";

  const todayTarget = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, 0, 0, 0);
  const startDayOffset = params.readToday || todayTarget.getTime() <= now.getTime() ? 1 : 0;

  const isRescueToday =
    startDayOffset === 0 && !params.readToday && params.streakState?.kind === "rescue" && params.streakDays > 0;

  const planned: PlannedReminder[] = [];
  for (let i = 0; i < horizon; i++) {
    const fireDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + startDayOffset + i,
      hour,
      0,
      0,
      0,
    );

    let copy: { title: string; body: string };
    if (i === 0) {
      if (isRescueToday) {
        copy = t.notifyRescue(params.streakDays);
      } else if (params.streakDays > 0) {
        copy = t.notifyAtRisk(params.streakDays);
      } else {
        copy = t.notifyStart;
      }
    } else if (i === 1 && params.streakDays > 0 && !isRescueToday) {
      copy = t.notifyRescue(params.streakDays);
    } else {
      copy = t.notifyStart;
    }

    planned.push({
      identifier: `${REMINDER_ID_PREFIX}-${i}`,
      fireDate,
      title: copy.title,
      body: copy.body,
      url,
      channelId: REMINDER_CHANNEL_ID,
    });
  }

  return planned;
}

function getNotificationsModule() {
  return require("expo-notifications") as typeof import("expo-notifications");
}

function isAndroidPlatform(): boolean {
  try {
    const { Platform } = require("react-native") as typeof import("react-native");
    return Platform.OS === "android";
  } catch {
    return false;
  }
}

let handlerConfigured = false;

/** Configures foreground notification display behavior once at app startup. */
export function configureNotificationHandler(): void {
  if (handlerConfigured) return;
  handlerConfigured = true;
  try {
    const Notifications = getNotificationsModule();
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });
  } catch {
    // Ignore in non-native environments.
  }
}

/** Creates or updates the Android `reading-reminders` notification channel. */
export async function ensureReminderChannelAsync(locale: Locale = "vi"): Promise<void> {
  if (!isAndroidPlatform()) return;
  const Notifications = getNotificationsModule();
  const channelName = locale === "en" ? "Daily reading reminders" : "Nhắc đọc Kinh Thánh mỗi ngày";
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: channelName,
    importance: Notifications.AndroidImportance.DEFAULT,
    vibrationPattern: [0, 180, 120, 180],
    lightColor: THEME_PALETTES.light.accent,
  });
}

export async function getReminderPermissionStatusAsync(): Promise<ReminderPermissionStatus> {
  try {
    const Notifications = getNotificationsModule();
    const res = await Notifications.getPermissionsAsync();
    if (res.granted || res.status === "granted") return "granted";
    if (res.status === "denied") return "denied";
    return "undetermined";
  } catch {
    return "denied";
  }
}

export async function requestReminderPermissionAsync(locale: Locale = "vi"): Promise<boolean> {
  try {
    await ensureReminderChannelAsync(locale);
    const Notifications = getNotificationsModule();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  } catch {
    return false;
  }
}

function createNativeNotificationsBackend(): NotificationsBackend {
  return {
    getPermissionStatus: getReminderPermissionStatusAsync,
    ensureChannel: ensureReminderChannelAsync,
    async cancelExisting(prefix: string): Promise<void> {
      const Notifications = getNotificationsModule();
      const scheduled = await Notifications.getAllScheduledNotificationsAsync();
      await Promise.all(
        scheduled
          .filter((req) => req.identifier.startsWith(prefix))
          .map((req) => Notifications.cancelScheduledNotificationAsync(req.identifier)),
      );
    },
    async schedule(reminder: PlannedReminder): Promise<void> {
      const Notifications = getNotificationsModule();
      await Notifications.scheduleNotificationAsync({
        identifier: reminder.identifier,
        content: {
          title: reminder.title,
          body: reminder.body,
          sound: "default",
          data: { url: reminder.url, tag: "streak" },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: reminder.fireDate,
          channelId: reminder.channelId,
        },
      });
    },
  };
}

let defaultBackendSingleton: NotificationsBackend | null = null;

function getDefaultNativeNotificationsBackend(): NotificationsBackend {
  if (!defaultBackendSingleton) {
    defaultBackendSingleton = createNativeNotificationsBackend();
  }
  return defaultBackendSingleton;
}

type SyncQueueState = {
  version: number;
  chain: Promise<unknown>;
};

const syncQueues = new WeakMap<NotificationsBackend, SyncQueueState>();

function getSyncQueue(backend: NotificationsBackend): SyncQueueState {
  let state = syncQueues.get(backend);
  if (!state) {
    state = { version: 0, chain: Promise.resolve() };
    syncQueues.set(backend, state);
  }
  return state;
}

/**
 * Reconciles the OS scheduled local notifications with the reader's current reminder settings and streak.
 * Serialized with latest-wins semantics per backend so overlapping async toggles can NEVER schedule
 * a stale reminder after the reader turns reminders off.
 */
export function syncDailyReminder(
  params: SyncDailyReminderParams,
  backend: NotificationsBackend = getDefaultNativeNotificationsBackend(),
): Promise<{ scheduled: boolean; count: number; nextFireDate: Date | null }> {
  const queue = getSyncQueue(backend);
  const version = ++queue.version;

  const run = async (): Promise<{ scheduled: boolean; count: number; nextFireDate: Date | null }> => {
    if (version !== queue.version) {
      return { scheduled: false, count: 0, nextFireDate: null };
    }

    await backend.cancelExisting(REMINDER_ID_PREFIX);
    if (version !== queue.version) {
      return { scheduled: false, count: 0, nextFireDate: null };
    }

    const planned = computeReminderSchedule(params);
    if (planned.length === 0) {
      return { scheduled: false, count: 0, nextFireDate: null };
    }

    const permission = await backend.getPermissionStatus();
    if (permission !== "granted" || version !== queue.version) {
      return { scheduled: false, count: 0, nextFireDate: null };
    }

    await backend.ensureChannel(params.locale);
    if (version !== queue.version) {
      return { scheduled: false, count: 0, nextFireDate: null };
    }

    let scheduledCount = 0;
    for (const item of planned) {
      if (version !== queue.version) {
        return { scheduled: false, count: 0, nextFireDate: null };
      }
      await backend.schedule(item);
      scheduledCount += 1;
    }

    return {
      scheduled: scheduledCount > 0,
      count: scheduledCount,
      nextFireDate: planned[0]?.fireDate ?? null,
    };
  };

  const next = queue.chain.catch(() => {}).then(run);
  queue.chain = next;
  return next;
}

/**
 * Listens for local notification taps (including cold-launch taps) and invokes `onNavigate`
 * with the notification's target Expo Router path (defaulting to `/(tabs)`).
 */
export function subscribeToReminderResponses(onNavigate: (targetPath: string) => void): () => void {
  try {
    const Notifications = getNotificationsModule();
    const handledIds = new Set<string>();

    const handleResponse = (
      response: import("expo-notifications").NotificationResponse | null | undefined,
    ) => {
      if (!response) return;
      const id = response.notification.request.identifier;
      const date = response.notification.date ?? "";
      const dedupKey = `${id}:${date}`;
      if (handledIds.has(dedupKey)) return;
      handledIds.add(dedupKey);

      const rawUrl = response.notification.request.content.data?.url;
      const target = typeof rawUrl === "string" && rawUrl.trim() ? rawUrl.trim() : "/(tabs)";
      onNavigate(target);
    };

    const subscription = Notifications.addNotificationResponseReceivedListener(handleResponse);
    if (typeof Notifications.getLastNotificationResponseAsync === "function") {
      void Notifications.getLastNotificationResponseAsync()
        .then(handleResponse)
        .catch(() => {});
    }

    return () => {
      subscription.remove();
    };
  } catch {
    return () => {};
  }
}
