import { moodItemKey } from "@moingaymotdoan/core/history";
import type { MoodGroup, MoodSummary } from "@moingaymotdoan/core/moods";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { RefreshCw, SearchX } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  SectionList,
  StyleSheet,
  Text,
  View,
  type SectionListData,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import {
  ALL_MOOD_GROUP_ID,
  MoodBrowserHeader,
  MoodBrowserSkeleton,
  MoodCard,
  countMoodsByGroup,
  filterMoods,
  groupFilteredMoods,
  pickRandomMood,
  resolveSelectedGroupId,
} from "../../components/moods";
import { Button, Card, EmptyState, Screen } from "../../components/ui";
import { useContentClient, useHistory, useLocale, useTheme } from "../../providers";

type MoodListSection = {
  group: MoodGroup;
  index: number;
  data: MoodSummary[];
};

export default function MoodsTabScreen() {
  const router = useRouter();
  const { group: groupParam } = useLocalSearchParams<{ group?: string }>();
  const { palette } = useTheme();
  const { locale, t } = useLocale();
  const contentClient = useContentClient();
  const { hydrated, progressFor } = useHistory();

  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState<string>(ALL_MOOD_GROUP_ID);
  const listRef = useRef<SectionList<MoodSummary, MoodListSection> | null>(null);

  const moodIndexQuery = useQuery({
    queryKey: ["mood-index", locale],
    queryFn: () => contentClient.getMoodIndex(locale),
  });

  const index = moodIndexQuery.data;

  // Sync incoming `?group=` route param (e.g. from MoodDetail's group pill).
  useEffect(() => {
    if (!groupParam || !index) return;
    const raw = Array.isArray(groupParam) ? groupParam[0] : groupParam;
    setSelectedGroup(resolveSelectedGroupId(raw, index.groups, locale));
  }, [groupParam, index, locale]);

  // Translate selected group ID cleanly when switching VI <-> EN.
  const activeGroup = useMemo(
    () => (index ? resolveSelectedGroupId(selectedGroup, index.groups, locale) : ALL_MOOD_GROUP_ID),
    [index, selectedGroup, locale],
  );

  const isRead = useCallback(
    (slug: string) => hydrated && progressFor("mood", moodItemKey(slug)) !== undefined,
    [hydrated, progressFor],
  );

  const countsByGroup = useMemo(
    () => (index ? countMoodsByGroup(index.moods) : new Map<string, number>()),
    [index],
  );

  const quickLinks = useMemo(() => {
    if (!index) return [];
    const slugs = new Set(index.moods.map((m) => m.slug));
    return t.moods.quickShortcuts.filter((q) => slugs.has(q.slug));
  }, [index, t.moods.quickShortcuts]);

  const filteredMoods = useMemo(
    () => (index ? filterMoods(index.moods, { query: search, groupId: activeGroup }) : []),
    [index, search, activeGroup],
  );

  const sections = useMemo<MoodListSection[]>(() => {
    if (!index) return [];
    return groupFilteredMoods(index.groups, filteredMoods).map((sec, idx) => ({
      group: sec.group,
      index: idx,
      data: sec.moods,
    }));
  }, [index, filteredMoods]);

  const openMood = useCallback(
    (slug: string) => {
      router.push({ pathname: "/mood/[slug]", params: { slug } });
    },
    [router],
  );

  const handleRandom = useCallback(() => {
    if (!index) return;
    const pick = pickRandomMood({
      filtered: filteredMoods,
      all: index.moods,
      isRead,
    });
    if (!pick) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    openMood(pick.slug);
  }, [index, filteredMoods, isRead, openMood]);

  const handleResetFilter = useCallback(() => {
    setSearch("");
    setSelectedGroup(ALL_MOOD_GROUP_ID);
  }, []);

  const scrollToTop = useCallback(() => {
    const responder = listRef.current?.getScrollResponder();
    if (responder && "scrollTo" in responder && typeof responder.scrollTo === "function") {
      responder.scrollTo({ y: 0, animated: true });
    } else if (sections.length > 0 && sections[0].data.length > 0) {
      listRef.current?.scrollToLocation({
        sectionIndex: 0,
        itemIndex: 0,
        viewOffset: 0,
        animated: true,
      });
    }
  }, [sections]);

  if (moodIndexQuery.isPending) {
    return (
      <Screen scroll>
        <MoodBrowserSkeleton />
      </Screen>
    );
  }

  if (moodIndexQuery.isError || !index) {
    const errorMsg =
      moodIndexQuery.error instanceof Error
        ? moodIndexQuery.error.message
        : t.seo.moodsDescription;
    return (
      <Screen scroll>
        <View style={styles.errorWrap}>
          <EmptyState
            icon={<RefreshCw size={22} color={palette.accent} />}
            title={t.moods.heading}
            description={errorMsg}
            actionLabel={t.history.refresh}
            onAction={() => void moodIndexQuery.refetch()}
          />
        </View>
      </Screen>
    );
  }

  const renderSectionHeader = ({
    section,
  }: {
    section: SectionListData<MoodSummary, MoodListSection>;
  }) => (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionTitleLeft}>
          <Text style={[styles.sectionTitle, { color: palette.ink }]}>{section.group.name}</Text>
          <Text style={[styles.sectionCount, { color: palette.muted }]}>
            {t.moods.groupTopicsCount(section.data.length)}
          </Text>
        </View>
        {section.index > 0 ? (
          <Pressable
            onPress={scrollToTop}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.moods.backToTop}
          >
            <Text style={[styles.backToTop, { color: palette.muted }]}>{t.moods.backToTop}</Text>
          </Pressable>
        ) : null}
      </View>
      <Text style={[styles.sectionDesc, { color: palette.muted }]}>
        {section.group.description}
      </Text>
    </View>
  );

  return (
    <Screen padded={false}>
      <SectionList<MoodSummary, MoodListSection>
        ref={listRef}
        sections={sections}
        keyExtractor={(item) => item.slug}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <MoodBrowserHeader
            totalCount={index.moods.length}
            filteredCount={filteredMoods.length}
            search={search}
            onSearchChange={setSearch}
            selectedGroup={activeGroup}
            onSelectGroup={setSelectedGroup}
            onResetFilter={handleResetFilter}
            onRandom={handleRandom}
            onOpenMood={openMood}
            groups={index.groups}
            countsByGroup={countsByGroup}
            quickLinks={quickLinks}
          />
        }
        renderSectionHeader={renderSectionHeader}
        renderItem={({ item }) => (
          <MoodCard mood={item} isRead={isRead(item.slug)} onPress={openMood} />
        )}
        ListEmptyComponent={
          <Card padding="lg" style={styles.emptyCard}>
            <View style={[styles.emptyIconWrap, { backgroundColor: palette.side }]}>
              <SearchX size={22} color={palette.accent} />
            </View>
            <Text style={[styles.emptyTitle, { color: palette.ink }]}>
              {t.moods.emptyTitle(search)}
            </Text>
            <Text style={[styles.emptyHint, { color: palette.muted }]}>
              {`${t.moods.emptyHintPrefix} ${t.moods.emptyHintExamples.join(", ")} ${t.moods.emptyHintBookPrefix} ${t.moods.emptyHintBookExample}.`}
            </Text>
            <Button
              label={t.moods.resetAllBtn(index.moods.length)}
              onPress={handleResetFilter}
              variant="primary"
              haptic
              style={styles.emptyBtn}
            />
          </Card>
        }
        ListFooterComponent={
          <View
            style={[
              styles.aiNotice,
              { backgroundColor: palette.card, borderColor: palette.rule },
            ]}
          >
            <Text style={[styles.aiNoticeText, { color: palette.muted }]}>{t.aiNotice}</Text>
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SPACING.pageGutter,
    paddingBottom: SPACING.xxl,
  },
  errorWrap: {
    marginTop: SPACING.xl,
  },
  sectionHeader: {
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: SPACING.xs,
  },
  sectionTitleLeft: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: SPACING.xs,
  },
  sectionTitle: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 18,
    lineHeight: 24,
  },
  sectionCount: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  backToTop: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  sectionDesc: {
    marginTop: 3,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12.5,
    lineHeight: 18,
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
  emptyHint: {
    marginTop: SPACING.xs,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
  },
  emptyBtn: {
    marginTop: SPACING.md,
  },
  aiNotice: {
    marginTop: SPACING.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  aiNoticeText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
});
