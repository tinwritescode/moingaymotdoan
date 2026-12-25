import { useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { resolveScriptureChapterParams } from "./worship-helpers";

export type ScriptureChipProps = {
  citation: string;
  /** Invoked right before pushing to `/chapter/[book]/[chapter]` (e.g. to dismiss a modal). */
  onBeforeNavigate?: () => void;
};

export function ScriptureChip({ citation, onBeforeNavigate }: ScriptureChipProps) {
  const router = useRouter();
  const { palette } = useTheme();
  const { locale } = useLocale();

  const target = useMemo(
    () => resolveScriptureChapterParams(citation, locale),
    [citation, locale],
  );

  if (!target) {
    return (
      <View style={[styles.chip, { backgroundColor: palette.paper, borderColor: palette.rule }]}>
        <Text style={[styles.label, { color: palette.muted }]}>{citation}</Text>
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => {
        onBeforeNavigate?.();
        router.push({
          pathname: "/chapter/[book]/[chapter]",
          params: { book: target.book, chapter: target.chapter },
        });
      }}
      accessibilityRole="link"
      accessibilityLabel={citation}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: palette.paper, borderColor: palette.rule },
        pressed && { backgroundColor: palette.side, borderColor: palette.accent },
      ]}
    >
      <Text style={[styles.label, { color: palette.accent }]}>{citation}</Text>
      <ArrowRight size={12} color={palette.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xxs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  label: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
});
