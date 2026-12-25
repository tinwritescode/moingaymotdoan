import type { ReactNode } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";
import { Button } from "./Button";

export type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
  style,
}: EmptyStateProps) {
  const { palette } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.card, borderColor: palette.rule },
        style,
      ]}
    >
      {icon ? (
        <View style={[styles.iconWrap, { backgroundColor: palette.side }]}>{icon}</View>
      ) : null}
      <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
      {description ? (
        <Text style={[styles.description, { color: palette.muted }]}>{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" style={styles.btn} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: SPACING.xl,
    borderRadius: RADII.lg,
    borderWidth: 1,
    gap: SPACING.xs,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.xxs,
  },
  title: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 16,
    textAlign: "center",
  },
  description: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    maxWidth: 300,
  },
  btn: {
    marginTop: SPACING.sm,
  },
});
