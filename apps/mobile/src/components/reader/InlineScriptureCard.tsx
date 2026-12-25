import type { Verse } from "@moingaymotdoan/core/content";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, X } from "lucide-react-native";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useContentClient } from "../../providers/ContentProvider";
import { useLocale } from "../../providers/LocaleProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { VerseText } from "../ui/VerseText";
import { CopyVerseButton } from "./CopyVerseButton";
import {
  resolveCitationVerses,
  safeVerseLabel,
  type CitationTarget,
} from "./reader-helpers";

export type InlineScriptureCardProps = {
  target: CitationTarget;
  currentChapterVerses: readonly Verse[];
  onClose: () => void;
  onOpenChapter: (bookSlug: string, chapter: number) => void;
};

/**
 * Inline Scripture card rendered directly beneath a paragraph when tapping a citation pill.
 * Same-chapter refs resolve immediately from `currentChapterVerses`; cross-chapter / cross-book
 * refs query `contentClient.getChapter` cleanly and expose a link to open that chapter.
 */
export function InlineScriptureCard({
  target,
  currentChapterVerses,
  onClose,
  onOpenChapter,
}: InlineScriptureCardProps) {
  const { palette } = useTheme();
  const { locale, t } = useLocale();
  const contentClient = useContentClient();

  const crossChapterQuery = useQuery({
    queryKey: ["chapter", locale, target.bookSlug, target.chapter],
    queryFn: () =>
      contentClient.getChapter({
        slug: target.bookSlug,
        number: target.chapter,
        locale,
      }),
    enabled: !target.isSameChapter,
    staleTime: 10 * 60_000,
  });

  const verses = resolveCitationVerses({
    target,
    currentChapterVerses,
    fetchedChapter: crossChapterQuery.data ?? null,
  });

  const rangeLabel = safeVerseLabel(target.chapter, verses, target.range);
  const fullRefLabel = `${target.bookName} ${rangeLabel}`;
  const isLoadingWithoutFallback =
    !target.isSameChapter && crossChapterQuery.isPending && verses.length === 0;
  const canOpenTargetChapter =
    !target.isSameChapter &&
    (crossChapterQuery.data !== null || crossChapterQuery.isPending || crossChapterQuery.isError);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.card,
          borderColor: palette.rule,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <Text
          numberOfLines={2}
          style={[styles.heading, { color: palette.accent }]}
        >
          {t.chapter.inlineScriptureHeading(target.bookName, rangeLabel)}
        </Text>
        <View style={styles.actions}>
          {!target.isSameChapter && crossChapterQuery.isPending && verses.length > 0 ? (
            <ActivityIndicator size="small" color={palette.accent} />
          ) : null}
          {verses.length > 0 ? (
            <CopyVerseButton label={fullRefLabel} verses={verses} />
          ) : null}
          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.chapter.closePopover}
            style={({ pressed }) => [
              styles.closeBtn,
              { backgroundColor: palette.paper, borderColor: palette.rule },
              pressed && styles.pressed,
            ]}
          >
            <X size={15} color={palette.muted} />
          </Pressable>
        </View>
      </View>

      {isLoadingWithoutFallback ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={palette.accent} />
          <Text style={[styles.loadingText, { color: palette.muted }]}>{t.skeleton.loading}</Text>
        </View>
      ) : verses.length > 0 ? (
        <View style={styles.versesWrap}>
          {verses.map((v) => (
            <VerseText
              key={v.number}
              number={v.number}
              text={v.text}
              style={styles.verseRow}
            />
          ))}
        </View>
      ) : (
        <Text style={[styles.emptyText, { color: palette.muted }]}>{t.notFound.description}</Text>
      )}

      {canOpenTargetChapter ? (
        <View style={[styles.footerRow, { borderTopColor: palette.rule }]}>
          <Pressable
            onPress={() => onOpenChapter(target.bookSlug, target.chapter)}
            accessibilityRole="link"
            accessibilityLabel={t.moods.detail.readFullChapter(target.bookName, target.chapter)}
            style={({ pressed }) => [styles.openLink, pressed && styles.pressed]}
          >
            <Text style={[styles.openLinkText, { color: palette.accent }]}>
              {t.moods.detail.readFullChapter(target.bookName, target.chapter)}
            </Text>
            <ArrowRight size={15} color={palette.accent} />
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  heading: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
    lineHeight: 18,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
  },
  loadingText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
  },
  versesWrap: {
    marginTop: SPACING.xxs,
  },
  verseRow: {
    marginBottom: SPACING.xxs,
  },
  emptyText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
    paddingVertical: SPACING.xs,
  },
  footerRow: {
    marginTop: SPACING.sm,
    paddingTop: SPACING.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  openLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 34,
    paddingHorizontal: SPACING.xs,
  },
  openLinkText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.72,
  },
});
