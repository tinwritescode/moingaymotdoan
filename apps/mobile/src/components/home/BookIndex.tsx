import { groupBooks, testamentOf, type TocBook } from "@moingaymotdoan/core/content";
import { chapterItemKey, formatShortDate } from "@moingaymotdoan/core/history";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useHistory, useLocale, useTheme } from "../../providers";
import { BottomSheetModal } from "../ui/BottomSheetModal";
import { chunkRows, computeBookPercent } from "./home-helpers";

type TestamentFilter = "tat-ca" | "cu-uoc" | "tan-uoc";
type ChapterViewMode = "dots" | "list";

export type BookIndexProps = {
  toc: readonly TocBook[];
};

/**
 * 66-book Bible index grouped by canon division with testament filter,
 * 2-column progress tiles, and a BottomSheetModal chapter picker supporting Dots & Titles modes.
 */
export function BookIndex({ toc }: BookIndexProps) {
  const { palette, isDark, font } = useTheme();
  const { t } = useLocale();
  const { hydrated, bookSummary } = useHistory();

  const [testament, setTestament] = useState<TestamentFilter>("tat-ca");
  const [mode, setMode] = useState<ChapterViewMode>("dots");
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const groups = useMemo(() => groupBooks(toc), [toc]);

  const oldCount = useMemo(
    () => toc.filter((b) => testamentOf(b.book) === "cu-uoc").length,
    [toc],
  );
  const newCount = useMemo(
    () => toc.filter((b) => testamentOf(b.book) === "tan-uoc").length,
    [toc],
  );

  const visibleGroups = useMemo(() => {
    if (testament === "tat-ca") return groups;
    return groups.filter((g) => {
      const first = g.entries[0];
      return first ? testamentOf(first.book) === testament : false;
    });
  }, [groups, testament]);

  const selectedBook = useMemo(
    () => (selectedSlug ? toc.find((b) => b.book.slug === selectedSlug) ?? null : null),
    [toc, selectedSlug],
  );

  const onAccentText = isDark ? palette.paper : palette.card;

  const filters: readonly { id: TestamentFilter; label: string }[] = [
    { id: "tat-ca", label: t.home.filterAll },
    { id: "cu-uoc", label: t.home.filterOld(oldCount) },
    { id: "tan-uoc", label: t.home.filterNew(newCount) },
  ];

  return (
    <View style={styles.root}>
      {/* Section heading + testament segmented filter */}
      <View style={styles.headerWrap}>
        <Text style={[styles.heading, { color: palette.ink }]}>{t.home.booksHeading}</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t.home.chooseTestamentLabel}
          style={[
            styles.segmentWrap,
            { backgroundColor: palette.card, borderColor: palette.rule },
          ]}
        >
          {filters.map((f) => {
            const active = testament === f.id;
            return (
              <Pressable
                key={f.id}
                onPress={() => {
                  setTestament(f.id);
                  void Haptics.selectionAsync().catch(() => {});
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                style={[styles.segmentBtn, active && { backgroundColor: palette.accent }]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.segmentText,
                    {
                      color: active ? onAccentText : palette.muted,
                      fontFamily: active
                        ? UI_FONT_FAMILIES.native.medium
                        : UI_FONT_FAMILIES.native.regular,
                    },
                  ]}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Book groups */}
      {visibleGroups.map((group) => {
        const rows = chunkRows(group.entries, 2);
        return (
          <View key={group.id} style={styles.groupSection}>
            <Text style={[styles.groupTitle, { color: palette.muted }]}>
              {t.home.bookGroups[group.id]}
            </Text>
            <View style={styles.grid}>
              {rows.map((row, rIdx) => (
                <View key={rIdx} style={styles.tileRow}>
                  {row.map((entry) => {
                    const total = entry.chapters.length;
                    const readCount = hydrated ? (bookSummary(entry.book.slug)?.read ?? 0) : 0;
                    const pct = computeBookPercent(readCount, total);
                    const isSelected = selectedSlug === entry.book.slug;

                    return (
                      <Pressable
                        key={entry.book.slug}
                        onPress={() => {
                          setSelectedSlug(entry.book.slug);
                          void Haptics.selectionAsync().catch(() => {});
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`${entry.book.name}, ${
                          readCount > 0
                            ? t.home.readOfTotal(readCount, total)
                            : t.home.chaptersCount(total)
                        }`}
                        style={({ pressed }) => [
                          styles.tile,
                          {
                            backgroundColor: isSelected ? palette.side : palette.card,
                            borderColor: isSelected ? palette.accent : palette.rule,
                          },
                          pressed && styles.tilePressed,
                        ]}
                      >
                        <Text
                          numberOfLines={2}
                          style={[
                            styles.bookName,
                            { color: palette.ink, fontFamily: font.nativeFamily.regular },
                          ]}
                        >
                          {entry.book.name}
                        </Text>

                        <View style={styles.progressRow}>
                          <View style={[styles.progressTrack, { backgroundColor: palette.rule }]}>
                            <View
                              style={[
                                styles.progressFill,
                                { backgroundColor: palette.accent, width: `${pct}%` },
                              ]}
                            />
                          </View>
                          <Text
                            style={[
                              styles.countText,
                              {
                                color: readCount > 0 ? palette.accent : palette.muted,
                                fontFamily:
                                  readCount > 0
                                    ? UI_FONT_FAMILIES.native.medium
                                    : UI_FONT_FAMILIES.native.regular,
                              },
                            ]}
                          >
                            {readCount > 0 ? `${readCount}/${total}` : t.home.chaptersCount(total)}
                          </Text>
                        </View>
                      </Pressable>
                    );
                  })}
                  {row.length === 1 ? <View style={styles.tileSpacer} /> : null}
                </View>
              ))}
            </View>
          </View>
        );
      })}

      {/* Chapter picker bottom sheet */}
      <BookChaptersSheet
        entry={selectedBook}
        mode={mode}
        onMode={setMode}
        onClose={() => setSelectedSlug(null)}
      />
    </View>
  );
}

function BookChaptersSheet({
  entry,
  mode,
  onMode,
  onClose,
}: {
  entry: TocBook | null;
  mode: ChapterViewMode;
  onMode: (m: ChapterViewMode) => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const { palette, isDark, font } = useTheme();
  const { locale, t } = useLocale();
  const { hydrated, bookSummary, progressFor } = useHistory();

  const onAccentText = isDark ? palette.paper : palette.card;
  const total = entry?.chapters.length ?? 0;
  const readCount = entry && hydrated ? (bookSummary(entry.book.slug)?.read ?? 0) : 0;
  const dotRows = useMemo(
    () => (entry ? chunkRows(entry.chapters, 6) : []),
    [entry],
  );

  const openChapter = (slug: string, number: number) => {
    onClose();
    router.push({
      pathname: "/chapter/[book]/[chapter]",
      params: { book: slug, chapter: String(number) },
    });
  };

  return (
    <BottomSheetModal
      visible={entry !== null}
      onClose={onClose}
      title={entry?.book.name ?? ""}
      subtitle={
        entry
          ? readCount > 0
            ? t.home.readOfTotal(readCount, total)
            : t.home.chaptersCount(total)
          : undefined
      }
      maxHeightPercent="84%"
    >
      {entry ? (
        <View style={styles.sheetBody}>
          {/* Dots grid vs Titles list segmented toggle */}
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={t.home.chapterDisplayLabel}
            style={[
              styles.modeToggle,
              { backgroundColor: palette.card, borderColor: palette.rule },
            ]}
          >
            {(
              [
                ["dots", t.home.viewDots],
                ["list", t.home.viewTitles],
              ] as const
            ).map(([id, label]) => {
              const active = mode === id;
              return (
                <Pressable
                  key={id}
                  onPress={() => {
                    onMode(id);
                    void Haptics.selectionAsync().catch(() => {});
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[styles.modeBtn, active && { backgroundColor: palette.accent }]}
                >
                  <Text
                    style={[
                      styles.modeText,
                      {
                        color: active ? onAccentText : palette.muted,
                        fontFamily: active
                          ? UI_FONT_FAMILIES.native.medium
                          : UI_FONT_FAMILIES.native.regular,
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {mode === "dots" ? (
            <View style={styles.dotsGrid}>
              {dotRows.map((row, rowIdx) => (
                <View key={rowIdx} style={styles.dotsRow}>
                  {row.map((ch) => {
                    const prog = hydrated
                      ? progressFor("chapter", chapterItemKey(entry.book.slug, ch.number))
                      : undefined;
                    const state = prog?.completed ? "ok" : prog ? "seen" : "none";

                    const cellStyle =
                      state === "ok"
                        ? {
                            backgroundColor: palette.accent,
                            borderColor: palette.accent,
                            borderWidth: 1,
                          }
                        : state === "seen"
                          ? {
                              backgroundColor: palette.side,
                              borderColor: palette.accent,
                              borderWidth: 1.5,
                            }
                          : {
                              backgroundColor: palette.card,
                              borderColor: palette.rule,
                              borderWidth: 1,
                            };

                    const textColor =
                      state === "ok"
                        ? onAccentText
                        : state === "seen"
                          ? palette.accent
                          : palette.muted;

                    return (
                      <View key={ch.number} style={styles.dotCellSlot}>
                        <Pressable
                          onPress={() => openChapter(entry.book.slug, ch.number)}
                          accessibilityRole="button"
                          accessibilityLabel={t.home.chapterAriaLabel(ch.number, ch.title)}
                          style={({ pressed }) => [
                            styles.dotBtn,
                            cellStyle,
                            pressed && styles.tilePressed,
                          ]}
                        >
                          <Text
                            style={[
                              styles.dotNumber,
                              {
                                color: textColor,
                                fontFamily:
                                  state === "none"
                                    ? UI_FONT_FAMILIES.native.regular
                                    : UI_FONT_FAMILIES.native.semibold,
                              },
                            ]}
                          >
                            {ch.number}
                          </Text>
                        </Pressable>
                      </View>
                    );
                  })}
                  {Array.from({ length: 6 - row.length }, (_, blankIdx) => (
                    <View key={`blank-${blankIdx}`} style={styles.dotCellSlot} />
                  ))}
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.titlesList}>
              {entry.chapters.map((ch) => {
                const prog = hydrated
                  ? progressFor("chapter", chapterItemKey(entry.book.slug, ch.number))
                  : undefined;
                const state = prog?.completed ? "ok" : prog ? "seen" : "none";

                const badgeStyle =
                  state === "ok"
                    ? { backgroundColor: palette.accent, borderColor: palette.accent }
                    : state === "seen"
                      ? { backgroundColor: palette.side, borderColor: palette.accent }
                      : { backgroundColor: palette.card, borderColor: palette.rule };

                const badgeTextColor =
                  state === "ok"
                    ? onAccentText
                    : state === "seen"
                      ? palette.accent
                      : palette.muted;

                return (
                  <Pressable
                    key={ch.number}
                    onPress={() => openChapter(entry.book.slug, ch.number)}
                    accessibilityRole="button"
                    accessibilityLabel={t.home.chapterAriaLabel(ch.number, ch.title)}
                    style={({ pressed }) => [
                      styles.titleRow,
                      { borderBottomColor: palette.rule },
                      pressed && { backgroundColor: palette.side },
                    ]}
                  >
                    <View style={[styles.listBadge, badgeStyle]}>
                      <Text style={[styles.listBadgeText, { color: badgeTextColor }]}>
                        {ch.number}
                      </Text>
                    </View>

                    <View style={styles.listTextCol}>
                      <Text
                        style={[
                          styles.listChapterTitle,
                          { color: palette.ink, fontFamily: font.nativeFamily.regular },
                        ]}
                      >
                        {ch.title}
                      </Text>
                      {prog ? (
                        <Text style={[styles.listMeta, { color: palette.accent }]}>
                          {`${prog.completed ? "✓" : t.home.seenBadge} · ${formatShortDate(
                            prog.lastReadAt,
                            locale,
                          )}`}
                        </Text>
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Legend */}
          <View style={[styles.legendRow, { borderTopColor: palette.rule }]}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: palette.accent }]} />
              <Text style={[styles.legendLabel, { color: palette.muted }]}>
                {t.home.legendCompleted}
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  {
                    backgroundColor: palette.side,
                    borderWidth: 1.5,
                    borderColor: palette.accent,
                  },
                ]}
              />
              <Text style={[styles.legendLabel, { color: palette.muted }]}>
                {t.home.legendSeen}
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { borderWidth: 1, borderColor: palette.rule },
                ]}
              />
              <Text style={[styles.legendLabel, { color: palette.muted }]}>
                {t.home.legendUnread}
              </Text>
            </View>
          </View>
        </View>
      ) : null}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  root: {
    marginTop: SPACING.xl,
  },
  headerWrap: {
    gap: SPACING.sm,
  },
  heading: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 19,
    lineHeight: 25,
  },
  segmentWrap: {
    flexDirection: "row",
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 34,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xs,
  },
  segmentText: {
    fontSize: 12,
  },
  groupSection: {
    marginTop: SPACING.lg,
  },
  groupTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 11.5,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: SPACING.xs,
  },
  grid: {
    gap: SPACING.xs,
  },
  tileRow: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  tile: {
    flex: 1,
    minHeight: 72,
    borderRadius: RADII.lg,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm - 2,
    justifyContent: "space-between",
    gap: SPACING.xs,
  },
  tileSpacer: {
    flex: 1,
  },
  tilePressed: {
    opacity: 0.78,
    transform: [{ scale: 0.98 }],
  },
  bookName: {
    fontSize: 15,
    lineHeight: 20,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  progressTrack: {
    flex: 1,
    height: 3,
    borderRadius: RADII.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: RADII.pill,
  },
  countText: {
    fontSize: 11.5,
    flexShrink: 0,
  },
  sheetBody: {
    gap: SPACING.md,
    paddingBottom: SPACING.md,
  },
  modeToggle: {
    flexDirection: "row",
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 3,
    gap: 2,
  },
  modeBtn: {
    flex: 1,
    minHeight: 34,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  modeText: {
    fontSize: 13,
  },
  dotsGrid: {
    gap: SPACING.xs,
  },
  dotsRow: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  dotCellSlot: {
    flex: 1,
    alignItems: "center",
  },
  dotBtn: {
    width: "100%",
    maxWidth: 48,
    aspectRatio: 1,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  dotNumber: {
    fontSize: 13,
    fontVariant: ["tabular-nums"],
  },
  titlesList: {
    gap: 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.xs,
    borderRadius: RADII.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  listBadge: {
    width: 30,
    height: 30,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  listBadgeText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  listTextCol: {
    flex: 1,
    gap: 2,
  },
  listChapterTitle: {
    fontSize: 15,
    lineHeight: 21,
  },
  listMeta: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11.5,
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: RADII.pill,
  },
  legendLabel: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
});
