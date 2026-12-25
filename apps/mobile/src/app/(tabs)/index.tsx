import { timeGreeting } from "@moingaymotdoan/core/reader";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useQuery } from "@tanstack/react-query";
import { BookOpen, Search, SlidersHorizontal } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import { Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import {
  BookIndex,
  ContinueReadingCard,
  QuickSearchSheet,
  StartHereCard,
} from "../../components/home";
import {
  Card,
  DisplayControlsSheet,
  EmptyState,
  Screen,
  Skeleton,
} from "../../components/ui";
import {
  useContentClient,
  useHistory,
  useLocale,
  useStreak,
  useTheme,
} from "../../providers";

export default function HomeScreen() {
  const contentClient = useContentClient();
  const { palette } = useTheme();
  const { locale, t } = useLocale();
  const streak = useStreak();
  const history = useHistory();

  const [searchOpen, setSearchOpen] = useState(false);
  const [displayOpen, setDisplayOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const tocQuery = useQuery({
    queryKey: ["toc", locale],
    queryFn: () => contentClient.getToc(locale),
  });

  const greeting = useMemo(() => timeGreeting(streak.now, locale), [streak.now, locale]);
  const books = tocQuery.data?.books ?? [];
  const startBook = books[0] ?? null;

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([tocQuery.refetch(), history.refreshHistory()]);
    } finally {
      setRefreshing(false);
    }
  }, [tocQuery, history]);

  return (
    <Screen
      scroll
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void handleRefresh()}
            tintColor={palette.accent}
            colors={[palette.accent]}
          />
        ),
      }}
    >
      {/* Quiet localized greeting header + quick search & display triggers */}
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text numberOfLines={1} style={[styles.dateLine, { color: palette.muted }]}>
            {greeting.dateLine || t.home.fallbackKicker}
          </Text>
          <View style={styles.headerActions}>
            <Pressable
              onPress={() => setSearchOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={t.header.pickBookAndChapter}
              style={({ pressed }) => [
                styles.iconBtn,
                { backgroundColor: palette.card, borderColor: palette.rule },
                pressed && styles.pressed,
              ]}
            >
              <Search size={18} color={palette.ink} />
            </Pressable>
            <Pressable
              onPress={() => setDisplayOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={t.display.triggerLabel}
              style={({ pressed }) => [
                styles.iconBtn,
                { backgroundColor: palette.card, borderColor: palette.rule },
                pressed && styles.pressed,
              ]}
            >
              <SlidersHorizontal size={18} color={palette.ink} />
            </Pressable>
          </View>
        </View>

        <Text style={[styles.headline, { color: palette.ink }]}>
          {greeting.headline || t.home.fallbackHeadline}
        </Text>
        <Text style={[styles.subtitle, { color: palette.muted }]}>{t.home.subtitle}</Text>
      </View>

      {/* Body content */}
      {tocQuery.isLoading ? (
        <HomeSkeleton />
      ) : tocQuery.isError && books.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={22} color={palette.accent} />}
          title={t.home.emptyFallback}
          description={t.home.subtitle}
          actionLabel={t.history.refresh}
          onAction={() => void tocQuery.refetch()}
          style={styles.sectionGap}
        />
      ) : startBook ? (
        <>
          <ContinueReadingCard toc={books} />

          {/* AI transparency notice */}
          <Card padding="sm" style={styles.aiNoticeCard}>
            <Text style={[styles.aiNoticeText, { color: palette.muted }]}>{t.aiNotice}</Text>
          </Card>

          <View style={styles.sectionGap}>
            <StartHereCard book={startBook} />
          </View>

          <BookIndex toc={books} />
        </>
      ) : (
        <Text style={[styles.emptyFallback, { color: palette.muted }]}>
          {t.home.emptyFallback}
        </Text>
      )}

      <QuickSearchSheet
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        toc={books}
      />
      <DisplayControlsSheet visible={displayOpen} onClose={() => setDisplayOpen(false)} />
    </Screen>
  );
}

function HomeSkeleton() {
  return (
    <View style={styles.skeletonStack}>
      <Skeleton height={164} radius={RADII.xl} />
      <Skeleton height={54} radius={RADII.lg} />
      <Skeleton height={156} radius={RADII.xl} />
      <View style={styles.skeletonGridRow}>
        <Skeleton height={72} radius={RADII.lg} style={styles.skeletonHalf} />
        <Skeleton height={72} radius={RADII.lg} style={styles.skeletonHalf} />
      </View>
      <View style={styles.skeletonGridRow}>
        <Skeleton height={72} radius={RADII.lg} style={styles.skeletonHalf} />
        <Skeleton height={72} radius={RADII.lg} style={styles.skeletonHalf} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  dateLine: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headline: {
    fontFamily: UI_FONT_FAMILIES.native.light,
    fontSize: 30,
    lineHeight: 37,
    letterSpacing: -0.4,
    marginTop: 4,
  },
  subtitle: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 6,
  },
  aiNoticeCard: {
    marginTop: SPACING.md,
  },
  aiNoticeText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  sectionGap: {
    marginTop: SPACING.md,
  },
  emptyFallback: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 15,
    marginTop: SPACING.xl,
  },
  skeletonStack: {
    gap: SPACING.md,
  },
  skeletonGridRow: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  skeletonHalf: {
    flex: 1,
  },
  pressed: {
    opacity: 0.72,
  },
});
