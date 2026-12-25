import type { ChapterView } from "@moingaymotdoan/core/content";
import { flameFor, isMilestone, nextMilestone } from "@moingaymotdoan/core/streak";
import { ArrowRight, Share2 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale } from "../../providers/LocaleProvider";
import { useStreak } from "../../providers/StreakProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { ShareStreakSheet } from "../../components/share/ShareStreakSheet";
import { BottomSheetModal } from "../ui/BottomSheetModal";
import { Button } from "../ui/Button";
import { FlameView } from "../ui/FlameView";

export type DoneSheetProps = {
  visible: boolean;
  onClose: () => void;
  next: ChapterView["next"];
  onOpenChapter: (bookSlug: string, chapter: number) => void;
};

/**
 * Celebration sheet opened automatically on the day's first completed đoạn:
 * shows the igniting flame, streak days, milestone progress, Share action (`ShareStreakSheet`),
 * and CTA to continue to the next đoạn.
 */
export function DoneSheet({ visible, onClose, next, onOpenChapter }: DoneSheetProps) {
  const { palette, isDark } = useTheme();
  const { locale, t } = useLocale();
  const streak = useStreak();

  const days = Math.max(1, streak.state.days);
  const currentFlame = flameFor(days);
  const upcoming = nextMilestone(days);
  const earnedMilestone = isMilestone(days);

  const [shareOpen, setShareOpen] = useState(false);
  const [shareDays, setShareDays] = useState(days);
  const shareTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (shareTimerRef.current !== null) clearTimeout(shareTimerRef.current);
    };
  }, []);

  const handleOpenShare = () => {
    setShareDays(days);
    onClose();
    // Wait briefly for the DoneSheet modal dismissal animation before presenting ShareStreakSheet (iOS Modal safety).
    if (shareTimerRef.current !== null) clearTimeout(shareTimerRef.current);
    shareTimerRef.current = setTimeout(() => {
      setShareOpen(true);
    }, 220);
  };

  const handleOpenNext = () => {
    if (!next) return;
    onClose();
    onOpenChapter(next.book.slug, next.number);
  };

  const badgeTextColor = isDark ? palette.paper : palette.card;
  const progressPercent = upcoming
    ? Math.min(100, Math.max(4, Math.round((days / upcoming.flame.at) * 100)))
    : 100;

  return (
    <>
      <BottomSheetModal visible={visible} onClose={onClose} title={t.streak.sheetLabel}>
        <View style={styles.hero}>
          <FlameView kind={currentFlame.kind} mode="ignite" size={96} />
          <View style={styles.daysLine}>
            <Text style={[styles.daysCount, { color: palette.ink }]}>{days}</Text>
            <Text style={[styles.daysLabel, { color: palette.muted }]}>
              {t.streak.daysLabel(days)}
            </Text>
          </View>
          <Text style={[styles.doneTitle, { color: palette.ink }]}>{t.streak.doneTitle}</Text>
          <Text style={[styles.doneBody, { color: palette.muted }]}>
            {t.streak.doneBody(days)}
          </Text>
          {earnedMilestone ? (
            <View style={[styles.milestonePill, { backgroundColor: palette.accent }]}>
              <Text style={[styles.milestonePillText, { color: badgeTextColor }]}>
                {t.streak.milestoneBadge(currentFlame.name[locale])}
              </Text>
            </View>
          ) : null}
        </View>

        {upcoming ? (
          <View
            style={[
              styles.milestoneCard,
              { backgroundColor: palette.card, borderColor: palette.rule },
            ]}
          >
            <View style={[styles.nextFlameBadge, { backgroundColor: palette.side }]}>
              <FlameView kind={upcoming.flame.kind} mode="out" size={34} />
            </View>
            <View style={styles.milestoneBody}>
              <View style={styles.milestoneRow}>
                <Text
                  numberOfLines={1}
                  style={[styles.milestoneTitle, { color: palette.ink }]}
                >
                  {t.streak.nextMilestone(upcoming.flame.at, upcoming.flame.name[locale])}
                </Text>
                <Text style={[styles.milestoneRatio, { color: palette.muted }]}>
                  {`${days} / ${upcoming.flame.at}`}
                </Text>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: palette.rule }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: palette.accent,
                      width: `${progressPercent}%`,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.daysLeft, { color: palette.muted }]}>
                {t.streak.daysLeft(upcoming.left)}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={[styles.allFlames, { color: palette.muted }]}>
            {t.streak.allFlames}
          </Text>
        )}

        <View style={styles.actions}>
          <Button
            label={t.streak.share(days)}
            variant="secondary"
            fullWidth
            haptic
            icon={<Share2 size={16} color={palette.accent} />}
            onPress={handleOpenShare}
          />
          {next ? (
            <Button
              label={t.streak.sheetNext(next.book.name, next.number)}
              variant="primary"
              size="lg"
              fullWidth
              haptic
              trailingIcon={<ArrowRight size={17} color={badgeTextColor} />}
              onPress={handleOpenNext}
            />
          ) : null}
          <Button
            label={t.streak.sheetStay}
            variant={next ? "ghost" : "primary"}
            size={next ? "md" : "lg"}
            fullWidth
            onPress={onClose}
          />
        </View>
      </BottomSheetModal>

      <ShareStreakSheet
        visible={shareOpen}
        onClose={() => setShareOpen(false)}
        days={shareDays}
      />
    </>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  daysLine: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: SPACING.xs,
    marginTop: SPACING.xs,
  },
  daysCount: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 44,
    lineHeight: 50,
    fontVariant: ["tabular-nums"],
  },
  daysLabel: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 15,
  },
  doneTitle: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 15,
    marginTop: SPACING.xs,
    textAlign: "center",
  },
  doneBody: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: SPACING.xxs,
    textAlign: "center",
  },
  milestonePill: {
    marginTop: SPACING.sm,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
  },
  milestonePillText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  milestoneCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.sm,
    marginBottom: SPACING.md,
  },
  nextFlameBadge: {
    width: 48,
    height: 48,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  milestoneBody: {
    flex: 1,
    gap: 6,
  },
  milestoneRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
  },
  milestoneTitle: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  milestoneRatio: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    fontVariant: ["tabular-nums"],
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
  daysLeft: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  allFlames: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: SPACING.md,
  },
  actions: {
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
});
