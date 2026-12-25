import type { MoodPassageView } from "@moingaymotdoan/core/moods";
import { ArrowRight } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { Card, VerseText } from "../ui";
import { CopyVerseButton } from "./CopyVerseButton";

export type MoodPassageCardProps = {
  passage: MoodPassageView;
  index: number;
  total: number;
  onOpenChapter: (bookSlug: string, chapter: number) => void;
};

/** Numbered Scripture passage card with copy action, reading-font verses, note, and chapter link. */
export function MoodPassageCard({
  passage,
  index,
  total,
  onOpenChapter,
}: MoodPassageCardProps) {
  const { palette } = useTheme();
  const { t } = useLocale();

  return (
    <Card padding="lg" style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.refMeta}>
          <Text style={[styles.refLabel, { color: palette.accent }]}>{passage.ref.label}</Text>
          <Text style={[styles.counter, { color: palette.muted }]}>
            {index + 1}/{total}
          </Text>
        </View>
        <CopyVerseButton label={passage.ref.label} verses={passage.ref.verses} />
      </View>

      <View style={styles.versesWrap}>
        {passage.ref.verses.map((verse) => (
          <VerseText key={verse.number} number={verse.number} text={verse.text} />
        ))}
      </View>

      <Text style={[styles.note, { color: palette.muted }]}>{passage.note}</Text>

      <View style={[styles.footer, { borderTopColor: palette.rule }]}>
        {passage.hasChapter ? (
          <Pressable
            onPress={() => onOpenChapter(passage.ref.book.slug, passage.ref.chapter)}
            accessibilityRole="button"
            accessibilityLabel={t.moods.detail.readFullChapter(
              passage.ref.book.name,
              passage.ref.chapter,
            )}
            style={({ pressed }) => [styles.chapterLink, pressed && styles.pressed]}
          >
            <View style={styles.chapterLinkTextWrap}>
              <Text style={[styles.chapterLinkPrimary, { color: palette.accent }]}>
                {t.moods.detail.readFullChapter(passage.ref.book.name, passage.ref.chapter)}
                {passage.chapterTitle ? (
                  <Text style={[styles.chapterTitle, { color: palette.muted }]}>
                    {` — ${passage.chapterTitle}`}
                  </Text>
                ) : null}
              </Text>
            </View>
            <ArrowRight size={15} color={palette.accent} />
          </Pressable>
        ) : (
          <Text style={[styles.fallbackMeta, { color: palette.muted }]}>
            {t.moods.detail.belongsToChapter(passage.ref.book.name, passage.ref.chapter)}
          </Text>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.sm,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
  },
  refMeta: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: SPACING.xs,
    flex: 1,
    flexWrap: "wrap",
  },
  refLabel: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 14,
  },
  counter: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  versesWrap: {
    marginTop: SPACING.sm,
  },
  note: {
    marginTop: SPACING.xs,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13.5,
    lineHeight: 21,
  },
  footer: {
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
  },
  chapterLink: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
    minHeight: 36,
  },
  chapterLinkTextWrap: {
    flex: 1,
  },
  chapterLinkPrimary: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
    lineHeight: 19,
  },
  chapterTitle: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
  },
  fallbackMeta: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  pressed: {
    opacity: 0.75,
  },
});
