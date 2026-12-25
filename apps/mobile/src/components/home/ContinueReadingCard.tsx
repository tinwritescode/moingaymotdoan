import type { TocBook } from "@moingaymotdoan/core/content";
import { formatDateTime } from "@moingaymotdoan/core/history";
import { findNextChapter, resolveChapterDisplay } from "@moingaymotdoan/core/reader";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAuth, useHistory, useLocale, useStreak, useTheme } from "../../providers";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { ProgressRing } from "../ui/ProgressRing";
import { Skeleton } from "../ui/Skeleton";
import { WeeklyDots } from "../ui/WeeklyDots";
import {
  computeBookPercent,
  computeContinueActions,
  parseChapterHref,
  type ChapterRouteParams,
} from "./home-helpers";
import { StreakCard } from "./StreakCard";

export type ContinueReadingCardProps = {
  toc: TocBook[];
};

/**
 * Continue Reading card + StreakCard + 3 quiet stats cards + guest sync prompt.
 * Mirrors `apps/web/src/components/continue-reading.tsx`.
 */
export function ContinueReadingCard({ toc }: ContinueReadingCardProps) {
  const router = useRouter();
  const { palette, font } = useTheme();
  const { locale, t } = useLocale();
  const auth = useAuth();
  const { hydrated, syncing, latestChapter, stats, bookSummary } = useHistory();
  const streak = useStreak();

  const latestDisplay = useMemo(() => {
    if (!latestChapter) return null;
    return resolveChapterDisplay(
      toc,
      latestChapter.bookSlug,
      latestChapter.chapter,
      latestChapter.subtitle,
      latestChapter.title,
      locale,
    );
  }, [toc, latestChapter, locale]);

  const nextChapter = useMemo(() => {
    if (!latestChapter) return null;
    return findNextChapter(toc, latestChapter.bookSlug, latestChapter.chapter, locale);
  }, [toc, latestChapter, locale]);

  const actions = useMemo(() => {
    if (!latestChapter) return null;
    return computeContinueActions({
      latestBookSlug: latestChapter.bookSlug,
      latestChapter: latestChapter.chapter,
      completed: latestChapter.completed,
      display: latestDisplay,
      next: nextChapter,
      t,
    });
  }, [latestChapter, latestDisplay, nextChapter, t]);

  const bookPercent = useMemo(() => {
    if (!latestChapter?.bookSlug || !latestDisplay || latestDisplay.totalChapters === 0) return 0;
    const read = bookSummary(latestChapter.bookSlug)?.read ?? 1;
    return computeBookPercent(read, latestDisplay.totalChapters);
  }, [latestChapter, latestDisplay, bookSummary]);

  const nextTarget = useMemo(() => {
    if (!nextChapter) return null;
    const parsed = parseChapterHref(nextChapter.href);
    return parsed ? { target: parsed, label: nextChapter.label } : null;
  }, [nextChapter]);

  const settled = hydrated && auth.initialized && !syncing;

  const openChapter = (target: ChapterRouteParams) => {
    router.push({
      pathname: "/chapter/[book]/[chapter]",
      params: { book: target.book, chapter: String(target.chapter) },
    });
  };

  if (!hydrated || !latestChapter) {
    if (!settled) return <ContinueSkeleton />;
    return null;
  }

  return (
    <View style={styles.root}>
      <StreakCard next={nextTarget}>
        <View
          style={[
            styles.innerCard,
            { borderColor: palette.rule, backgroundColor: palette.paper },
          ]}
        >
          <View style={styles.innerTop}>
            <ProgressRing radius={28} percent={bookPercent}>
              <Text style={[styles.ringPercent, { color: palette.ink }]}>{`${bookPercent}%`}</Text>
            </ProgressRing>

            <View style={styles.innerTextCol}>
              <Text numberOfLines={1} style={[styles.continueKicker, { color: palette.accent }]}>
                {t.continueReading.heading(formatDateTime(latestChapter.lastReadAt, locale))}
              </Text>
              <Text numberOfLines={1} style={[styles.chapterSub, { color: palette.ink }]}>
                {latestDisplay?.subtitle ?? latestChapter.subtitle}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.chapterTitle,
                  { color: palette.muted, fontFamily: font.nativeFamily.regular },
                ]}
              >
                {latestDisplay?.title ?? latestChapter.title}
              </Text>
            </View>
          </View>

          {actions ? (
            <View style={styles.ctaRow}>
              <Button
                label={actions.primary.label}
                variant="primary"
                haptic
                onPress={() => openChapter(actions.primary.target)}
                style={styles.ctaBtn}
              />
              {actions.secondary ? (
                <Button
                  label={actions.secondary.label}
                  variant="secondary"
                  onPress={() => openChapter(actions.secondary!.target)}
                  style={styles.ctaBtn}
                />
              ) : null}
            </View>
          ) : null}
        </View>
      </StreakCard>

      {/* 3 quiet stats cards tapping to History */}
      <View
        accessibilityLabel={t.continueReading.statsAriaLabel}
        style={styles.statsRow}
      >
        <Card
          padding="sm"
          onPress={() => router.push("/(tabs)/history")}
          style={styles.statCard}
        >
          <Text style={[styles.statNumber, { color: palette.ink }]}>{stats.chaptersRead}</Text>
          <Text numberOfLines={2} style={[styles.statLabel, { color: palette.muted }]}>
            {t.continueReading.chaptersRead(stats.chaptersRead)}
          </Text>
        </Card>

        <Card
          padding="sm"
          onPress={() => router.push("/(tabs)/history")}
          style={styles.statCard}
        >
          <Text style={[styles.statNumber, { color: palette.ink }]}>{streak.state.days}</Text>
          <Text numberOfLines={1} style={[styles.statLabel, { color: palette.muted }]}>
            {t.continueReading.dayStreak}
          </Text>
          <WeeklyDots dotSize={6} style={styles.statDots} />
        </Card>

        <Card
          padding="sm"
          onPress={() => router.push("/(tabs)/history")}
          style={styles.statCard}
        >
          <Text style={[styles.statNumber, { color: palette.ink }]}>{stats.booksOpened}</Text>
          <Text numberOfLines={2} style={[styles.statLabel, { color: palette.muted }]}>
            {t.continueReading.booksOpened(stats.booksOpened)}
          </Text>
        </Card>
      </View>

      {/* Guest local-only sync prompt */}
      {auth.initialized && !auth.user ? (
        <Pressable
          onPress={() => router.push("/(tabs)/account")}
          accessibilityRole="link"
          style={({ pressed }) => [styles.guestPrompt, pressed && styles.pressed]}
        >
          <Text style={[styles.guestText, { color: palette.muted }]}>
            {`${t.continueReading.localOnlyPrefix} · `}
            <Text style={[styles.guestLink, { color: palette.accent }]}>
              {t.continueReading.signInToSync}
            </Text>
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function ContinueSkeleton() {
  const { palette } = useTheme();
  return (
    <View style={styles.root}>
      <Card padding="lg" style={styles.skeletonCard}>
        <View style={styles.skeletonTop}>
          <Skeleton width={74} height={74} radius={RADII.pill} />
          <View style={styles.skeletonLines}>
            <Skeleton width={96} height={26} />
            <Skeleton width={76} height={12} />
          </View>
        </View>
        <View style={[styles.innerCard, { borderColor: palette.rule }]}>
          <View style={styles.innerTop}>
            <Skeleton width={64} height={64} radius={RADII.pill} />
            <View style={styles.skeletonLines}>
              <Skeleton width="80%" height={12} />
              <Skeleton width="60%" height={18} />
              <Skeleton width="72%" height={13} />
            </View>
          </View>
          <Skeleton width={160} height={42} radius={RADII.pill} style={styles.skeletonCta} />
        </View>
      </Card>
      <View style={styles.statsRow}>
        <Skeleton height={82} radius={RADII.lg} style={styles.statCard} />
        <Skeleton height={82} radius={RADII.lg} style={styles.statCard} />
        <Skeleton height={82} radius={RADII.lg} style={styles.statCard} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: SPACING.xs + 2,
  },
  innerCard: {
    marginTop: SPACING.md,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  innerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  ringPercent: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  innerTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  continueKicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 11.5,
  },
  chapterSub: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 18,
    lineHeight: 23,
  },
  chapterTitle: {
    fontSize: 14,
    lineHeight: 19,
  },
  ctaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
  },
  ctaBtn: {
    flexGrow: 1,
  },
  statsRow: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  statCard: {
    flex: 1,
  },
  statNumber: {
    fontFamily: UI_FONT_FAMILIES.native.light,
    fontSize: 24,
    lineHeight: 28,
  },
  statLabel: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11.5,
    lineHeight: 15,
    marginTop: 4,
  },
  statDots: {
    marginTop: 6,
  },
  guestPrompt: {
    paddingHorizontal: SPACING.xxs,
    paddingVertical: 2,
  },
  guestText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  guestLink: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    textDecorationLine: "underline",
  },
  skeletonCard: {
    borderRadius: RADII.xl,
  },
  skeletonTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  skeletonLines: {
    flex: 1,
    gap: SPACING.xs,
  },
  skeletonCta: {
    marginTop: SPACING.xs,
  },
  pressed: {
    opacity: 0.72,
  },
});
