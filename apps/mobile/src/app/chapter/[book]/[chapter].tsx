import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, BookOpen, ChevronDown, RefreshCw } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import {
  BookChapterPickerSheet,
  ChapterProgressBar,
  ChapterReader,
  computeScrollMetrics,
  normalizeChapterRoute,
} from "../../../components/reader";
import { Button, DisplayControlsSheet, EmptyState, Skeleton } from "../../../components/ui";
import { useContentClient, useLocale, useTheme } from "../../../providers";

export default function ChapterScreen() {
  const router = useRouter();
  const { palette, font } = useTheme();
  const { locale, t } = useLocale();
  const contentClient = useContentClient();
  const params = useLocalSearchParams<{
    book?: string | string[];
    chapter?: string | string[];
  }>();

  const route = useMemo(
    () =>
      normalizeChapterRoute({
        book: params.book,
        chapter: params.chapter,
        locale,
      }),
    [params.book, params.chapter, locale],
  );

  const chapterQuery = useQuery({
    queryKey: ["chapter", locale, route?.slug ?? "", route?.number ?? 0],
    queryFn: () => {
      if (!route) return Promise.resolve(null);
      return contentClient.getChapter({
        slug: route.slug,
        number: route.number,
        locale,
      });
    },
    enabled: route !== null,
  });

  const tocQuery = useQuery({
    queryKey: ["toc", locale],
    queryFn: () => contentClient.getToc(locale),
    staleTime: 30 * 60_000,
  });

  const [pickerOpen, setPickerOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);

  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const offsetYRef = useRef(0);
  const contentHeightRef = useRef(0);
  const viewportHeightRef = useRef(0);

  const [scrollState, setScrollState] = useState({ scrollPct: 0, reachedEnd: false });

  const chapterKey = route ? `${locale}:${route.slug}:${route.number}` : "invalid";

  // Reset scroll offset and progress whenever switching chapters.
  useEffect(() => {
    offsetYRef.current = 0;
    contentHeightRef.current = 0;
    setScrollState({ scrollPct: 0, reachedEnd: false });
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [chapterKey]);

  const recalcScroll = useCallback(() => {
    const metrics = computeScrollMetrics({
      offsetY: offsetYRef.current,
      contentHeight: contentHeightRef.current,
      viewportHeight: viewportHeightRef.current,
    });
    setScrollState((prev) =>
      prev.scrollPct === metrics.percent && prev.reachedEnd === metrics.reachedEnd
        ? prev
        : { scrollPct: metrics.percent, reachedEnd: metrics.reachedEnd },
    );
  }, []);

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
      offsetYRef.current = contentOffset.y;
      contentHeightRef.current = contentSize.height;
      viewportHeightRef.current = layoutMeasurement.height;
      recalcScroll();
    },
    [recalcScroll],
  );

  const handleContentSizeChange = useCallback(
    (_width: number, height: number) => {
      contentHeightRef.current = height;
      recalcScroll();
    },
    [recalcScroll],
  );

  const handleScrollLayout = useCallback(
    (event: LayoutChangeEvent) => {
      viewportHeightRef.current = event.nativeEvent.layout.height;
      recalcScroll();
    },
    [recalcScroll],
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)");
    }
  };

  // Linear chapter navigation replaces the current chapter route so Back always exits cleanly.
  const handleNavigateChapter = useCallback(
    (bookSlug: string, chapterNumber: number) => {
      router.replace({
        pathname: "/chapter/[book]/[chapter]",
        params: { book: bookSlug, chapter: String(chapterNumber) },
      });
    },
    [router],
  );

  // Cross-reference jumps push onto the stack so Back returns to the chapter being read.
  const handleOpenCrossRefChapter = useCallback(
    (bookSlug: string, chapterNumber: number) => {
      router.push({
        pathname: "/chapter/[book]/[chapter]",
        params: { book: bookSlug, chapter: String(chapterNumber) },
      });
    },
    [router],
  );

  const view = chapterQuery.data ?? null;
  const headerPillTitle = view
    ? `${view.book.name} ${view.number}`
    : route?.book
      ? `${route.book.name} ${route.number}`
      : t.header.booksButton;

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.root, { backgroundColor: palette.paper }]}
    >
      {/* Sticky Compact Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: palette.paper,
            borderBottomColor: palette.rule,
          },
        ]}
      >
        <View style={styles.headerInner}>
          <Pressable
            onPress={handleBack}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.header.backToToc}
            style={({ pressed }) => [
              styles.iconBtn,
              pressed && styles.pressed,
            ]}
          >
            <ArrowLeft size={20} color={palette.muted} />
          </Pressable>

          <Pressable
            onPress={() => setPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={t.header.pickBookAndChapter}
            style={({ pressed }) => [
              styles.titlePill,
              {
                backgroundColor: palette.card,
                borderColor: palette.rule,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text
              numberOfLines={1}
              style={[styles.titlePillText, { color: palette.ink }]}
            >
              {headerPillTitle}
            </Text>
            <ChevronDown size={15} color={palette.muted} />
          </Pressable>

          <Pressable
            onPress={() => setDisplayOpen(true)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.display.triggerLabel}
            style={({ pressed }) => [
              styles.aaBtn,
              {
                backgroundColor: palette.card,
                borderColor: palette.rule,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text
              style={[
                styles.aaText,
                {
                  color: palette.ink,
                  fontFamily: font.nativeFamily.semibold,
                },
              ]}
            >
              Aa
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Main Reader Body */}
      <View style={styles.body}>
        {route === null ? (
          <View style={styles.stateWrap}>
            <EmptyState
              icon={<BookOpen size={22} color={palette.accent} />}
              title={t.notFound.heading}
              description={t.notFound.description}
              actionLabel={t.notFound.backHome}
              onAction={() => router.replace("/(tabs)")}
            />
            <Button
              label={t.header.pickBookAndChapter}
              variant="outline"
              onPress={() => setPickerOpen(true)}
              style={styles.stateSecondaryBtn}
            />
          </View>
        ) : chapterQuery.isPending ? (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.skeletonWrap}>
              <Skeleton width="38%" height={14} />
              <Skeleton width="86%" height={30} style={styles.skeletonTitle} />
              <Skeleton width="62%" height={14} />
              <View style={styles.skeletonParagraph}>
                <Skeleton width="100%" height={16} />
                <Skeleton width="95%" height={16} />
                <Skeleton width="88%" height={16} />
                <Skeleton width="76%" height={16} />
              </View>
              <View style={styles.skeletonParagraph}>
                <Skeleton width="100%" height={16} />
                <Skeleton width="92%" height={16} />
                <Skeleton width="84%" height={16} />
              </View>
              <Skeleton width="100%" height={84} radius={RADII.lg} style={styles.skeletonCard} />
              <Skeleton width="100%" height={54} radius={RADII.lg} />
              <Skeleton width="100%" height={54} radius={RADII.lg} />
            </View>
          </ScrollView>
        ) : chapterQuery.isError ? (
          <View style={styles.stateWrap}>
            <EmptyState
              icon={<RefreshCw size={22} color={palette.accent} />}
              title={t.notFound.heading}
              description={t.account.errors.network}
              actionLabel={t.history.refresh}
              onAction={() => void chapterQuery.refetch()}
            />
          </View>
        ) : view === null ? (
          <View style={styles.stateWrap}>
            <EmptyState
              icon={<BookOpen size={22} color={palette.accent} />}
              title={t.notFound.heading}
              description={t.notFound.description}
              actionLabel={t.notFound.backHome}
              onAction={() => router.replace("/(tabs)")}
            />
            <Button
              label={t.header.pickBookAndChapter}
              variant="outline"
              onPress={() => setPickerOpen(true)}
              style={styles.stateSecondaryBtn}
            />
          </View>
        ) : (
          <>
            <ScrollView
              ref={scrollRef}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              scrollEventThrottle={32}
              onScroll={handleScroll}
              onContentSizeChange={handleContentSizeChange}
              onLayout={handleScrollLayout}
              contentContainerStyle={styles.scrollContent}
            >
              <ChapterReader
                view={view}
                onNavigateChapter={handleNavigateChapter}
                onOpenCrossRefChapter={handleOpenCrossRefChapter}
              />
            </ScrollView>

            <ChapterProgressBar
              view={view}
              scrollPct={scrollState.scrollPct}
              reachedEnd={scrollState.reachedEnd}
              onOpenChapter={handleNavigateChapter}
            />
          </>
        )}
      </View>

      <BookChapterPickerSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        toc={tocQuery.data?.books ?? []}
        loading={tocQuery.isPending}
        currentBookSlug={view?.book.slug ?? route?.slug}
        currentChapter={view?.number ?? route?.number}
        onSelectChapter={handleNavigateChapter}
      />

      <DisplayControlsSheet
        visible={displayOpen}
        onClose={() => setDisplayOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerInner: {
    width: "100%",
    maxWidth: SPACING.readerMaxWidth + SPACING.pageGutter * 2,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    minHeight: 52,
  },
  iconBtn: {
    width: SPACING.touchMin,
    height: SPACING.touchMin,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  titlePill: {
    flexShrink: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  titlePillText: {
    flexShrink: 1,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 14,
  },
  aaBtn: {
    minWidth: SPACING.touchMin,
    height: 38,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  aaText: {
    fontSize: 15,
  },
  body: {
    flex: 1,
  },
  scrollContent: {
    width: "100%",
    maxWidth: SPACING.readerMaxWidth + SPACING.pageGutter * 2,
    alignSelf: "center",
    paddingHorizontal: SPACING.pageGutter,
    flexGrow: 1,
  },
  stateWrap: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: SPACING.pageGutter,
    maxWidth: SPACING.readerMaxWidth + SPACING.pageGutter * 2,
    width: "100%",
    alignSelf: "center",
  },
  stateSecondaryBtn: {
    marginTop: SPACING.sm,
    alignSelf: "center",
  },
  skeletonWrap: {
    paddingTop: SPACING.lg,
    gap: SPACING.sm,
  },
  skeletonTitle: {
    marginTop: SPACING.xxs,
  },
  skeletonParagraph: {
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
  skeletonCard: {
    marginTop: SPACING.md,
  },
  pressed: {
    opacity: 0.75,
  },
});
