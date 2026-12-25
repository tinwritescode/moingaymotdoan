import type { DayMark } from "@moingaymotdoan/core/streak";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { useStreak } from "../../providers/StreakProvider";
import { useTheme } from "../../providers/ThemeProvider";

export type WeeklyDotsProps = {
  days?: readonly { date: string; mark: DayMark }[];
  dotSize?: number;
  style?: StyleProp<ViewStyle>;
};

/** 7 dots Monday–Sunday: solid accent when read, soft accent for Sabbath rest/rekindled, muted rule otherwise. */
export function WeeklyDots({ days, dotSize = 7, style }: WeeklyDotsProps) {
  const { palette } = useTheme();
  const streak = useStreak();
  const list = days ?? streak.week;

  return (
    <View accessible={false} style={[styles.row, style]}>
      {list.map((d) => {
        const isSolid = d.mark === "read";
        const isSoft = d.mark === "rest" || d.mark === "rekindled";
        return (
          <View
            key={d.date}
            style={{
              width: dotSize,
              height: dotSize,
              borderRadius: RADII.pill,
              backgroundColor: isSolid || isSoft ? palette.accent : palette.rule,
              opacity: isSoft ? 0.45 : 1,
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xxs,
  },
});
