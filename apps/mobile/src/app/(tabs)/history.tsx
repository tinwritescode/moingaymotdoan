import { formatSyncError } from "@moingaymotdoan/core/auth";
import {
  groupLogsByDate,
  type DateGroup,
  type ReadingLog,
} from "@moingaymotdoan/core/history";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Clock, CloudUpload, RefreshCw } from "lucide-react-native";
import { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
  type SectionListData,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import {
  ContinueReadingCard,
  HistoryFilterBar,
  HistoryLogRow,
  HistorySkeleton,
  HistoryStatsRow,
  buildMoodMetaMap,
  countHistoryTabs,
  filterHistoryLogs,
  formatPendingOutboxNotice,
  resolveContinueReadingModel,
  resolveGenesisStartRoute,
  resolveHistoryLogDisplay,
  type ChapterRouteParams,
  type HistoryFilterTab,
  type MobileHistoryRoute,
} from "../../components/history";
import { Button, Card, EmptyState, Screen } from "../../components/ui";
import {
  useAuth,
  useContentClient,
  useHistory,
  useLocale,
  useStreak,
  useTheme,
} from "../../providers";

type HistoryDateSection = Omit<DateGroup, "items"> & {
  data: ReadingLog[];
};

export default function HistoryTabScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { locale, t } = useLocale();
  const contentClient = useContentClient();
  const { user, initialized } = useAuth();
  const {
    hydrated,
    syncing,
    syncError,
    pendingCount,
    progress,
    logs,
    latestChapter,
    stats,
    progressFor,
    bookSummary,
    toggleCompleted,
    deleteLog,
    clearAllHistory,
    refreshHistory,
    flushPending,
  } = useHistory();
  const streak = useStreak();

  const [tab, setTab] = useState<HistoryFilterTab>("tat-ca");
  const [confirmClear, setConfirmClear] = useState(false);

  const tocQuery = useQuery({
    queryKey: ["toc", locale],
    queryFn: () => contentClient.getToc(locale),
  });
  const moodIndexQuery = useQuery({
    queryKey: ["mood-index", locale],
    queryFn: () => contentClient.getMoodIndex(locale),
  });

  const tocBooks = useMemo(() => tocQuery.data?.books ?? [], [tocQuery.data]);
  const moodMetaBySlug = useMemo(
    () => buildMoodMetaMap(moodIndexQuery.data),
    [moodIndexQuery.data],
  );

  const syncErrorMessage = useMemo(
    () => formatSyncError(syncError, locale),
    [syncError, locale],
  );

  const continueModel = useMemo(
    () =>
      resolveContinueReadingModel({
        latest: latestChapter,
        tocBooks,
        bookReadCount: latestChapter?.bookSlug
          ? bookSummary(latestChapter.bookSlug)?.read
          : undefined,
        locale,
      }),
    [latestChapter, tocBooks, bookSummary, locale],
  );

  const tabCounts = useMemo(
    () => countHistoryTabs(logs, progress),
    [logs, progress],
  );

  const filteredLogs = useMemo(
    () =>
      filterHistoryLogs({
        logs,
        tab,
        isCompleted: (kind, itemKey) => progressFor(kind, itemKey)?.completed ?? false,
      }),
    [logs, tab, progressFor],
  );

  const sections = useMemo<HistoryDateSection[]>(
    () =>
      groupLogsByDate(filteredLogs, streak.now, locale).map((group) => ({
        dateKey: group.dateKey,
        label: group.label,
        data: group.items,
      })),
    [filteredLogs, streak.now, locale],
  );

  const handleRefresh = useCallback(async () => {
    if (pendingCount > 0) {
      await flushPending();
    }
    await refreshHistory();
  }, [pendingCount, flushPending, refreshHistory]);

  const handleOpenChapter = useCallback(
    (route: ChapterRouteParams) => {
      router.push({
        pathname: "/chapter/[book]/[chapter]",
        params: { book: route.book, chapter: route.chapter },
      });
    },
    [router],
  );

  const handleOpenRoute = useCallback(
    (route: MobileHistoryRoute) => {
      switch (route.kind) {
        case "chapter":
          router.push({
            pathname: "/chapter/[book]/[chapter]",
            params: { book: route.book, chapter: route.chapter },
          });
          return;
        case "mood":
          router.push({
            pathname: "/mood/[slug]",
            params: { slug: route.slug },
          });
          return;
        default: {
          const _exhaustive: never = route;
          return _exhaustive;
        }
      }
    },
    [router],
  );

  const handleToggleCompleted = useCallback(
    (log: ReadingLog) => {
      const current = progressFor(log.kind, log.itemKey)?.completed ?? false;
      void toggleCompleted({
        kind: log.kind,
        itemKey: log.itemKey,
        bookSlug: log.bookSlug,
        chapter: log.chapter,
        title: log.title,
        subtitle: log.subtitle,
        completed: !current,
      });
    },
    [progressFor, toggleCompleted],
  );

  const handleDeleteLog = useCallback(
    (logId: string) => {
      void deleteLog(logId);
    },
    [deleteLog],
  );

  const handleConfirmClearAll = useCallback(() => {
    setConfirmClear(false);
    void clearAllHistory();
  }, [clearAllHistory]);

  const headerTop = (
    <View style={styles.header}>
      <View style={styles.headerTextCol}>
        <Text style={[styles.kicker, { color: palette.accent }]}>{t.history.kicker}</Text>
        <Text style={[styles.heading, { color: palette.ink }]}>{t.history.heading}</Text>
      </View>

      {initialized && user ? (
        <Pressable
          onPress={() => void handleRefresh()}
          disabled={syncing}
          accessibilityRole="button"
          accessibilityLabel={syncing ? t.history.syncing : t.history.refresh}
          style={({ pressed }) => [
            styles.refreshBtn,
            { backgroundColor: palette.card, borderColor: palette.rule },
            pressed && styles.pressed,
            syncing && styles.disabled,
          ]}
        >
          <RefreshCw size={13} color={palette.muted} />
          <Text style={[styles.refreshText, { color: palette.muted }]}>
            {syncing ? t.history.syncing : t.history.refresh}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );

  const banners = (
    <>
      {initialized && !user ? (
        <View style={[styles.guestBanner, { backgroundColor: palette.side }]}>
          <Text style={[styles.guestText, { color: palette.ink }]}>
            {t.history.guestBannerBefore}
            <Text style={styles.guestBold}>{t.history.guestBannerBold}</Text>
            {t.history.guestBannerAfter}
          </Text>
          <Button
            label={t.history.signInBtn}
            variant="primary"
            size="sm"
            haptic
            onPress={() => router.navigate("/(tabs)/account")}
          />
        </View>
      ) : null}

      {syncErrorMessage ? (
        <View
          accessibilityRole="alert"
          style={[
            styles.errorBanner,
            { backgroundColor: palette.card, borderColor: palette.thap },
          ]}
        >
          <Text style={[styles.errorText, { color: palette.thap }]}>{syncErrorMessage}</Text>
        </View>
      ) : null}

      {pendingCount > 0 ? (
        <View
          style={[
            styles.pendingBanner,
            { backgroundColor: palette.side, borderColor: palette.rule },
          ]}
        >
          <View style={styles.pendingMeta}>
            <CloudUpload size={15} color={palette.accent} />
            <Text style={[styles.pendingText, { color: palette.ink }]}>
              {formatPendingOutboxNotice(pendingCount, locale)}
            </Text>
          </View>
          {user ? (
            <Pressable
              onPress={() => void flushPending()}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={t.history.refresh}
              style={({ pressed }) => [styles.pendingRetry, pressed && styles.pressed]}
            >
              <Text style={[styles.pendingRetryText, { color: palette.accent }]}>
                {syncing ? t.history.syncing : t.history.refresh}
              </Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </>
  );

  if (!hydrated) {
    return (
      <Screen scroll>
        {headerTop}
        {banners}
        <HistorySkeleton />
      </Screen>
    );
  }

  const renderSectionHeader = ({
    section,
  }: {
    section: SectionListData<ReadingLog, HistoryDateSection>;
  }) => (
    <View style={styles.dateHeader}>
      <Text style={[styles.dateTitle, { color: palette.ink }]}>{section.label}</Text>
      <Text style={[styles.dateCount, { color: palette.muted }]}>
        {t.history.itemsCount(section.data.length)}
      </Text>
    </View>
  );

  const listHeader = (
    <View>
      {headerTop}
      {banners}

      {latestChapter && continueModel ? (
        <ContinueReadingCard
          latest={latestChapter}
          model={continueModel}
          onOpenChapter={handleOpenChapter}
        />
      ) : null}

      <HistoryStatsRow
        chaptersRead={stats.chaptersRead}
        streakDays={streak.state.days}
        chaptersCompleted={stats.chaptersCompleted}
      />

      <HistoryFilterBar
        activeTab={tab}
        onSelectTab={setTab}
        counts={tabCounts}
        canClear={logs.length > 0 || progress.length > 0}
        confirmClear={confirmClear}
        onRequestClear={() => setConfirmClear(true)}
        onConfirmClear={handleConfirmClearAll}
        onCancelClear={() => setConfirmClear(false)}
      />
    </View>
  );

  const emptyComponent =
    logs.length === 0 ? (
      <Card padding="lg" style={styles.emptyCard}>
        <View style={[styles.emptyIconWrap, { backgroundColor: palette.side }]}>
          <Clock size={22} color={palette.accent} />
        </View>
        <Text style={[styles.emptyTitle, { color: palette.ink }]}>{t.history.emptyAll}</Text>
        <Text style={[styles.emptyDesc, { color: palette.muted }]}>{t.history.emptyDesc}</Text>
        <View style={styles.emptyActions}>
          <Button
            label={t.history.startGenesisCta}
            variant="primary"
            size="md"
            haptic
            onPress={() => handleOpenChapter(resolveGenesisStartRoute(locale))}
          />
          <Button
            label={t.history.browseMoodsCta}
            variant="secondary"
            size="md"
            haptic
            onPress={() => router.navigate("/(tabs)/moods")}
          />
        </View>
      </Card>
    ) : (
      <View style={styles.emptyFilteredWrap}>
        <EmptyState
          icon={<Clock size={22} color={palette.accent} />}
          title={t.history.emptyFiltered}
          description={t.history.emptyDesc}
          actionLabel={t.history.tabAll}
          onAction={() => setTab("tat-ca")}
        />
      </View>
    );

  return (
    <Screen padded={false}>
      <SectionList<ReadingLog, HistoryDateSection>
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={syncing}
            onRefresh={() => void handleRefresh()}
            tintColor={palette.accent}
            colors={[palette.accent]}
          />
        }
        ListHeaderComponent={listHeader}
        renderSectionHeader={renderSectionHeader}
        renderItem={({ item, section }) => {
          const display = resolveHistoryLogDisplay({
            log: item,
            tocBooks,
            moodMetaBySlug,
            locale,
          });
          const isCompleted = progressFor(item.kind, item.itemKey)?.completed ?? false;
          return (
            <HistoryLogRow
              log={item}
              display={display}
              dateLabel={section.label}
              isCompleted={isCompleted}
              onOpen={handleOpenRoute}
              onToggleCompleted={handleToggleCompleted}
              onDelete={handleDeleteLog}
            />
          );
        }}
        ListEmptyComponent={emptyComponent}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SPACING.pageGutter,
    paddingBottom: SPACING.xxl,
  },
  header: {
    paddingTop: SPACING.md,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  headerTextCol: {
    flex: 1,
  },
  kicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  heading: {
    marginTop: 4,
    fontFamily: UI_FONT_FAMILIES.native.light,
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.3,
  },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  refreshText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  guestBanner: {
    marginTop: SPACING.md,
    padding: SPACING.md,
    borderRadius: RADII.lg,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  guestText: {
    flex: 1,
    minWidth: 180,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12.5,
    lineHeight: 19,
  },
  guestBold: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
  },
  errorBanner: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: 1,
  },
  errorText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12.5,
    lineHeight: 18,
  },
  pendingBanner: {
    marginTop: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  pendingMeta: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  pendingText: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  pendingRetry: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  pendingRetryText: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
  },
  dateHeader: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xs,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  dateTitle: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 16,
    lineHeight: 22,
  },
  dateCount: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  emptyCard: {
    marginTop: SPACING.lg,
    alignItems: "center",
  },
  emptyIconWrap: {
    width: 48,
    height: 48,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },
  emptyTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 16,
    textAlign: "center",
  },
  emptyDesc: {
    marginTop: SPACING.xs,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
  },
  emptyActions: {
    marginTop: SPACING.md,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: SPACING.xs,
  },
  emptyFilteredWrap: {
    marginTop: SPACING.lg,
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
});
