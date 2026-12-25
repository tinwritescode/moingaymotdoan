import { Pressable, StyleSheet, Text, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";

export type VerseTextProps = {
  number: number;
  text: string;
  highlighted?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function VerseText({
  number,
  text,
  highlighted = false,
  onPress,
  onLongPress,
  style,
  textStyle,
}: VerseTextProps) {
  const { palette, font, scaleSpec } = useTheme();

  const content = (
    <Text
      style={[
        {
          fontFamily: font.nativeFamily.regular,
          fontSize: scaleSpec.fontSize,
          lineHeight: scaleSpec.lineHeight,
          color: palette.ink,
        },
        textStyle,
      ]}
    >
      <Text
        style={[
          styles.verseNumber,
          {
            color: palette.accent,
            fontSize: Math.max(11, Math.round(scaleSpec.fontSize * 0.68)),
          },
        ]}
      >
        {number}
        {"\u2009"}
      </Text>
      {text}
    </Text>
  );

  const highlightStyle: ViewStyle | false = highlighted && {
    backgroundColor: palette.mark,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xxs,
  };

  if (onPress || onLongPress) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [styles.row, highlightStyle, pressed && styles.pressed, style]}
      >
        {content}
      </Pressable>
    );
  }

  return <Pressable disabled style={[styles.row, highlightStyle, style]}>{content}</Pressable>;
}

const styles = StyleSheet.create({
  row: {
    marginBottom: SPACING.xs,
  },
  verseNumber: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
  },
  pressed: {
    opacity: 0.82,
  },
});
