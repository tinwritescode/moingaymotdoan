import { messagesFor } from "@moingaymotdoan/core/i18n";
import { describe, expect, it, vi } from "vitest";
import {
  computeReminderSchedule,
  REMINDER_CHANNEL_ID,
  REMINDER_ID_PREFIX,
  syncDailyReminder,
  type NotificationsBackend,
  type PlannedReminder,
} from "./notifications";

describe("computeReminderSchedule", () => {
  it("returns empty list when disabled", () => {
    const plan = computeReminderSchedule({
      enabled: false,
      remindHour: 21,
      locale: "vi",
      streakDays: 5,
      readToday: false,
      now: new Date(2026, 11, 25, 10, 0, 0),
    });
    expect(plan).toEqual([]);
  });

  it("schedules today when unread and remindHour is still ahead", () => {
    const now = new Date(2026, 11, 25, 18, 30, 0);
    const plan = computeReminderSchedule({
      enabled: true,
      remindHour: 21,
      locale: "vi",
      streakDays: 7,
      readToday: false,
      now,
      horizonDays: 3,
    });

    expect(plan).toHaveLength(3);
    expect(plan[0]?.fireDate.getDate()).toBe(25);
    expect(plan[0]?.fireDate.getHours()).toBe(21);
    expect(plan[0]?.fireDate.getMinutes()).toBe(0);
    expect(plan[0]?.title).toBe(messagesFor("vi").streak.notifyAtRisk(7).title);
    expect(plan[0]?.channelId).toBe(REMINDER_CHANNEL_ID);
    expect(plan[1]?.fireDate.getDate()).toBe(26);
    expect(plan[1]?.title).toBe(messagesFor("vi").streak.notifyRescue(7).title);
  });

  it("skips today and schedules tomorrow when readToday is true even before remindHour", () => {
    const now = new Date(2026, 11, 25, 9, 15, 0);
    const plan = computeReminderSchedule({
      enabled: true,
      remindHour: 21,
      locale: "en",
      streakDays: 12,
      readToday: true,
      now,
      horizonDays: 2,
    });

    expect(plan[0]?.fireDate.getDate()).toBe(26);
    expect(plan[0]?.fireDate.getHours()).toBe(21);
    expect(plan[0]?.url).toBe("/(tabs)");
    expect(plan[0]?.title).toBe(messagesFor("en").streak.notifyAtRisk(12).title);
  });

  it("uses rescue copy when yesterday was missed and reminder is still ahead today", () => {
    const now = new Date(2026, 11, 25, 10, 0, 0);
    const plan = computeReminderSchedule({
      enabled: true,
      remindHour: 20,
      locale: "vi",
      streakDays: 14,
      readToday: false,
      streakState: {
        kind: "rescue",
        days: 14,
        record: 14,
        needed: 2,
        missed: "2026-12-24",
        restAvailable: true,
      },
      now,
      horizonDays: 2,
    });

    expect(plan[0]?.fireDate.getDate()).toBe(25);
    expect(plan[0]?.title).toBe(messagesFor("vi").streak.notifyRescue(14).title);
  });
});

describe("syncDailyReminder", () => {
  function createMockBackend(permission: "granted" | "denied" | "undetermined") {
    const scheduled: PlannedReminder[] = [];
    const cancelledPrefixes: string[] = [];
    const ensureChannel = vi.fn(async () => {});
    const backend: NotificationsBackend = {
      getPermissionStatus: vi.fn(async () => permission),
      ensureChannel,
      cancelExisting: vi.fn(async (prefix) => {
        cancelledPrefixes.push(prefix);
      }),
      schedule: vi.fn(async (item) => {
        scheduled.push(item);
      }),
    };
    return { backend, scheduled, cancelledPrefixes, ensureChannel };
  }

  it("cancels existing reminders and skips scheduling when permission is denied", async () => {
    const { backend, scheduled, cancelledPrefixes } = createMockBackend("denied");
    const res = await syncDailyReminder(
      {
        enabled: true,
        remindHour: 21,
        locale: "vi",
        streakDays: 3,
        readToday: false,
        now: new Date(2026, 11, 25, 14, 0, 0),
      },
      backend,
    );

    expect(cancelledPrefixes).toEqual([REMINDER_ID_PREFIX]);
    expect(res.scheduled).toBe(false);
    expect(res.count).toBe(0);
    expect(scheduled).toHaveLength(0);
  });

  it("creates channel and schedules notifications when enabled and granted", async () => {
    const { backend, scheduled, ensureChannel } = createMockBackend("granted");
    const res = await syncDailyReminder(
      {
        enabled: true,
        remindHour: 20,
        locale: "vi",
        streakDays: 0,
        readToday: false,
        now: new Date(2026, 11, 25, 14, 0, 0),
        horizonDays: 3,
      },
      backend,
    );

    expect(ensureChannel).toHaveBeenCalledWith("vi");
    expect(res.scheduled).toBe(true);
    expect(res.count).toBe(3);
    expect(scheduled).toHaveLength(3);
    expect(res.nextFireDate?.getDate()).toBe(25);
  });

  it("serializes overlapping reminder syncs with latest-wins so disabling mid-flight never leaves stale reminders scheduled", async () => {
    const scheduled: PlannedReminder[] = [];
    let releaseFirstCancel!: () => void;
    let markFirstCancelEntered!: () => void;
    const firstCancelEntered = new Promise<void>((resolve) => {
      markFirstCancelEntered = resolve;
    });
    let firstCancelBlocked = false;

    const backend: NotificationsBackend = {
      getPermissionStatus: vi.fn(async () => "granted" as const),
      ensureChannel: vi.fn(async () => {}),
      cancelExisting: vi.fn(async () => {
        if (!firstCancelBlocked) {
          firstCancelBlocked = true;
          markFirstCancelEntered();
          await new Promise<void>((resolve) => {
            releaseFirstCancel = resolve;
          });
        }
        scheduled.length = 0;
      }),
      schedule: vi.fn(async (item) => {
        scheduled.push(item);
      }),
    };

    const enablePromise = syncDailyReminder(
      {
        enabled: true,
        remindHour: 20,
        locale: "vi",
        streakDays: 5,
        readToday: false,
        now: new Date(2026, 11, 25, 14, 0, 0),
        horizonDays: 3,
      },
      backend,
    );

    // Wait until the first sync is actively mid-flight inside `cancelExisting`.
    await firstCancelEntered;

    // User toggles reminders OFF while the first sync is still in flight.
    const disablePromise = syncDailyReminder(
      {
        enabled: false,
        remindHour: 20,
        locale: "vi",
        streakDays: 5,
        readToday: false,
        now: new Date(2026, 11, 25, 14, 0, 0),
        horizonDays: 3,
      },
      backend,
    );

    releaseFirstCancel();

    const [firstRes, secondRes] = await Promise.all([enablePromise, disablePromise]);
    expect(firstRes.scheduled).toBe(false);
    expect(secondRes.scheduled).toBe(false);
    expect(scheduled).toHaveLength(0);
  });
});
