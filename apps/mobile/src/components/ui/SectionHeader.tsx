import type { ReactNode } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";

export type SectionHeaderProps = {
  title: string;
  kicker?: string;
  subtitle?: string;
  right?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function SectionHeader({ title, kicker, subtitle, right, style }: SectionHeaderProps) {
  const { palette } = useTheme();
  return (
    <View style={[styles.container, style]}>
      <View style={styles.textColumn}>
        {kicker ? (
          <Text style={[styles.kicker, { color: palette.accent }]}>{kicker.toUpperCase()}</Text>
        ) : null}
        <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: palette.muted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {right ? <View style={styles.rightSlot}>{right}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  textColumn: {
    flex: 1,
    gap: 2,
  },
  kicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 11,
    letterSpacing: 1.1,
  },
  title: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 20,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  rightSlot: {
    flexShrink: 0,
  },
});
