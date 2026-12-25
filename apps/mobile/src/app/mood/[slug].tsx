import { moodItemKey } from "@moingaymotdoan/core/history";
import { VISIT_SETTLE_MS } from "@moingaymotdoan/core/reader";
import { useQuery } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, BookOpen, RefreshCw, Share2 } from "lucide-react-native";
import { useCallback, useEffect, useRef, type ComponentRef } from "react";
import { Platform, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import {
  MoodCard,
  MoodDetailSkeleton,
  MoodPassageCard,
  buildMoodSharePayload,
  resolveMoodSlugForLocale,
} from "../../components/moods";
import { Card, EmptyState, Screen } from "../../components/ui";
import { getContentBaseUrl } from "../../config/env";
import { useContentClient, useHistory, useLocale, useTheme } from "../../providers";

export default function MoodDetailScreen() {
  const router = useRouter();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { palette, font, scaleSpec } = useTheme();
  const { locale, t } = useLocale();
  const contentClient = useContentClient();
  const { hydrated, recordVisit } = useHistory();
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);

  const resolvedSlug = resolveMoodSlugForLocale(slug, locale);

  const moodQuery = useQuery({
    queryKey: ["mood", locale, resolvedSlug],
    queryFn: () => contentClient.getMood(resolvedSlug, locale),
    enabled: resolvedSlug.length > 0,
  });

  const mood = moodQuery.data;

  // Scroll back to top whenever navigating between prev/next moods.
  useEffect(() => {
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  }, [resolvedSlug]);

  // Automatically record mood visit after VISIT_SETTLE_MS (500ms), matching Web MoodVisitRecorder.
  const moodSlug = mood?.slug;
  const moodTitle = mood?.title;
  const moodGroupName = mood?.group.name;
  useEffect(() => {
    if (!hydrated || !moodSlug || !moodTitle || !moodGroupName) return;
    const canonicalSlug = moodItemKey(moodSlug);
    const timer = setTimeout(() => {
      void recordVisit({
        kind: "mood",
        itemKey: canonicalSlug,
        bookSlug: null,
        chapter: null,
        title: moodTitle,
        subtitle: moodGroupName,
      });
    }, VISIT_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [hydrated, moodSlug, moodTitle, moodGroupName, recordVisit]);

  const handleBack = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/moods");
    }
  }, [router]);

  const handleOpenGroup = useCallback(
    (groupId: string) => {
      router.navigate({ pathname: "/(tabs)/moods", params: { group: groupId } });
    },
    [router],
  );

  const handleShare = useCallback(async () => {
    if (!mood) return;
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const payload = buildMoodSharePayload(mood, locale, getContentBaseUrl());
    try {
      await Share.share(
        Platform.OS === "ios"
          ? { title: payload.title, message: payload.message, url: payload.url }
          : { title: payload.title, message: payload.message },
      );
    } catch {
      // Ignore canceled share sheets.
    }
  }, [mood, locale]);

  const handleOpenChapter = useCallback(
    (bookSlug: string, chapter: number) => {
      router.push({
        pathname: "/chapter/[book]/[chapter]",
        params: { book: bookSlug, chapter: String(chapter) },
      });
    },
    [router],
  );

  const handleOpenRelated = useCallback(
    (nextSlug: string) => {
      router.push({ pathname: "/mood/[slug]", params: { slug: nextSlug } });
    },
    [router],
  );

  const handleNavigateSibling = useCallback(
    (nextSlug: string) => {
      void Haptics.selectionAsync().catch(() => {});
      router.replace({ pathname: "/mood/[slug]", params: { slug: nextSlug } });
    },
    [router],
  );

  const topBar = (
    <View style={styles.topRow}>
      <Pressable
        onPress={handleBack}
        hitSlop={6}
        accessibilityRole="button"
        accessibilityLabel={t.moods.detail.backToAll}
        style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
      >
        <ArrowLeft size={16} color={palette.muted} />
        <Text style={[styles.backText, { color: palette.muted }]}>{t.moods.detail.backToAll}</Text>
      </Pressable>

      {mood ? (
        <Pressable
          onPress={() => void handleShare()}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={t.share.share}
          style={({ pressed }) => [
            styles.shareBtn,
            { backgroundColor: palette.card, borderColor: palette.rule },
            pressed && styles.pressed,
          ]}
        >
          <Share2 size={14} color={palette.accent} />
          <Text style={[styles.shareText, { color: palette.ink }]}>{t.share.share}</Text>
        </Pressable>
      ) : null}
    </View>
  );

  if (moodQuery.isPending) {
    return (
      <Screen scroll edges={["top", "left", "right", "bottom"]}>
        {topBar}
        <MoodDetailSkeleton />
      </Screen>
    );
  }

  if (moodQuery.isError) {
    const errorMsg =
      moodQuery.error instanceof Error ? moodQuery.error.message : t.notFound.description;
    return (
      <Screen scroll edges={["top", "left", "right", "bottom"]}>
        {topBar}
        <View style={styles.stateWrap}>
          <EmptyState
            icon={<RefreshCw size={22} color={palette.accent} />}
            title={t.moods.heading}
            description={errorMsg}
            actionLabel={t.history.refresh}
            onAction={() => void moodQuery.refetch()}
          />
        </View>
      </Screen>
    );
  }

  if (!mood) {
    return (
      <Screen scroll edges={["top", "left", "right", "bottom"]}>
        {topBar}
        <View style={styles.stateWrap}>
          <EmptyState
            icon={<BookOpen size={22} color={palette.accent} />}
            title={t.notFound.heading}
            description={t.notFound.description}
            actionLabel={t.moods.detail.backToAll}
            onAction={handleBack}
          />
        </View>
      </Screen>
    );
  }

  const prayerItalicStyle =
    font.nativeFamily.italic === font.nativeFamily.regular
      ? { fontFamily: font.nativeFamily.regular, fontStyle: "italic" as const }
      : { fontFamily: font.nativeFamily.italic };
  const prevMood = mood.prev;
  const nextMood = mood.next;

  return (
    <Screen padded={false} edges={["top", "left", "right", "bottom"]}>
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {topBar}

      <Pressable
        onPress={() => handleOpenGroup(mood.group.id)}
        accessibilityRole="button"
        accessibilityLabel={mood.group.name}
        style={({ pressed }) => [
          styles.groupPill,
          { backgroundColor: palette.side },
          pressed && styles.pressed,
        ]}
      >
        <Text style={[styles.groupPillText, { color: palette.accent }]}>{mood.group.name}</Text>
      </Pressable>

      <Text style={[styles.title, { color: palette.ink }]}>{mood.title}</Text>
      <Text style={[styles.prompt, { color: palette.muted }]}>{mood.prompt}</Text>

      <View style={[styles.introQuote, { borderLeftColor: palette.accent }]}>
        <Text
          style={[
            styles.introText,
            {
              color: palette.ink,
              fontFamily: font.nativeFamily.regular,
              fontSize: Math.max(15, scaleSpec.fontSize - 2),
              lineHeight: Math.max(26, scaleSpec.lineHeight - 6),
            },
          ]}
        >
          {mood.intro}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionKicker, { color: palette.accent }]}>
          {t.moods.detail.scriptureHeading(mood.passages.length)}
        </Text>
        <View style={styles.passagesList}>
          {mood.passages.map((passage, idx) => (
            <MoodPassageCard
              key={passage.ref.label}
              passage={passage}
              index={idx}
              total={mood.passages.length}
              onOpenChapter={handleOpenChapter}
            />
          ))}
        </View>
      </View>

      <Card tinted padding="lg" style={styles.prayerCard}>
        <Text style={[styles.sectionKicker, { color: palette.accent }]}>
          {t.moods.detail.prayerHeading}
        </Text>
        <Text
          style={[
            styles.prayerText,
            prayerItalicStyle,
            {
              color: palette.ink,
              fontSize: Math.max(16, scaleSpec.fontSize - 1),
              lineHeight: Math.max(28, scaleSpec.lineHeight - 4),
            },
          ]}
        >
          {mood.prayer}
        </Text>
      </Card>

      {mood.related.length > 0 ? (
        <View style={styles.section}>
          <Text style={[styles.relatedHeading, { color: palette.ink }]}>
            {t.moods.detail.relatedHeading}
          </Text>
          <View style={styles.relatedList}>
            {mood.related.map((related) => (
              <MoodCard key={related.slug} mood={related} onPress={handleOpenRelated} />
            ))}
          </View>
        </View>
      ) : null}

      <View
        accessibilityLabel={t.moods.detail.bottomNavLabel}
        style={[styles.bottomNav, { borderTopColor: palette.rule }]}
      >
        {prevMood ? (
          <Pressable
            onPress={() => handleNavigateSibling(prevMood.slug)}
            accessibilityRole="button"
            accessibilityLabel={prevMood.title}
            style={({ pressed }) => [
              styles.navPill,
              styles.prevPill,
              { backgroundColor: palette.card, borderColor: palette.rule },
              pressed && styles.pressed,
            ]}
          >
            <Text numberOfLines={1} style={[styles.prevText, { color: palette.muted }]}>
              {`← ${prevMood.title}`}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.navSpacer} />
        )}

        {nextMood ? (
          <Pressable
            onPress={() => handleNavigateSibling(nextMood.slug)}
            accessibilityRole="button"
            accessibilityLabel={nextMood.title}
            style={({ pressed }) => [
              styles.navPill,
              styles.nextPill,
              { backgroundColor: palette.side },
              pressed && styles.pressed,
            ]}
          >
            <Text numberOfLines={1} style={[styles.nextText, { color: palette.accent }]}>
              {`${nextMood.title} →`}
            </Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={[styles.aiNotice, { color: palette.muted }]}>{t.aiNotice}</Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.pageGutter,
    paddingBottom: SPACING.xxl,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: SPACING.touchMin,
    paddingRight: SPACING.sm,
  },
  backText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13.5,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  shareText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  stateWrap: {
    marginTop: SPACING.lg,
  },
  groupPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
  },
  groupPillText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  title: {
    marginTop: SPACING.sm,
    fontFamily: UI_FONT_FAMILIES.native.light,
    fontSize: 30,
    lineHeight: 37,
    letterSpacing: -0.4,
  },
  prompt: {
    marginTop: 6,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14.5,
    lineHeight: 22,
  },
  introQuote: {
    marginTop: SPACING.md + 4,
    borderLeftWidth: 3,
    paddingLeft: SPACING.md,
    paddingVertical: SPACING.xxs,
  },
  introText: {
    opacity: 0.94,
  },
  section: {
    marginTop: SPACING.xl,
  },
  sectionKicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12.5,
  },
  passagesList: {
    marginTop: SPACING.sm,
  },
  prayerCard: {
    marginTop: SPACING.md,
  },
  prayerText: {
    marginTop: SPACING.xs,
  },
  relatedHeading: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 18,
    lineHeight: 24,
  },
  relatedList: {
    marginTop: SPACING.sm,
  },
  bottomNav: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.lg,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  navPill: {
    flexShrink: 1,
    minHeight: SPACING.touchMin,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    justifyContent: "center",
    maxWidth: "48%",
  },
  prevPill: {
    borderWidth: 1,
  },
  nextPill: {},
  prevText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12.5,
  },
  nextText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12.5,
  },
  navSpacer: {
    flex: 1,
  },
  aiNotice: {
    marginTop: SPACING.lg,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
