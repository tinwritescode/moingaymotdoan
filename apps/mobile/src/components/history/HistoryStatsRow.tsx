import { StyleSheet, Text, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { Card, WeeklyDots } from "../ui";

export type HistoryStatsRowProps = {
  chaptersRead: number;
  streakDays: number;
  chaptersCompleted: number;
};

/** 3 quiet progress summary cards matching Web HistoryPageView: chapters read, streak + dots, completed. */
export function HistoryStatsRow({
  chaptersRead,
  streakDays,
  chaptersCompleted,
}: HistoryStatsRowProps) {
  const { palette } = useTheme();
  const { t } = useLocale();

  return (
    <View accessibilityLabel={t.history.statsAriaLabel} style={styles.grid}>
      <Card padding="sm" style={styles.cell}>
        <Text style={[styles.value, { color: palette.ink }]}>{chaptersRead}</Text>
        <Text style={[styles.label, { color: palette.muted }]}>{t.history.ofTotalChapters}</Text>
      </Card>

      <Card padding="sm" style={styles.cell}>
        <Text style={[styles.value, { color: palette.ink }]}>{streakDays}</Text>
        <Text style={[styles.label, { color: palette.muted }]}>{t.history.dayStreak}</Text>
        <WeeklyDots dotSize={6} style={styles.dots} />
      </Card>

      <Card padding="sm" style={styles.cell}>
        <Text style={[styles.value, { color: palette.accent }]}>{chaptersCompleted}</Text>
        <Text style={[styles.label, { color: palette.muted }]}>{t.history.completedCount}</Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    marginTop: SPACING.sm,
    flexDirection: "row",
    gap: SPACING.xs,
  },
  cell: {
    flex: 1,
    minWidth: 0,
  },
  value: {
    fontFamily: UI_FONT_FAMILIES.native.light,
    fontSize: 24,
    lineHeight: 28,
  },
  label: {
    marginTop: 4,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11.5,
    lineHeight: 15,
  },
  dots: {
    marginTop: 6,
  },
});
