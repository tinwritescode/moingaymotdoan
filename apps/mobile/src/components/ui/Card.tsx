import type { ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { useTheme } from "../../providers/ThemeProvider";

export type CardPadding = "none" | "sm" | "md" | "lg";

export type CardProps = {
  children: ReactNode;
  padding?: CardPadding;
  tinted?: boolean;
  onPress?: PressableProps["onPress"];
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const PADDING_MAP: Record<CardPadding, number> = {
  none: 0,
  sm: SPACING.sm,
  md: SPACING.md,
  lg: SPACING.lg,
};

export function Card({
  children,
  padding = "md",
  tinted = false,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  style,
  testID,
}: CardProps) {
  const { palette } = useTheme();
  const surfaceStyle: ViewStyle = {
    backgroundColor: tinted ? palette.side : palette.card,
    borderColor: palette.rule,
    padding: PADDING_MAP[padding],
  };

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        testID={testID}
        style={({ pressed }) => [
          styles.base,
          surfaceStyle,
          pressed && styles.pressed,
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View testID={testID} style={[styles.base, surfaceStyle, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADII.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.99 }],
  },
});
