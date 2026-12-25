import { bookFromAnySlug } from "@moingaymotdoan/core/content";
import { SHORT_READINGS } from "@moingaymotdoan/core/reader";
import {
  flameFor,
  isMilestone,
  nextMilestone,
  type StreakState,
} from "@moingaymotdoan/core/streak";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { getReadingFont, UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import { Bell, BellOff, ChevronRight, Share2 } from "lucide-react-native";
import { useMemo, useState, type ReactNode } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { useLocale, useStreak, useTheme } from "../../providers";
import { ShareStreakSheet } from "../share/ShareStreakSheet";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { FlameView } from "../ui/FlameView";
import {
  computeFlameMode,
  deviceReminderPlace,
  timeLeftUntilMidnight,
  withHexAlpha,
  type ChapterRouteParams,
} from "./home-helpers";
import { ReadingCalendar } from "./ReadingCalendar";

const SERIF = getReadingFont("source-serif").nativeFamily;

export type StreakCardNext = {
  target: ChapterRouteParams;
  label: string;
};

export type StreakCardProps = {
  next: StreakCardNext | null;
  children?: ReactNode;
};

/**
 * Daily reading streak card matching `apps/web/src/components/streak-card.tsx`:
 * Flame Lottie + day count + record, Continue Reading slot, ReadingCalendar,
 * all 4 streak states (Today, At Risk, Rescue, Done), and inline reminder row.
 */
export function StreakCard({ next, children }: StreakCardProps) {
  const router = useRouter();
  const { palette, isDark } = useTheme();
  const { locale, t } = useLocale();
  const streak = useStreak();
  const [shareOpen, setShareOpen] = useState(false);

  const place = useMemo(() => deviceReminderPlace(), []);

  if (!streak.ready) return null;

  const s = streak.state;
  const flame = flameFor(s.days);
  const flameMode = computeFlameMode(s, streak.atRisk);
  const left = timeLeftUntilMidnight(streak.now);
  const onAccentText = isDark ? palette.paper : palette.card;

  const openChapter = (target: ChapterRouteParams) => {
    router.push({
      pathname: "/chapter/[book]/[chapter]",
      params: { book: target.book, chapter: String(target.chapter) },
    });
  };

  const confirmRestart = () => {
    Alert.alert(t.streak.restartBtn, t.streak.recordKept(s.record), [
      { text: t.history.cancel, style: "cancel" },
      {
        text: t.streak.restartBtn,
        style: "destructive",
        onPress: () => {
          streak.restart();
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
        },
      },
    ]);
  };

  const renderStateBody = () => {
    if (s.kind === "rescue") {
      return (
        <RescueSection
          state={s}
          next={next}
          onOpenChapter={openChapter}
          onRest={() => {
            streak.rest();
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
          }}
          onRestart={confirmRestart}
        />
      );
    }

    if (s.kind === "done") {
      const nextMs = nextMilestone(s.days);
      const earned = isMilestone(s.days);
      const progressPct = nextMs
        ? Math.min(100, Math.round((s.days / nextMs.flame.at) * 100))
        : 100;

      return (
        <View style={styles.stateBlock}>
          <Text style={[styles.stateHeadline, { color: palette.ink }]}>{t.streak.doneTitle}</Text>

          {earned ? (
            <View style={[styles.milestonePill, { backgroundColor: palette.accent }]}>
              <Text style={[styles.milestonePillText, { color: onAccentText }]}>
                {t.streak.milestoneBadge(flame.name[locale])}
              </Text>
            </View>
          ) : null}

          {nextMs ? (
            <View
              style={[
                styles.milestoneCard,
                { borderColor: palette.rule, backgroundColor: palette.paper },
              ]}
            >
              <View style={[styles.smallFlameWrap, { backgroundColor: withHexAlpha(palette.rule, 0.7) }]}>
                <FlameView kind={nextMs.flame.kind} mode="out" size={34} />
              </View>
              <View style={styles.milestoneMeta}>
                <View style={styles.milestoneTopLine}>
                  <Text numberOfLines={1} style={[styles.milestoneTitle, { color: palette.ink }]}>
                    {t.streak.nextMilestone(nextMs.flame.at, nextMs.flame.name[locale])}
                  </Text>
                  <Text style={[styles.milestoneRatio, { color: palette.muted }]}>
                    {`${s.days} / ${nextMs.flame.at}`}
                  </Text>
                </View>
                <View style={[styles.progressTrack, { backgroundColor: palette.rule }]}>
                  <View
                    style={[
                      styles.progressFill,
                      { backgroundColor: palette.accent, width: `${progressPct}%` },
                    ]}
                  />
                </View>
                <Text style={[styles.milestoneSub, { color: palette.muted }]}>
                  {t.streak.daysLeft(nextMs.left)}
                </Text>
              </View>
            </View>
          ) : (
            <Text style={[styles.stateBody, { color: palette.muted }]}>{t.streak.allFlames}</Text>
          )}

          <Button
            label={t.streak.share(s.days)}
            variant="secondary"
            fullWidth
            haptic
            icon={<Share2 size={16} color={palette.accent} />}
            onPress={() => setShareOpen(true)}
          />
        </View>
      );
    }

    if (streak.atRisk) {
      return (
        <View style={styles.stateBlock}>
          <Text style={[styles.stateHeadline, { color: palette.ink }]}>
            {t.streak.atRiskTitle(s.days)}
          </Text>
          <Text style={[styles.countdownText, { color: palette.thap }]}>
            {t.streak.timeLeft(left.hours, left.minutes)}
          </Text>
          <ShortReadingsBox onOpenChapter={openChapter} />
        </View>
      );
    }

    return (
      <View style={styles.stateBlock}>
        <Text style={[styles.stateHeadline, { color: palette.ink }]}>
          {s.days > 0 ? t.streak.todayTitle : t.streak.startTitle}
        </Text>
        <Text style={[styles.stateBody, { color: palette.muted }]}>
          {s.days > 0 ? t.streak.todayBody(s.days) : t.streak.startBody}
        </Text>
      </View>
    );
  };

  return (
    <Card padding="lg" style={styles.card}>
      {/* Top flame medallion + day count */}
      <View style={styles.topRow}>
        <View style={[styles.flameCircle, { backgroundColor: withHexAlpha(palette.mark, 0.72) }]}>
          <FlameView kind={flame.kind} mode={flameMode} size={56} />
        </View>
        <View style={styles.countCol}>
          <View style={styles.countLine}>
            <Text style={[styles.daysNumber, { color: palette.ink }]}>{s.days}</Text>
            <Text style={[styles.daysUnit, { color: palette.muted }]}>
              {t.streak.daysLabel(s.days)}
            </Text>
          </View>
          {s.record > 0 ? (
            <Text style={[styles.recordText, { color: palette.muted }]}>
              {t.streak.record(s.record)}
            </Text>
          ) : null}
        </View>
      </View>

      {/* Continue Reading inner card slot */}
      {children}

      {/* Interactive Week / Month reading calendar */}
      <ReadingCalendar />

      {/* Current streak state messaging & actions */}
      {renderStateBody()}

      {/* Inline quick reminder status/link row */}
      <Pressable
        onPress={() => router.push("/settings")}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.reminderRow,
          { borderTopColor: palette.rule },
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.reminderLeft}>
          {streak.reminderEnabled ? (
            <Bell size={16} color={palette.accent} />
          ) : (
            <BellOff size={16} color={palette.muted} />
          )}
          <Text numberOfLines={1} style={[styles.reminderText, { color: palette.muted }]}>
            {streak.reminderEnabled
              ? `${t.streak.remindHourLabel(place)}: ${streak.remindHour}:00`
              : t.streak.remindMe(streak.remindHour, place)}
          </Text>
        </View>
        <ChevronRight size={16} color={palette.muted} />
      </Pressable>

      <ShareStreakSheet
        visible={shareOpen}
        onClose={() => setShareOpen(false)}
        days={s.days}
      />
    </Card>
  );
}

type RescueState = Extract<StreakState, { kind: "rescue" }>;

function RescueSection({
  state,
  next,
  onOpenChapter,
  onRest,
  onRestart,
}: {
  state: RescueState;
  next: StreakCardNext | null;
  onOpenChapter: (target: ChapterRouteParams) => void;
  onRest: () => void;
  onRestart: () => void;
}) {
  const { palette, isDark } = useTheme();
  const { t } = useLocale();
  const onAccentText = isDark ? palette.paper : palette.card;

  return (
    <View style={styles.stateBlock}>
      <View style={styles.rescueIntro}>
        <Text style={[styles.rescueTitle, { color: palette.ink }]}>{t.streak.rescueTitle}</Text>
        <Text style={[styles.stateBody, { color: palette.muted }]}>
          {t.streak.rescueBody(state.days)}
        </Text>
      </View>

      <View style={[styles.rekindleBox, { borderColor: palette.accent }]}>
        <View style={styles.rekindleHead}>
          <Text style={[styles.rekindleTitle, { color: palette.ink }]}>
            {t.streak.rekindleTitle}
          </Text>
          <View style={[styles.recommendedPill, { backgroundColor: palette.accent }]}>
            <Text style={[styles.recommendedText, { color: onAccentText }]}>
              {t.streak.recommended}
            </Text>
          </View>
        </View>

        <Text style={[styles.stateBody, { color: palette.muted }]}>
          {t.streak.rekindleBody(state.needed, state.days)}
        </Text>

        {next ? (
          <Button
            label={t.streak.readNext(next.label)}
            variant="primary"
            fullWidth
            haptic
            onPress={() => onOpenChapter(next.target)}
          />
        ) : null}

        <ShortReadingsBox onOpenChapter={onOpenChapter} />
      </View>

      {state.restAvailable ? (
        <Pressable
          onPress={onRest}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.restBtn,
            { borderColor: palette.rule, backgroundColor: palette.paper },
            pressed && styles.pressed,
          ]}
        >
          <Text style={[styles.restTitle, { color: palette.ink }]}>{t.streak.restTitle}</Text>
          <Text style={[styles.stateBody, { color: palette.muted }]}>
            {t.streak.restBody(state.days)}
          </Text>
        </Pressable>
      ) : null}

      <Text style={[styles.recordKept, { color: palette.muted }]}>
        {t.streak.recordKept(state.record)}
      </Text>

      <Pressable
        onPress={onRestart}
        accessibilityRole="button"
        style={({ pressed }) => [styles.restartBtn, pressed && styles.pressed]}
      >
        <Text style={[styles.restartText, { color: palette.muted }]}>{t.streak.restartBtn}</Text>
      </Pressable>
    </View>
  );
}

function ShortReadingsBox({
  onOpenChapter,
}: {
  onOpenChapter: (target: ChapterRouteParams) => void;
}) {
  const { palette } = useTheme();
  const { locale, t } = useLocale();
  const psalms = bookFromAnySlug("thi-thien", locale);
  if (!psalms) return null;

  return (
    <View
      style={[
        styles.shortBox,
        { borderColor: withHexAlpha(palette.accent, 0.55) },
      ]}
    >
      <Text style={[styles.shortKicker, { color: palette.accent }]}>{t.streak.shortTitle}</Text>
      <Text style={[styles.shortBody, { color: palette.ink }]}>{t.streak.shortBody}</Text>
      <View style={styles.shortGrid}>
        {SHORT_READINGS.map((r) => (
          <Pressable
            key={r.chapter}
            onPress={() => onOpenChapter({ book: psalms.slug, chapter: r.chapter })}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.shortTile,
              { backgroundColor: palette.side },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.shortName, { color: palette.ink }]}>
              {`${psalms.name} ${r.chapter}`}
            </Text>
            <Text style={[styles.shortMeta, { color: palette.muted }]}>
              {t.streak.shortMeta(r.verses, r.minutes)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.xl,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  flameCircle: {
    width: 78,
    height: 78,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  countCol: {
    flex: 1,
    minWidth: 0,
  },
  countLine: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: SPACING.xs,
  },
  daysNumber: {
    fontFamily: SERIF.semibold,
    fontSize: 38,
    lineHeight: 42,
  },
  daysUnit: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
  },
  recordText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    marginTop: 2,
  },
  stateBlock: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  stateHeadline: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 15,
    lineHeight: 22,
  },
  stateBody: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  countdownText: {
    fontFamily: SERIF.semibold,
    fontSize: 24,
    lineHeight: 30,
  },
  milestonePill: {
    alignSelf: "flex-start",
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
  },
  milestonePillText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  milestoneCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.sm,
  },
  smallFlameWrap: {
    width: 48,
    height: 48,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  milestoneMeta: {
    flex: 1,
    gap: 6,
  },
  milestoneTopLine: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: SPACING.xs,
  },
  milestoneTitle: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13.5,
  },
  milestoneRatio: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  progressTrack: {
    height: 7,
    borderRadius: RADII.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: RADII.pill,
  },
  milestoneSub: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  rescueIntro: {
    gap: 4,
  },
  rescueTitle: {
    fontFamily: SERIF.semibold,
    fontSize: 19,
    lineHeight: 25,
  },
  rekindleBox: {
    borderRadius: RADII.lg,
    borderWidth: 2,
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  rekindleHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
  },
  rekindleTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 15,
  },
  recommendedPill: {
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.xs + 2,
    paddingVertical: 3,
  },
  recommendedText: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 11,
  },
  restBtn: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
    gap: 4,
  },
  restTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 15,
  },
  recordKept: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    textAlign: "center",
  },
  restartBtn: {
    minHeight: SPACING.touchMin,
    alignItems: "center",
    justifyContent: "center",
  },
  restartText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    textDecorationLine: "underline",
  },
  shortBox: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.sm,
    gap: 4,
  },
  shortKicker: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  shortBody: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
  },
  shortGrid: {
    flexDirection: "row",
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  shortTile: {
    flex: 1,
    minHeight: SPACING.touchMin,
    borderRadius: RADII.md,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    justifyContent: "center",
  },
  shortName: {
    fontFamily: SERIF.semibold,
    fontSize: 15,
  },
  shortMeta: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11.5,
    marginTop: 2,
  },
  reminderRow: {
    marginTop: SPACING.md,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 36,
    gap: SPACING.xs,
  },
  reminderLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  reminderText: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.78,
  },
});
