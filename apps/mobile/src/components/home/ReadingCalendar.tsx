import { localDateKey } from "@moingaymotdoan/core/history";
import { addMonths, type CalendarDay } from "@moingaymotdoan/core/streak";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import * as Haptics from "expo-haptics";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { readStorage, writeStorage } from "../../adapters/storage";
import { useLocale, useStreak, useTheme } from "../../providers";
import { CALENDAR_VIEW_STORAGE_KEY, chunkRows, withHexAlpha } from "./home-helpers";

type CalendarViewMode = "week" | "month";

const VIEWS: readonly CalendarViewMode[] = ["week", "month"];

function dayNumber(d: CalendarDay): number {
  return Number(d.date.slice(8));
}

/** Interactive Week strip / Month grid calendar persisted to device storage. */
export function ReadingCalendar() {
  const { palette, isDark } = useTheme();
  const { t } = useLocale();
  const [view, setView] = useState<CalendarViewMode>(() =>
    readStorage(CALENDAR_VIEW_STORAGE_KEY) === "month" ? "month" : "week",
  );

  const onAccentText = isDark ? palette.paper : palette.card;

  const choose = (next: CalendarViewMode) => {
    setView(next);
    writeStorage(CALENDAR_VIEW_STORAGE_KEY, next);
    void Haptics.selectionAsync().catch(() => {});
  };

  return (
    <View style={styles.root}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t.streak.views.label}
        style={[
          styles.toggleWrap,
          { backgroundColor: palette.paper, borderColor: palette.rule },
        ]}
      >
        {VIEWS.map((v) => {
          const active = view === v;
          return (
            <Pressable
              key={v}
              onPress={() => choose(v)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.toggleBtn,
                active && { backgroundColor: palette.accent },
              ]}
            >
              <Text
                style={[
                  styles.toggleLabel,
                  {
                    color: active ? onAccentText : palette.muted,
                    fontFamily: active
                      ? UI_FONT_FAMILIES.native.medium
                      : UI_FONT_FAMILIES.native.regular,
                  },
                ]}
              >
                {t.streak.views[v]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {view === "month" ? <MonthView /> : <WeekStrip />}
    </View>
  );
}

function WeekStrip() {
  const { palette } = useTheme();
  const { t } = useLocale();
  const streak = useStreak();

  return (
    <View style={styles.weekRow}>
      {streak.week.map((d, i) => {
        const weekday = t.streak.weekdays[i] ?? "";
        const dotStyle =
          d.mark === "read"
            ? { backgroundColor: palette.accent }
            : d.mark === "rest" || d.mark === "rekindled"
              ? { backgroundColor: withHexAlpha(palette.accent, 0.45) }
              : d.mark === "missed"
                ? { backgroundColor: palette.rule }
                : d.mark === "today"
                  ? {
                      borderWidth: 1.8,
                      borderColor: palette.accent,
                      borderStyle: "dashed" as const,
                    }
                  : {
                      borderWidth: 1,
                      borderColor: palette.rule,
                    };

        return (
          <View
            key={d.date}
            accessible
            accessibilityLabel={`${weekday}: ${t.streak.marks[d.mark]}`}
            style={styles.weekCell}
          >
            <Text style={[styles.weekDayText, { color: palette.muted }]}>{weekday}</Text>
            <View style={[styles.weekDot, dotStyle]} />
          </View>
        );
      })}
    </View>
  );
}

function MonthView() {
  const { palette, isDark } = useTheme();
  const { t } = useLocale();
  const streak = useStreak();

  const today = localDateKey(streak.now);
  const currentMonth = today.slice(0, 7);
  const [shown, setShown] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  const month = shown ?? currentMonth;
  const grid = useMemo(() => streak.month(month), [streak, month]);
  const pickedDay = grid.days.find((d) => d.date === (picked ?? today)) ?? null;
  const onAccentText = isDark ? palette.paper : palette.card;

  const canPrev = month > streak.firstMonth;
  const canNext = month < currentMonth;

  const go = (delta: number) => {
    setShown(addMonths(month, delta));
    setPicked(null);
    void Haptics.selectionAsync().catch(() => {});
  };

  const formatDetail = (d: CalendarDay) =>
    t.streak.dayDetail(
      dayNumber(d),
      Number(d.date.slice(5, 7)),
      d.reads > 0 ? t.home.chaptersCount(d.reads) : t.streak.marks[d.mark],
    );

  // Build fixed 7-column rows so Android & iOS align identically without flex-wrap drift.
  const rows = useMemo(() => {
    const cells: (CalendarDay | null)[] = [
      ...Array.from<null>({ length: grid.lead }).fill(null),
      ...grid.days,
    ];
    while (cells.length % 7 !== 0) {
      cells.push(null);
    }
    return chunkRows(cells, 7);
  }, [grid]);

  const monthNum = Number(month.slice(5, 7));
  const yearNum = Number(month.slice(0, 4));

  return (
    <View style={styles.monthWrap}>
      {/* Month navigation bar */}
      <View style={styles.monthHeader}>
        <Pressable
          disabled={!canPrev}
          onPress={() => go(-1)}
          accessibilityRole="button"
          accessibilityLabel={t.streak.prevMonth}
          style={({ pressed }) => [
            styles.navBtn,
            !canPrev && styles.navDisabled,
            pressed && canPrev && styles.pressed,
          ]}
        >
          <ChevronLeft size={20} color={palette.ink} />
        </Pressable>

        <Text style={[styles.monthTitle, { color: palette.ink }]}>
          {t.streak.monthTitle(monthNum, yearNum)}
        </Text>

        <Pressable
          disabled={!canNext}
          onPress={() => go(1)}
          accessibilityRole="button"
          accessibilityLabel={t.streak.nextMonth}
          style={({ pressed }) => [
            styles.navBtn,
            !canNext && styles.navDisabled,
            pressed && canNext && styles.pressed,
          ]}
        >
          <ChevronRight size={20} color={palette.ink} />
        </Pressable>
      </View>

      {/* Weekday headers */}
      <View style={styles.gridRow}>
        {t.streak.weekdays.map((w, idx) => (
          <View key={idx} style={styles.gridCellWrap}>
            <Text style={[styles.weekdayHeader, { color: palette.muted }]}>{w}</Text>
          </View>
        ))}
      </View>

      {/* Day cells */}
      <View style={styles.gridBody}>
        {rows.map((row, rowIdx) => (
          <View key={rowIdx} style={styles.gridRow}>
            {row.map((d, colIdx) => {
              if (!d) {
                return <View key={`blank-${rowIdx}-${colIdx}`} style={styles.gridCellWrap} />;
              }
              const selected = pickedDay?.date === d.date;

              const bgStyle =
                d.reads >= 3
                  ? { backgroundColor: palette.accent }
                  : d.reads === 2
                    ? { backgroundColor: withHexAlpha(palette.accent, 0.62) }
                    : d.reads === 1
                      ? { backgroundColor: withHexAlpha(palette.accent, 0.32) }
                      : null;

              const borderStyle = selected
                ? { borderWidth: 2, borderColor: palette.ink }
                : d.reads === 0 && d.mark === "today"
                  ? {
                      borderWidth: 1.5,
                      borderColor: palette.accent,
                      borderStyle: "dashed" as const,
                    }
                  : d.reads === 0 && (d.mark === "rest" || d.mark === "rekindled")
                    ? { borderWidth: 1.2, borderColor: withHexAlpha(palette.accent, 0.65) }
                    : null;

              const textColor =
                d.reads >= 3
                  ? onAccentText
                  : d.reads > 0 ||
                      d.mark === "today" ||
                      d.mark === "rest" ||
                      d.mark === "rekindled"
                    ? palette.ink
                    : d.mark === "future"
                      ? withHexAlpha(palette.muted, 0.48)
                      : palette.muted;

              return (
                <View key={d.date} style={styles.gridCellWrap}>
                  <Pressable
                    onPress={() => {
                      setPicked(d.date);
                      void Haptics.selectionAsync().catch(() => {});
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={formatDetail(d)}
                    accessibilityState={{ selected }}
                    style={({ pressed }) => [
                      styles.dayCell,
                      bgStyle,
                      borderStyle,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        {
                          color: textColor,
                          fontFamily:
                            d.reads >= 3
                              ? UI_FONT_FAMILIES.native.semibold
                              : UI_FONT_FAMILIES.native.regular,
                        },
                      ]}
                    >
                      {dayNumber(d)}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      {/* Selected day summary & intensity legend */}
      <View style={styles.monthFooter}>
        <Text numberOfLines={1} style={[styles.detailText, { color: palette.ink }]}>
          {pickedDay ? formatDetail(pickedDay) : ""}
        </Text>
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendBox,
                { backgroundColor: withHexAlpha(palette.accent, 0.32) },
              ]}
            />
            <Text style={[styles.legendText, { color: palette.muted }]}>1</Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendBox,
                { backgroundColor: withHexAlpha(palette.accent, 0.62) },
              ]}
            />
            <Text style={[styles.legendText, { color: palette.muted }]}>2</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, { backgroundColor: palette.accent }]} />
            <Text style={[styles.legendText, { color: palette.muted }]}>3+</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    marginTop: SPACING.md,
  },
  toggleWrap: {
    alignSelf: "flex-end",
    flexDirection: "row",
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  toggleBtn: {
    minHeight: 30,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleLabel: {
    fontSize: 12,
  },
  weekRow: {
    flexDirection: "row",
    marginTop: SPACING.sm,
    gap: SPACING.xxs,
  },
  weekCell: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  weekDayText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
  },
  weekDot: {
    width: 14,
    height: 14,
    borderRadius: RADII.pill,
  },
  monthWrap: {
    marginTop: SPACING.xs,
  },
  monthHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.xs,
  },
  navBtn: {
    width: SPACING.touchMin,
    height: SPACING.touchMin,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  navDisabled: {
    opacity: 0.3,
  },
  monthTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 14,
  },
  gridBody: {
    gap: 4,
  },
  gridRow: {
    flexDirection: "row",
    gap: 4,
  },
  gridCellWrap: {
    flex: 1,
    alignItems: "center",
  },
  weekdayHeader: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
    paddingBottom: 4,
  },
  dayCell: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: RADII.md,
    alignItems: "center",
    justifyContent: "center",
  },
  dayText: {
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  monthFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  detailText: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendBox: {
    width: 11,
    height: 11,
    borderRadius: 3,
  },
  legendText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
  },
  pressed: {
    opacity: 0.72,
  },
});
