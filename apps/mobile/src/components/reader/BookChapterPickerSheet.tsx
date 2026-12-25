import type { TocBook } from "@moingaymotdoan/core/content";
import { chapterItemKey } from "@moingaymotdoan/core/history";
import * as Haptics from "expo-haptics";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useHistory } from "../../providers/HistoryProvider";
import { useLocale } from "../../providers/LocaleProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { BottomSheetModal } from "../ui/BottomSheetModal";
import { PillTab } from "../ui/PillTab";
import { Skeleton } from "../ui/Skeleton";
import {
  buildPickerBooks,
  filterPickerBooks,
  type PickerBook,
  type TestamentFilter,
} from "./reader-helpers";

export type BookChapterPickerSheetProps = {
  visible: boolean;
  onClose: () => void;
  toc: readonly TocBook[];
  loading?: boolean;
  currentBookSlug?: string;
  currentChapter?: number;
  onSelectChapter: (bookSlug: string, chapter: number) => void;
};

type PickerStep = "books" | "chapters";

const CHAPTER_COLUMNS = 5;

export function BookChapterPickerSheet({
  visible,
  onClose,
  toc,
  loading = false,
  currentBookSlug,
  currentChapter,
  onSelectChapter,
}: BookChapterPickerSheetProps) {
  const { palette, isDark } = useTheme();
  const { locale, t } = useLocale();
  const { bookSummary, progressFor } = useHistory();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const allBooks = useMemo(() => buildPickerBooks(toc, locale), [toc, locale]);

  const [step, setStep] = useState<PickerStep>("books");
  const [pickedSlug, setPickedSlug] = useState<string | undefined>(currentBookSlug);
  const [query, setQuery] = useState("");
  const [testament, setTestament] = useState<TestamentFilter>("all");

  useEffect(() => {
    if (!visible) return;
    setStep("books");
    setQuery("");
    setTestament("all");
    setPickedSlug(currentBookSlug);
  }, [visible, currentBookSlug]);

  const currentBook = useMemo(
    () => allBooks.find((b) => b.slug === currentBookSlug),
    [allBooks, currentBookSlug],
  );

  const pickedBook = useMemo(
    () => allBooks.find((b) => b.slug === pickedSlug) ?? currentBook,
    [allBooks, pickedSlug, currentBook],
  );

  const filteredBooks = useMemo(
    () => filterPickerBooks(allBooks, { query, testament }),
    [allBooks, query, testament],
  );

  const bodyHeight = Math.max(320, Math.min(560, Math.round(windowHeight * 0.7)));
  const sheetInnerWidth =
    Math.min(windowWidth, SPACING.readerMaxWidth + SPACING.pageGutter * 2) - SPACING.pageGutter * 2;
  const chapterCellSize = Math.max(
    SPACING.touchMin,
    Math.floor((sheetInnerWidth - SPACING.xs * (CHAPTER_COLUMNS - 1)) / CHAPTER_COLUMNS),
  );
  const activeText = isDark ? palette.paper : palette.card;

  const openBookChapters = (book: PickerBook) => {
    if (book.chapters.length === 0) return;
    void Haptics.selectionAsync().catch(() => {});
    setPickedSlug(book.slug);
    setStep("chapters");
  };

  const chooseChapter = (bookSlug: string, chapterNumber: number) => {
    void Haptics.selectionAsync().catch(() => {});
    onClose();
    onSelectChapter(bookSlug, chapterNumber);
  };

  const renderBookRow = ({ item }: { item: PickerBook }) => {
    const available = item.chapters.length > 0;
    const isCurrent = item.slug === currentBookSlug;
    const summary = bookSummary(item.canonicalSlug);
    const readCount = summary?.read ?? 0;

    return (
      <Pressable
        onPress={() => openBookChapters(item)}
        disabled={!available}
        accessibilityRole="button"
        accessibilityState={{ disabled: !available, selected: isCurrent }}
        style={({ pressed }) => [
          styles.bookRow,
          {
            backgroundColor: isCurrent ? palette.side : palette.card,
            borderColor: isCurrent ? palette.accent : palette.rule,
            opacity: available ? (pressed ? 0.8 : 1) : 0.45,
          },
        ]}
      >
        <View style={styles.bookRowMain}>
          <Text
            numberOfLines={1}
            style={[
              styles.bookName,
              {
                color: isCurrent ? palette.accent : palette.ink,
                fontFamily: isCurrent
                  ? UI_FONT_FAMILIES.native.semibold
                  : UI_FONT_FAMILIES.native.medium,
              },
            ]}
          >
            {item.name}
          </Text>
          {available ? (
            <Text style={[styles.bookMeta, { color: palette.muted }]}>
              {readCount > 0
                ? t.home.readOfTotal(readCount, item.chapters.length)
                : t.home.chaptersCount(item.chapters.length)}
            </Text>
          ) : null}
        </View>
        {available ? <ChevronRight size={16} color={isCurrent ? palette.accent : palette.muted} /> : null}
      </Pressable>
    );
  };

  const renderChapterCell = ({ item }: { item: { readonly number: number; readonly title: string } }) => {
    if (!pickedBook) return null;
    const isCurrent = pickedBook.slug === currentBookSlug && item.number === currentChapter;
    const entry = progressFor("chapter", chapterItemKey(pickedBook.canonicalSlug, item.number));
    const isCompleted = entry?.completed ?? false;
    const isSeen = entry !== undefined && !isCompleted;

    return (
      <Pressable
        onPress={() => chooseChapter(pickedBook.slug, item.number)}
        accessibilityRole="button"
        accessibilityLabel={t.home.chapterAriaLabel(item.number, item.title)}
        accessibilityState={{ selected: isCurrent }}
        style={({ pressed }) => [
          styles.chapterCell,
          {
            width: chapterCellSize,
            height: chapterCellSize,
            backgroundColor: isCurrent
              ? palette.accent
              : isCompleted
                ? palette.side
                : palette.card,
            borderColor: isCurrent || isCompleted ? palette.accent : palette.rule,
          },
          pressed && styles.pressed,
        ]}
      >
        <Text
          style={[
            styles.chapterNum,
            {
              color: isCurrent ? activeText : isCompleted ? palette.accent : palette.ink,
              fontFamily:
                isCurrent || isCompleted
                  ? UI_FONT_FAMILIES.native.semibold
                  : UI_FONT_FAMILIES.native.medium,
            },
          ]}
        >
          {item.number}
        </Text>
        {isSeen && !isCurrent ? (
          <View style={[styles.seenDot, { backgroundColor: palette.accent }]} />
        ) : null}
      </Pressable>
    );
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title={t.header.pickBookAndChapter}
      subtitle={
        step === "chapters" && pickedBook
          ? `${pickedBook.name} · ${t.home.chaptersCount(pickedBook.chapters.length)}`
          : undefined
      }
      scroll={false}
    >
      <View style={{ height: bodyHeight }}>
        {loading && toc.length === 0 ? (
          <View style={styles.skeletonWrap}>
            <Skeleton height={44} radius={RADII.pill} />
            <Skeleton height={48} radius={RADII.md} />
            <Skeleton height={48} radius={RADII.md} />
            <Skeleton height={48} radius={RADII.md} />
            <Skeleton height={48} radius={RADII.md} />
          </View>
        ) : step === "books" ? (
          <View style={styles.flex}>
            {currentBook && currentBook.chapters.length > 0 ? (
              <Pressable
                onPress={() => openBookChapters(currentBook)}
                accessibilityRole="button"
                accessibilityLabel={t.header.chaptersOfBook(currentBook.name)}
                style={({ pressed }) => [
                  styles.currentBookBanner,
                  { backgroundColor: palette.side, borderColor: palette.accent },
                  pressed && styles.pressed,
                ]}
              >
                <View style={styles.bookRowMain}>
                  <Text style={[styles.currentBookTitle, { color: palette.accent }]} numberOfLines={1}>
                    {currentBook.name}
                    {currentChapter ? ` ${currentChapter}` : ""}
                  </Text>
                  <Text style={[styles.bookMeta, { color: palette.muted }]}>
                    {t.header.chaptersOfBook(currentBook.name)} · {t.home.chaptersCount(currentBook.chapters.length)}
                  </Text>
                </View>
                <ChevronRight size={18} color={palette.accent} />
              </Pressable>
            ) : null}

            <View
              style={[
                styles.searchWrap,
                { backgroundColor: palette.card, borderColor: palette.rule },
              ]}
            >
              <Search size={16} color={palette.muted} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder={`${t.header.booksNavLabel}…`}
                placeholderTextColor={palette.muted}
                returnKeyType="search"
                autoCorrect={false}
                style={[styles.searchInput, { color: palette.ink }]}
              />
              {query.length > 0 ? (
                <Pressable
                  onPress={() => setQuery("")}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t.moods.clearSearchAria}
                >
                  <X size={16} color={palette.muted} />
                </Pressable>
              ) : null}
            </View>

            <View style={styles.filterRow}>
              <PillTab
                label={t.home.filterAll}
                active={testament === "all"}
                onPress={() => setTestament("all")}
              />
              <PillTab
                label={t.header.oldTestament}
                active={testament === "cu-uoc"}
                onPress={() => setTestament("cu-uoc")}
              />
              <PillTab
                label={t.header.newTestament}
                active={testament === "tan-uoc"}
                onPress={() => setTestament("tan-uoc")}
              />
            </View>

            {filteredBooks.length === 0 ? (
              <View style={styles.emptyWrap}>
                <Text style={[styles.emptyText, { color: palette.muted }]}>
                  {t.history.emptyFiltered}
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredBooks}
                keyExtractor={(item) => item.code}
                renderItem={renderBookRow}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContent}
                ItemSeparatorComponent={RowGap}
              />
            )}
          </View>
        ) : (
          <View style={styles.flex}>
            <Pressable
              onPress={() => setStep("books")}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.backToBooksBtn,
                { borderBottomColor: palette.rule },
                pressed && styles.pressed,
              ]}
            >
              <ChevronLeft size={18} color={palette.accent} />
              <Text style={[styles.backToBooksText, { color: palette.accent }]}>
                {t.header.booksNavLabel}
              </Text>
            </Pressable>

            <FlatList
              key={pickedBook?.code ?? "chapters"}
              data={pickedBook?.chapters ?? []}
              keyExtractor={(item) => String(item.number)}
              numColumns={CHAPTER_COLUMNS}
              renderItem={renderChapterCell}
              showsVerticalScrollIndicator={false}
              columnWrapperStyle={styles.chapterRow}
              contentContainerStyle={styles.chapterGridContent}
            />
          </View>
        )}
      </View>
    </BottomSheetModal>
  );
}

function RowGap() {
  return <View style={styles.rowGap} />;
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  skeletonWrap: {
    gap: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  currentBookBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  currentBookTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 15,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    minHeight: SPACING.touchMin,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
    paddingVertical: SPACING.xs,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  listContent: {
    paddingBottom: SPACING.lg,
  },
  rowGap: {
    height: SPACING.xs,
  },
  bookRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    minHeight: 50,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  bookRowMain: {
    flex: 1,
    gap: 2,
  },
  bookName: {
    fontSize: 15,
  },
  bookMeta: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xl,
  },
  emptyText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
    textAlign: "center",
  },
  backToBooksBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xxs,
    minHeight: SPACING.touchMin,
    marginBottom: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backToBooksText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 14,
  },
  chapterGridContent: {
    paddingBottom: SPACING.lg,
    gap: SPACING.xs,
  },
  chapterRow: {
    gap: SPACING.xs,
  },
  chapterCell: {
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  chapterNum: {
    fontSize: 14,
    fontVariant: ["tabular-nums"],
  },
  seenDot: {
    position: "absolute",
    bottom: 5,
    width: 5,
    height: 5,
    borderRadius: RADII.pill,
  },
  pressed: {
    opacity: 0.78,
  },
});
