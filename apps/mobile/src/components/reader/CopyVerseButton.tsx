import type { Verse } from "@moingaymotdoan/core/content";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Check, Copy } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale } from "../../providers/LocaleProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { formatVersesForCopy } from "./reader-helpers";

export type CopyVerseButtonProps = {
  label: string;
  verses: readonly Verse[];
  style?: StyleProp<ViewStyle>;
};

export function CopyVerseButton({ label, verses, style }: CopyVerseButtonProps) {
  const { palette, isDark } = useTheme();
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (verses.length === 0) return;
    const formatted = formatVersesForCopy({
      label,
      verses,
      formatPassage: t.copyVerse.formatPassage,
    });
    try {
      await Clipboard.setStringAsync(formatted);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setCopied(true);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access failure is non-fatal.
    }
  };

  const activeText = isDark ? palette.paper : palette.card;

  return (
    <Pressable
      onPress={() => void handleCopy()}
      accessibilityRole="button"
      accessibilityLabel={t.copyVerse.ariaLabel(label)}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: copied ? palette.accent : palette.side,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      {copied ? (
        <Check size={13} color={activeText} />
      ) : (
        <Copy size={13} color={palette.accent} />
      )}
      <Text
        style={[
          styles.label,
          { color: copied ? activeText : palette.accent },
        ]}
      >
        {copied ? t.copyVerse.copied : t.copyVerse.copy}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 34,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  label: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
});
