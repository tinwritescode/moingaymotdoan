import { ChevronRight } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers";

export type NavRowProps = {
  title: string;
  description?: string;
  icon: ReactNode;
  rightText?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function NavRow({
  title,
  description,
  icon,
  rightText,
  onPress,
  style,
}: NavRowProps) {
  const { palette } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.row,
        {
          backgroundColor: palette.card,
          borderColor: pressed ? palette.accent : palette.rule,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: palette.side }]}>{icon}</View>
      <View style={styles.textWrap}>
        <Text numberOfLines={1} style={[styles.title, { color: palette.ink }]}>
          {title}
        </Text>
        {description ? (
          <Text numberOfLines={2} style={[styles.description, { color: palette.muted }]}>
            {description}
          </Text>
        ) : null}
      </View>
      {rightText ? (
        <Text style={[styles.rightText, { color: palette.muted }]}>{rightText}</Text>
      ) : null}
      <ChevronRight size={17} color={palette.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minHeight: 60,
    borderRadius: RADII.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 15,
  },
  description: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  rightText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.86,
  },
});
