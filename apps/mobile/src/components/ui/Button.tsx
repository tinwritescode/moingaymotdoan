import * as Haptics from "expo-haptics";
import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = {
  label: string;
  onPress?: (event: GestureResponderEvent) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  haptic?: boolean;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  testID?: string;
};

export function Button({
  label,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  fullWidth = false,
  haptic = false,
  icon,
  trailingIcon,
  accessibilityLabel,
  style,
  labelStyle,
  testID,
}: ButtonProps) {
  const { palette, isDark } = useTheme();
  const isDisabled = disabled || loading;

  const colorsByVariant: Record<
    ButtonVariant,
    { bg: string; text: string; border: string; borderWidth: number }
  > = {
    primary: {
      bg: palette.accent,
      text: isDark ? palette.paper : palette.card,
      border: palette.accent,
      borderWidth: 0,
    },
    secondary: {
      bg: palette.side,
      text: palette.accent,
      border: palette.side,
      borderWidth: 0,
    },
    outline: {
      bg: palette.card,
      text: palette.ink,
      border: palette.rule,
      borderWidth: 1,
    },
    ghost: {
      bg: "transparent",
      text: palette.muted,
      border: "transparent",
      borderWidth: 0,
    },
    danger: {
      bg: palette.card,
      text: palette.thap,
      border: palette.thap,
      borderWidth: 1,
    },
  };

  const c = colorsByVariant[variant];

  const handlePress = (event: GestureResponderEvent) => {
    if (isDisabled) return;
    if (haptic) {
      void Haptics.selectionAsync().catch(() => {});
    }
    onPress?.(event);
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        SIZE_STYLES[size],
        {
          backgroundColor: c.bg,
          borderColor: c.border,
          borderWidth: c.borderWidth,
        },
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={c.text} />
      ) : (
        <View style={styles.content}>
          {icon ? <View style={styles.iconSlot}>{icon}</View> : null}
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              LABEL_SIZE_STYLES[size],
              { color: c.text },
              labelStyle,
            ]}
          >
            {label}
          </Text>
          {trailingIcon ? <View style={styles.iconSlot}>{trailingIcon}</View> : null}
        </View>
      )}
    </Pressable>
  );
}

const SIZE_STYLES: Record<ButtonSize, ViewStyle> = {
  sm: {
    minHeight: SPACING.touchMin,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
  },
  md: {
    minHeight: SPACING.touchMin,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
  },
  lg: {
    minHeight: 50,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.pill,
  },
};

const LABEL_SIZE_STYLES: Record<ButtonSize, TextStyle> = {
  sm: { fontSize: 13 },
  md: { fontSize: 14 },
  lg: { fontSize: 15 },
};

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  fullWidth: {
    width: "100%",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xs,
  },
  iconSlot: {
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  disabled: {
    opacity: 0.5,
  },
});
