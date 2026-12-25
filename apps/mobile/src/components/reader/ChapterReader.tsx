import {
  findSection,
  type ChapterView,
  type Inline,
  type Opinion,
  type Ref,
  type SectionKey,
  type Verse,
} from "@moingaymotdoan/core/content";
import { estimateMinutes } from "@moingaymotdoan/core/reader";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { AlertCircle, ArrowLeft, ArrowRight, X } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale } from "../../providers/LocaleProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { InlineText } from "../ui/InlineText";
import { VerseText } from "../ui/VerseText";
import { ChapterFoldCard } from "./ChapterFoldCard";
import { CopyVerseButton } from "./CopyVerseButton";
import { InlineScriptureCard } from "./InlineScriptureCard";
import {
  formatVersesForCopy,
  resolveCitationTarget,
  safeVerseLabel,
  splitDropCap,
  toggleCitation,
  type CitationTarget,
} from "./reader-helpers";

export type ChapterReaderProps = {
  view: ChapterView;
  onNavigateChapter: (bookSlug: string, chapter: number) => void;
  onOpenCrossRefChapter: (bookSlug: string, chapter: number) => void;
};

type ParagraphWithCitationsProps = {
  nodes: readonly Inline[];
  view: ChapterView;
  chapterKey: string;
  dropCap?: boolean;
  compact?: boolean;
  onOpenCrossRefChapter: (bookSlug: string, chapter: number) => void;
};

/**
 * Renders one paragraph with interactive inline citations and low-confidence (`thap`) callouts.
 * Reused across Story, Key Takeaways, Deeper Meaning, Notes & Nuances, and Commentator Opinions.
 */
function ParagraphWithCitations({
  nodes,
  view,
  chapterKey,
  dropCap = false,
  compact = false,
  onOpenCrossRefChapter,
}: ParagraphWithCitationsProps) {
  const { palette, font, scaleSpec } = useTheme();
  const { locale, t } = useLocale();
  const [activeCitation, setActiveCitation] = useState<CitationTarget | null>(null);
  const [activeThapReason, setActiveThapReason] = useState<string | null>(null);

  useEffect(() => {
    setActiveCitation(null);
    setActiveThapReason(null);
  }, [chapterKey]);

  const handlePressRef = (ref: Ref) => {
    const target = resolveCitationTarget({ ref, currentView: view, locale });
    if (!target) return;
    void Haptics.selectionAsync().catch(() => {});
    setActiveCitation((prev) => toggleCitation(prev, target));
  };

  const handlePressThap = (reason: string) => {
    void Haptics.selectionAsync().catch(() => {});
    setActiveThapReason((prev) => (prev === reason ? null : reason));
  };

  const dropCapSplit = useMemo(() => (dropCap ? splitDropCap(nodes) : null), [dropCap, nodes]);

  return (
    <View>
      {dropCapSplit ? (
        <Text
          style={{
            fontFamily: font.nativeFamily.regular,
            fontSize: scaleSpec.fontSize,
            lineHeight: scaleSpec.lineHeight,
            color: palette.ink,
          }}
        >
          <Text
            style={{
              fontFamily: font.nativeFamily.semibold,
              fontSize: Math.round(scaleSpec.fontSize * 1.55),
              color: palette.accent,
            }}
          >
            {dropCapSplit.lead}
          </Text>
          <InlineText
            nodes={dropCapSplit.rest}
            onPressRef={handlePressRef}
            onPressThap={handlePressThap}
            compact={compact}
          />
        </Text>
      ) : (
        <InlineText
          nodes={nodes}
          onPressRef={handlePressRef}
          onPressThap={handlePressThap}
          compact={compact}
        />
      )}

      {activeThapReason ? (
        <View
          style={[
            styles.thapCallout,
            {
              backgroundColor: palette.mark,
              borderLeftColor: palette.thap,
              borderColor: palette.rule,
            },
          ]}
        >
          <AlertCircle size={15} color={palette.thap} style={styles.thapIcon} />
          <Text style={[styles.thapText, { color: palette.ink }]}>
            <Text style={[styles.thapPrefix, { color: palette.thap }]}>
              {`${t.chapter.lowConfidencePrefix} `}
            </Text>
            {activeThapReason}
          </Text>
          <Pressable
            onPress={() => setActiveThapReason(null)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.chapter.closePopover}
          >
            <X size={15} color={palette.muted} />
          </Pressable>
        </View>
      ) : null}

      {activeCitation ? (
        <InlineScriptureCard
          target={activeCitation}
          currentChapterVerses={view.verses}
          onClose={() => setActiveCitation(null)}
          onOpenChapter={onOpenCrossRefChapter}
        />
      ) : null}
    </View>
  );
}

function OpinionCard({
  opinion,
  view,
  chapterKey,
  onOpenCrossRefChapter,
}: {
  opinion: Opinion;
  view: ChapterView;
  chapterKey: string;
  onOpenCrossRefChapter: (bookSlug: string, chapter: number) => void;
}) {
  const { palette } = useTheme();
  const { t } = useLocale();
  const levelColor = palette[opinion.level];

  return (
    <View
      style={[
        styles.opinionCard,
        {
          backgroundColor: palette.paper,
          borderColor: palette.rule,
        },
      ]}
    >
      <ParagraphWithCitations
        nodes={opinion.body}
        view={view}
        chapterKey={chapterKey}
        compact
        onOpenCrossRefChapter={onOpenCrossRefChapter}
      />
      <View style={styles.opinionMeta}>
        <View
          style={[
            styles.confidencePill,
            { backgroundColor: `${levelColor}1F` },
          ]}
        >
          <Text style={[styles.confidenceText, { color: levelColor }]}>
            {`${t.chapter.confidencePrefix} ${t.chapter.confidence[opinion.level]}`}
          </Text>
        </View>
        <Text style={[styles.opinionReason, { color: palette.muted }]}>
          {opinion.reason}
        </Text>
      </View>
    </View>
  );
}

function FullChapterTextBody({ view }: { view: ChapterView }) {
  const { t } = useLocale();
  const { palette } = useTheme();
  const [copiedVerseNum, setCopiedVerseNum] = useState<number | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const chapterRangeLabel = `${view.book.name} ${safeVerseLabel(view.number, view.verses)}`;

  const handleLongPressVerse = async (verse: Verse) => {
    const label = `${view.book.name} ${view.number}:${verse.number}`;
    const formatted = formatVersesForCopy({
      label,
      verses: [verse],
      formatPassage: t.copyVerse.formatPassage,
    });
    try {
      await Clipboard.setStringAsync(formatted);
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      setCopiedVerseNum(verse.number);
      if (copyTimerRef.current !== null) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedVerseNum((curr) => (curr === verse.number ? null : curr));
      }, 1500);
    } catch {
      // Clipboard failure is non-fatal.
    }
  };

  return (
    <View style={styles.fullTextWrap}>
      <View style={[styles.fullTextToolbar, { borderBottomColor: palette.rule }]}>
        <Text style={[styles.fullTextSub, { color: palette.muted }]}>
          {t.bibleVersionShort}
        </Text>
        <CopyVerseButton label={chapterRangeLabel} verses={view.verses} />
      </View>
      <View style={styles.versesList}>
        {view.verses.map((v) => (
          <VerseText
            key={v.number}
            number={v.number}
            text={v.text}
            highlighted={copiedVerseNum === v.number}
            onLongPress={() => void handleLongPressVerse(v)}
          />
        ))}
      </View>
    </View>
  );
}

/**
 * Quiet chapter reading canvas: single-column editorial layout matching Web's `ChapterReader`.
 */
export function ChapterReader({
  view,
  onNavigateChapter,
  onOpenCrossRefChapter,
}: ChapterReaderProps) {
  const { palette, font, scaleSpec } = useTheme();
  const { t } = useLocale();

  const chapterKey = `${view.book.code}:${view.number}`;
  const sectionOf = (key: SectionKey) => findSection(view.sections, key);
  const storySection = sectionOf("story");
  const takeawaysSection = sectionOf("takeaways");
  const meaningSection = sectionOf("meaning");
  const notesSection = sectionOf("notes");
  const reflectionSection = sectionOf("reflection");

  const minutes = useMemo(() => estimateMinutes(storySection), [storySection]);
  const titleFontSize = Math.round(28 * scaleSpec.headingScale);
  const titleLineHeight = Math.round(titleFontSize * 1.28);

  return (
    <View style={styles.canvas}>
      {/* Chapter header */}
      <Text style={[styles.kicker, { color: palette.accent }]}>
        {t.chapter.kicker(view.book.name, view.number)}
      </Text>
      <Text
        style={[
          styles.title,
          {
            color: palette.ink,
            fontFamily: font.nativeFamily.semibold,
            fontSize: titleFontSize,
            lineHeight: titleLineHeight,
          },
        ]}
      >
        {view.title}
      </Text>
      <Text style={[styles.lead, { color: palette.muted }]}>
        {t.chapter.lead(view.verses.length, minutes)}
      </Text>

      {/* Story section */}
      <View
        accessibilityLabel={t.chapter.storyAriaLabel}
        style={styles.storySection}
      >
        {(storySection?.paragraphs ?? []).map((paragraph, index) => (
          <ParagraphWithCitations
            key={`${chapterKey}-story-${index}`}
            nodes={paragraph}
            view={view}
            chapterKey={chapterKey}
            dropCap={index === 0}
            onOpenCrossRefChapter={onOpenCrossRefChapter}
          />
        ))}
      </View>

      {/* Key Takeaways callout */}
      {takeawaysSection && takeawaysSection.paragraphs.length > 0 ? (
        <View
          style={[
            styles.takeawaysCard,
            {
              backgroundColor: palette.card,
              borderColor: palette.rule,
              borderLeftColor: palette.accent,
            },
          ]}
        >
          <Text style={[styles.takeawaysTitle, { color: palette.accent }]}>
            {t.chapter.keyTakeaways}
          </Text>
          <View style={styles.proseGap}>
            {takeawaysSection.paragraphs.map((paragraph, index) => (
              <ParagraphWithCitations
                key={`${chapterKey}-takeaways-${index}`}
                nodes={paragraph}
                view={view}
                chapterKey={chapterKey}
                compact
                onOpenCrossRefChapter={onOpenCrossRefChapter}
              />
            ))}
          </View>
        </View>
      ) : null}

      {/* Collapsible Accordion Cards */}
      <View style={styles.foldsGroup}>
        {meaningSection && meaningSection.paragraphs.length > 0 ? (
          <ChapterFoldCard
            key={`${chapterKey}-meaning`}
            title={meaningSection.heading ?? t.chapter.deeperMeaning}
          >
            <View style={styles.proseGap}>
              {meaningSection.paragraphs.map((paragraph, index) => (
                <ParagraphWithCitations
                  key={`${chapterKey}-meaning-${index}`}
                  nodes={paragraph}
                  view={view}
                  chapterKey={chapterKey}
                  compact
                  onOpenCrossRefChapter={onOpenCrossRefChapter}
                />
              ))}
            </View>
          </ChapterFoldCard>
        ) : null}

        {notesSection && notesSection.paragraphs.length > 0 ? (
          <ChapterFoldCard
            key={`${chapterKey}-notes`}
            title={notesSection.heading ?? t.chapter.notesAndNuances}
          >
            <View style={styles.proseGap}>
              {notesSection.paragraphs.map((paragraph, index) => (
                <ParagraphWithCitations
                  key={`${chapterKey}-notes-${index}`}
                  nodes={paragraph}
                  view={view}
                  chapterKey={chapterKey}
                  compact
                  onOpenCrossRefChapter={onOpenCrossRefChapter}
                />
              ))}
            </View>
          </ChapterFoldCard>
        ) : null}

        {view.opinions.length > 0 ? (
          <ChapterFoldCard
            key={`${chapterKey}-opinions`}
            title={t.chapter.commentatorsHeading(view.opinions.length)}
          >
            <View style={styles.opinionsList}>
              {view.opinions.map((opinion, index) => (
                <OpinionCard
                  key={`${chapterKey}-opinion-${index}`}
                  opinion={opinion}
                  view={view}
                  chapterKey={chapterKey}
                  onOpenCrossRefChapter={onOpenCrossRefChapter}
                />
              ))}
            </View>
          </ChapterFoldCard>
        ) : null}

        {reflectionSection && reflectionSection.paragraphs.length > 0 ? (
          <ChapterFoldCard
            key={`${chapterKey}-reflection`}
            title={reflectionSection.heading}
          >
            <View style={styles.proseGap}>
              {reflectionSection.paragraphs.map((paragraph, index) => (
                <ParagraphWithCitations
                  key={`${chapterKey}-reflection-${index}`}
                  nodes={paragraph}
                  view={view}
                  chapterKey={chapterKey}
                  compact
                  onOpenCrossRefChapter={onOpenCrossRefChapter}
                />
              ))}
            </View>
          </ChapterFoldCard>
        ) : null}

        {view.verses.length > 0 ? (
          <ChapterFoldCard
            key={`${chapterKey}-verses`}
            title={t.chapter.fullTextHeading(view.verses.length)}
          >
            <FullChapterTextBody view={view} />
          </ChapterFoldCard>
        ) : null}
      </View>

      {/* Bottom Prev / Next Chapter navigation */}
      <View
        accessibilityLabel={t.chapter.bottomNavLabel}
        style={[styles.bottomNav, { borderTopColor: palette.rule }]}
      >
        {view.prev ? (
          <Pressable
            onPress={() => {
              if (!view.prev) return;
              void Haptics.selectionAsync().catch(() => {});
              onNavigateChapter(view.prev.book.slug, view.prev.number);
            }}
            accessibilityRole="button"
            accessibilityLabel={t.chapter.prevChapterAria(view.prev.book.name, view.prev.number)}
            style={({ pressed }) => [
              styles.bottomNavBtn,
              { backgroundColor: palette.card, borderColor: palette.rule, borderWidth: 1 },
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={15} color={palette.muted} />
            <Text numberOfLines={1} style={[styles.bottomNavPrevText, { color: palette.muted }]}>
              {`${view.prev.book.name} ${view.prev.number}`}
            </Text>
          </Pressable>
        ) : (
          <View />
        )}

        {view.next ? (
          <Pressable
            onPress={() => {
              if (!view.next) return;
              void Haptics.selectionAsync().catch(() => {});
              onNavigateChapter(view.next.book.slug, view.next.number);
            }}
            accessibilityRole="button"
            accessibilityLabel={t.chapter.nextChapterAria(view.next.book.name, view.next.number)}
            style={({ pressed }) => [
              styles.bottomNavBtn,
              { backgroundColor: palette.side },
              pressed && styles.pressed,
            ]}
          >
            <Text numberOfLines={1} style={[styles.bottomNavNextText, { color: palette.accent }]}>
              {`${view.next.book.name} ${view.next.number}`}
            </Text>
            <ArrowRight size={15} color={palette.accent} />
          </Pressable>
        ) : null}
      </View>

      {/* AI editorial notice */}
      <Text style={[styles.aiNotice, { color: palette.muted }]}>{t.aiNotice}</Text>

      {/* Generous clearance so the floating progress pill never covers trailing text */}
      <View style={styles.floatingBarSpacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    paddingTop: SPACING.md,
  },
  kicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  title: {
    marginTop: SPACING.xs,
  },
  lead: {
    marginTop: SPACING.xs,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  storySection: {
    marginTop: SPACING.xl,
    gap: SPACING.lg,
  },
  takeawaysCard: {
    marginTop: SPACING.xl,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderLeftWidth: 3.5,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  takeawaysTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 14,
    marginBottom: SPACING.xs,
  },
  proseGap: {
    gap: SPACING.sm,
  },
  foldsGroup: {
    marginTop: SPACING.xl,
    gap: SPACING.xs,
  },
  opinionsList: {
    gap: SPACING.sm,
  },
  opinionCard: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  opinionMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.xs,
  },
  confidencePill: {
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
  },
  confidenceText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  opinionReason: {
    flexShrink: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  thapCallout: {
    marginTop: SPACING.xs,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.xs,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderLeftWidth: 3,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  thapIcon: {
    marginTop: 2,
  },
  thapText: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  thapPrefix: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
  },
  fullTextWrap: {
    gap: SPACING.sm,
  },
  fullTextToolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: SPACING.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  fullTextSub: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  versesList: {
    gap: 2,
  },
  bottomNav: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  bottomNavBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: SPACING.touchMin,
    maxWidth: "48%",
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
  },
  bottomNavPrevText: {
    flexShrink: 1,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  bottomNavNextText: {
    flexShrink: 1,
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 13,
  },
  aiNotice: {
    marginTop: SPACING.lg,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 19,
  },
  floatingBarSpacer: {
    height: 112,
  },
  pressed: {
    opacity: 0.78,
  },
});
