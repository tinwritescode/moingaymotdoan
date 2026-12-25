import type { TocBook } from "@moingaymotdoan/core/content";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useRouter } from "expo-router";
import { BookOpen, ChevronRight, Database, Search, X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  getOfflinePackStatus,
  searchOfflineChapters,
  type OfflineSearchHit,
} from "../../adapters/offline-pack";
import { useLocale, useTheme } from "../../providers";
import { BottomSheetModal } from "../ui/BottomSheetModal";
import { searchToc } from "./home-helpers";

export type QuickSearchSheetProps = {
  visible: boolean;
  onClose: () => void;
  toc: readonly TocBook[];
};

const FEATURED_BOOK_CODES = ["GEN", "PSA", "PRO", "MAT", "JOH", "ROM"] as const;

/**
 * Quick search sheet searching all 66 books & chapter titles immediately,
 * plus full-text SQLite FTS5 chapter search via `searchOfflineChapters` when the offline pack is installed.
 */
export function QuickSearchSheet({ visible, onClose, toc }: QuickSearchSheetProps) {
  const router = useRouter();
  const { palette, font } = useTheme();
  const { locale, t } = useLocale();

  const [query, setQuery] = useState("");
  const [offlineInstalled, setOfflineInstalled] = useState(false);
  const [ftsHits, setFtsHits] = useState<OfflineSearchHit[]>([]);
  const [ftsLoading, setFtsLoading] = useState(false);

  // Check offline SQLite pack availability whenever the search sheet opens.
  useEffect(() => {
    if (!visible) return;
    let active = true;
    setQuery("");
    setFtsHits([]);
    void getOfflinePackStatus(locale)
      .then((status) => {
        if (active) setOfflineInstalled(status.installed);
      })
      .catch(() => {
        if (active) setOfflineInstalled(false);
      });
    return () => {
      active = false;
    };
  }, [visible, locale]);

  // Run debounced SQLite FTS5 search when the offline pack is installed.
  useEffect(() => {
    if (!visible || !offlineInstalled) {
      setFtsHits([]);
      setFtsLoading(false);
      return;
    }
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setFtsHits([]);
      setFtsLoading(false);
      return;
    }

    let cancelled = false;
    setFtsLoading(true);
    const timer = setTimeout(() => {
      void searchOfflineChapters(locale, trimmed, 20)
        .then((hits) => {
          if (!cancelled) setFtsHits(hits);
        })
        .catch(() => {
          if (!cancelled) setFtsHits([]);
        })
        .finally(() => {
          if (!cancelled) setFtsLoading(false);
        });
    }, 160);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [visible, offlineInstalled, locale, query]);

  const tocResults = useMemo(() => searchToc(toc, query), [toc, query]);

  const featuredBooks = useMemo(
    () =>
      FEATURED_BOOK_CODES.map((code) => toc.find((b) => b.book.code === code)).filter(
        (b): b is TocBook => b !== undefined,
      ),
    [toc],
  );

  const openChapter = (book: string, chapter: number) => {
    onClose();
    router.push({
      pathname: "/chapter/[book]/[chapter]",
      params: { book, chapter: String(chapter) },
    });
  };

  const trimmed = query.trim();
  const hasAnyHit =
    tocResults.jumps.length > 0 ||
    tocResults.books.length > 0 ||
    tocResults.chapters.length > 0 ||
    ftsHits.length > 0;

  const placeholder =
    locale === "en"
      ? "Search book, chapter (e.g. Psalm 23) or keyword…"
      : "Tìm sách, đoạn (vd: Thi-thiên 23) hoặc tiêu đề…";
  const quickJumpLabel = locale === "en" ? "Quick jump" : "Mở nhanh";
  const booksLabel = t.home.booksHeading;
  const chaptersLabel = locale === "en" ? "Matching chapters" : "Đoạn phù hợp";
  const offlineLabel = locale === "en" ? "Full-text offline matches" : "Tìm toàn văn offline";
  const noMatchesText =
    locale === "en"
      ? `No matching books or chapters for “${trimmed}”.`
      : `Không tìm thấy sách hay đoạn nào khớp với “${trimmed}”.`;
  const offlineHintText =
    locale === "en"
      ? "Download the offline pack in Settings to enable full-text Scripture search."
      : "Tải gói đọc offline trong Cài đặt để tìm kiếm toàn văn Kinh Thánh.";

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title={t.header.pickBookAndChapter}
      scroll={false}
      maxHeightPercent="90%"
    >
      {/* Search bar */}
      <View
        style={[
          styles.searchBar,
          { backgroundColor: palette.card, borderColor: palette.rule },
        ]}
      >
        <Search size={17} color={palette.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor={palette.muted}
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
          style={[styles.input, { color: palette.ink }]}
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => setQuery("")}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.moods.clearSearchAria}
            style={({ pressed }) => [styles.clearBtn, pressed && styles.pressed]}
          >
            <X size={16} color={palette.muted} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.resultsContent}
      >
        {trimmed.length === 0 ? (
          <View style={styles.section}>
            <Text style={[styles.sectionKicker, { color: palette.muted }]}>{quickJumpLabel}</Text>
            <View style={styles.chipWrap}>
              {featuredBooks.map((entry) => (
                <Pressable
                  key={entry.book.slug}
                  onPress={() => openChapter(entry.book.slug, entry.chapters[0]?.number ?? 1)}
                  accessibilityRole="button"
                  style={({ pressed }) => [
                    styles.bookChip,
                    { backgroundColor: palette.card, borderColor: palette.rule },
                    pressed && styles.pressed,
                  ]}
                >
                  <BookOpen size={14} color={palette.accent} />
                  <Text
                    style={[
                      styles.bookChipText,
                      { color: palette.ink, fontFamily: font.nativeFamily.regular },
                    ]}
                  >
                    {entry.book.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          <>
            {/* Instant Book + Chapter direct jumps */}
            {tocResults.jumps.length > 0 ? (
              <View style={styles.section}>
                <Text style={[styles.sectionKicker, { color: palette.accent }]}>
                  {quickJumpLabel}
                </Text>
                {tocResults.jumps.map((hit) => (
                  <Pressable
                    key={`jump:${hit.bookSlug}:${hit.chapter}`}
                    onPress={() => openChapter(hit.bookSlug, hit.chapter)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.resultRow,
                      { backgroundColor: palette.side, borderColor: palette.accent },
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.resultTextCol}>
                      <Text style={[styles.resultTitle, { color: palette.accent }]}>
                        {`${hit.bookName} ${hit.chapter}`}
                      </Text>
                      <Text
                        numberOfLines={1}
                        style={[
                          styles.resultSub,
                          { color: palette.ink, fontFamily: font.nativeFamily.regular },
                        ]}
                      >
                        {hit.title}
                      </Text>
                    </View>
                    <ChevronRight size={16} color={palette.accent} />
                  </Pressable>
                ))}
              </View>
            ) : null}

            {/* Matching books */}
            {tocResults.books.length > 0 ? (
              <View style={styles.section}>
                <Text style={[styles.sectionKicker, { color: palette.muted }]}>{booksLabel}</Text>
                {tocResults.books.map((book) => (
                  <Pressable
                    key={`book:${book.bookSlug}`}
                    onPress={() => openChapter(book.bookSlug, book.firstChapter)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.resultRow,
                      { backgroundColor: palette.card, borderColor: palette.rule },
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.resultTextCol}>
                      <Text
                        style={[
                          styles.resultTitle,
                          { color: palette.ink, fontFamily: font.nativeFamily.semibold },
                        ]}
                      >
                        {book.bookName}
                      </Text>
                      <Text style={[styles.resultMeta, { color: palette.muted }]}>
                        {t.home.chaptersCount(book.chaptersCount)}
                      </Text>
                    </View>
                    <ChevronRight size={16} color={palette.muted} />
                  </Pressable>
                ))}
              </View>
            ) : null}

            {/* Matching chapter titles */}
            {tocResults.chapters.length > 0 ? (
              <View style={styles.section}>
                <Text style={[styles.sectionKicker, { color: palette.muted }]}>
                  {chaptersLabel}
                </Text>
                {tocResults.chapters.map((ch) => (
                  <Pressable
                    key={`ch:${ch.bookSlug}:${ch.chapter}`}
                    onPress={() => openChapter(ch.bookSlug, ch.chapter)}
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.resultRow,
                      { backgroundColor: palette.card, borderColor: palette.rule },
                      pressed && styles.pressed,
                    ]}
                  >
                    <View style={styles.resultTextCol}>
                      <Text style={[styles.resultKicker, { color: palette.accent }]}>
                        {`${ch.bookName} ${ch.chapter}`}
                      </Text>
                      <Text
                        numberOfLines={2}
                        style={[
                          styles.resultSub,
                          { color: palette.ink, fontFamily: font.nativeFamily.regular },
                        ]}
                      >
                        {ch.title}
                      </Text>
                    </View>
                    <ChevronRight size={16} color={palette.muted} />
                  </Pressable>
                ))}
              </View>
            ) : null}

            {/* Offline SQLite FTS5 full-text hits */}
            {offlineInstalled ? (
              ftsLoading ? (
                <View style={styles.ftsStatusRow}>
                  <ActivityIndicator size="small" color={palette.accent} />
                  <Text style={[styles.resultMeta, { color: palette.muted }]}>
                    {t.skeleton.loading}
                  </Text>
                </View>
              ) : ftsHits.length > 0 ? (
                <View style={styles.section}>
                  <Text style={[styles.sectionKicker, { color: palette.accent }]}>
                    {offlineLabel}
                  </Text>
                  {ftsHits.map((hit) => (
                    <Pressable
                      key={`fts:${hit.bookSlug}:${hit.chapterNumber}`}
                      onPress={() => openChapter(hit.bookSlug, hit.chapterNumber)}
                      accessibilityRole="button"
                      style={({ pressed }) => [
                        styles.resultRow,
                        { backgroundColor: palette.card, borderColor: palette.rule },
                        pressed && styles.pressed,
                      ]}
                    >
                      <View style={styles.resultTextCol}>
                        <Text style={[styles.resultKicker, { color: palette.accent }]}>
                          {`${hit.bookName} ${hit.chapterNumber} · ${hit.title}`}
                        </Text>
                        <Text
                          numberOfLines={2}
                          style={[
                            styles.snippetText,
                            { color: palette.muted, fontFamily: font.nativeFamily.regular },
                          ]}
                        >
                          {hit.snippet}
                        </Text>
                      </View>
                      <ChevronRight size={16} color={palette.muted} />
                    </Pressable>
                  ))}
                </View>
              ) : null
            ) : trimmed.length >= 2 ? (
              <Pressable
                onPress={() => {
                  onClose();
                  router.push("/settings");
                }}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.offlineHint,
                  { backgroundColor: palette.card, borderColor: palette.rule },
                  pressed && styles.pressed,
                ]}
              >
                <Database size={15} color={palette.accent} />
                <Text style={[styles.offlineHintText, { color: palette.muted }]}>
                  {offlineHintText}
                </Text>
                <ChevronRight size={15} color={palette.muted} />
              </Pressable>
            ) : null}

            {!hasAnyHit && !ftsLoading ? (
              <Text style={[styles.emptyText, { color: palette.muted }]}>{noMatchesText}</Text>
            ) : null}
          </>
        )}
      </ScrollView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    minHeight: SPACING.touchMin,
    marginBottom: SPACING.md,
  },
  input: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
    paddingVertical: SPACING.xs,
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  resultsContent: {
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  section: {
    gap: SPACING.xs,
  },
  sectionKicker: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 11.5,
    letterSpacing: 0.7,
    textTransform: "uppercase",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
  },
  bookChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm,
    minHeight: 38,
  },
  bookChipText: {
    fontSize: 14,
  },
  resultRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  resultTextCol: {
    flex: 1,
    gap: 2,
  },
  resultKicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  resultTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 15,
  },
  resultSub: {
    fontSize: 14,
    lineHeight: 20,
  },
  resultMeta: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  snippetText: {
    fontSize: 13,
    lineHeight: 19,
  },
  ftsStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  offlineHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
  },
  offlineHintText: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  emptyText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
    textAlign: "center",
    paddingVertical: SPACING.lg,
  },
  pressed: {
    opacity: 0.74,
  },
});
