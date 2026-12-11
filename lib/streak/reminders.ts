import { messagesFor, type Locale } from "../i18n";
import { addDays, type StreakState } from "./streak";

/** One device subscribed to reminders, as the server stores it. */
export type PushRow = {
  endpoint: string;
  p256dh: string;
  auth: string;
  /** IANA time zone, e.g. Asia/Ho_Chi_Minh. */
  tz: string;
  remindHour: number;
  locale: Locale;
  /** The last day the device's streak covered (read, rested or rekindled), local date. */
  lastReadDate: string | null;
  streak: number;
  /** Local date of the last notification, so a day gets at most one. */
  lastSentDate: string | null;
};

export type ReminderPayload = { title: string; body: string; url: string; tag: "streak" };

const RESCUE_FROM_MINUTES = 8 * 60;

/** Both IANA names Vietnam goes by: browsers report either. */
const VIETNAM_ZONES = new Set(["Asia/Ho_Chi_Minh", "Asia/Saigon"]);

/**
 * Whose clock a reminder hour is read on, for a device outside Vietnam: the zone's city (America/Los_Angeles →
 * Los Angeles), else its UTC offset (Etc/GMT-9 → GMT+9). Null in Vietnam, where the hour needs no note.
 */
export function zonePlace(tz: string, now = new Date()): string | null {
  if (VIETNAM_ZONES.has(tz)) return null;
  const [area, ...rest] = tz.split("/");
  const city = rest.at(-1);
  if (city && area !== "Etc") return city.replaceAll("_", " ");
  const offset = new Intl.DateTimeFormat("en", { timeZone: tz, timeZoneName: "shortOffset" })
    .formatToParts(now)
    .find((p) => p.type === "timeZoneName");
  return offset?.value ?? tz;
}

const payload = (locale: Locale, m: { title: string; body: string }): ReminderPayload => ({
  ...m,
  url: locale === "en" ? "/en" : "/",
  tag: "streak",
});

/** Local calendar date and minutes past midnight at `now` in `tz`. */
export function localClock(now: Date, tz: string): { date: string; minutes: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** The notification this device should get now, if any; `date` is the local day to record as sent. */
export function decideReminder(row: PushRow, now: Date): { date: string; payload: ReminderPayload } | null {
  const { date, minutes } = localClock(now, row.tz);
  if (row.lastSentDate === date || row.lastReadDate === date) return null;
  const t = messagesFor(row.locale).streak;
  const send = (m: { title: string; body: string }) => ({ date, payload: payload(row.locale, m) });

  if (row.streak > 0 && row.lastReadDate === addDays(date, -2) && minutes >= RESCUE_FROM_MINUTES) {
    return send(t.notifyRescue(row.streak));
  }
  if (minutes < row.remindHour * 60) return null;
  return send(row.streak > 0 && row.lastReadDate === addDays(date, -1) ? t.notifyAtRisk(row.streak) : t.notifyStart);
}

/** The reminder this reader would get for their streak as it stands, shown on request as a sample. */
export function sampleReminder(state: StreakState, locale: Locale): ReminderPayload {
  const t = messagesFor(locale).streak;
  if (state.kind === "rescue") return payload(locale, t.notifyRescue(state.days));
  return payload(locale, state.days > 0 ? t.notifyAtRisk(state.days) : t.notifyStart);
}

/** What a device tells the server about its streak: the last day the streak covers and its length. */
export function reportFor(state: StreakState, today: string): Pick<PushRow, "lastReadDate" | "streak"> {
  switch (state.kind) {
    case "done":
      return { lastReadDate: today, streak: state.days };
    case "today":
      return { lastReadDate: state.days > 0 ? addDays(today, -1) : null, streak: state.days };
    case "rescue":
      return { lastReadDate: addDays(today, -2), streak: state.days };
    default: {
      const _exhaustive: never = state;
      return _exhaustive;
    }
  }
}

/** Server persistence seam for push subscriptions (Postgres in prod, memory in tests). */
export type PushStore = {
  /** Insert or update a device; keeps its last_sent_date. */
  upsert(row: Omit<PushRow, "lastSentDate">): Promise<void>;
  remove(endpoint: string): Promise<void>;
  /**
   * Up to `limit` devices with an endpoint after `after` (null: from the start), in endpoint order,
   * leaving out those already sent or read on their local day at `now`.
   */
  listDue(now: Date, after: string | null, limit: number): Promise<PushRow[]>;
  /** Records `date` as sent unless it already is; false when another run got there first. */
  claim(endpoint: string, date: string): Promise<boolean>;
};

export type PushSendResult = "sent" | "gone" | "failed";

/** Delivers one notification; "gone" when the push service says the subscription no longer exists. */
export type PushSender = (row: Pick<PushRow, "endpoint" | "p256dh" | "auth">, payload: ReminderPayload) => Promise<PushSendResult>;
