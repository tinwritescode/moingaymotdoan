import type { Verse } from "@moingaymotdoan/core/content";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Check, Copy } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { formatPassageForClipboard } from "./mood-helpers";

export type CopyVerseButtonProps = {
  label: string;
  verses: readonly Verse[];
};

/** One-tap native button to copy formatted Scripture verses with citation and haptic feedback. */
export function CopyVerseButton({ label, verses }: CopyVerseButtonProps) {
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
    const formatted = formatPassageForClipboard(label, verses, t.copyVerse.formatPassage);
    try {
      await Clipboard.setStringAsync(formatted);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setCopied(true);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures on restricted environments.
    }
  };

  const fgColor = copied ? (isDark ? palette.paper : palette.card) : palette.accent;
  const bgColor = copied ? palette.accent : palette.side;

  return (
    <Pressable
      onPress={() => void handleCopy()}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={t.copyVerse.ariaLabel(label)}
      accessibilityState={{ selected: copied }}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: bgColor },
        pressed && styles.pressed,
      ]}
    >
      {copied ? <Check size={13} color={fgColor} /> : <Copy size={13} color={fgColor} />}
      <Text style={[styles.label, { color: fgColor }]}>
        {copied ? t.copyVerse.copied : t.copyVerse.copy}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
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
