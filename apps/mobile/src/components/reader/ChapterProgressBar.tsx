import { canonicalBookSlug, type ChapterView } from "@moingaymotdoan/core/content";
import { chapterItemKey } from "@moingaymotdoan/core/history";
import { AUTO_COMPLETE_MS, VISIT_SETTLE_MS } from "@moingaymotdoan/core/reader";
import * as Haptics from "expo-haptics";
import { ArrowLeft, ArrowRight } from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useHistory } from "../../providers/HistoryProvider";
import { useLocale } from "../../providers/LocaleProvider";
import { useTheme } from "../../providers/ThemeProvider";
import { ProgressRing } from "../ui/ProgressRing";
import { DoneSheet } from "./DoneSheet";
import {
  createAutoCompleteState,
  isFirstCompletionToday,
  onChapterChanged,
  onDwellElapsed,
  onManualToggle,
  onScrollPosition,
  type AutoCompleteState,
} from "./reader-helpers";

export type ChapterProgressBarProps = {
  view: ChapterView;
  scrollPct: number;
  reachedEnd: boolean;
  onOpenChapter: (bookSlug: string, chapter: number) => void;
};

/**
 * Chapter visit recorder + floating bottom progress pill:
 * - Records visit after `VISIT_SETTLE_MS` (500ms) using canonical VI book slug.
 * - Tracks live scroll progress with `ProgressRing` and `%`.
 * - Auto-completes once per visit when scroll reaches the bottom (>= 92% or short content)
 *   AND reader has stayed >= `AUTO_COMPLETE_MS` (30s); manual toggle settles the visit so
 *   an undo is never overridden.
 * - Opens `DoneSheet` automatically on the day's first completed đoạn.
 */
export function ChapterProgressBar({
  view,
  scrollPct,
  reachedEnd,
  onOpenChapter,
}: ChapterProgressBarProps) {
  const { palette, isDark } = useTheme();
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { hydrated, progress, progressFor, recordVisit, toggleCompleted } = useHistory();

  const canonicalSlug = useMemo(
    () => canonicalBookSlug(view.book.code) ?? view.book.slug,
    [view.book.code, view.book.slug],
  );
  const itemKey = useMemo(
    () => chapterItemKey(canonicalSlug, view.number),
    [canonicalSlug, view.number],
  );
  const entry = progressFor("chapter", itemKey);
  const completed = entry?.completed ?? false;

  const [sheetOpen, setSheetOpen] = useState(false);

  // Refs prevent stale closures inside the 30s auto-complete timer.
  const autoStateRef = useRef<AutoCompleteState>(createAutoCompleteState(itemKey));
  const hydratedRef = useRef(hydrated);
  hydratedRef.current = hydrated;
  const completedRef = useRef(completed);
  completedRef.current = completed;
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const viewRef = useRef(view);
  viewRef.current = view;

  // Record chapter reading visit after VISIT_SETTLE_MS (500ms).
  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      const current = viewRef.current;
      const cSlug = canonicalBookSlug(current.book.code) ?? current.book.slug;
      void recordVisit({
        kind: "chapter",
        itemKey: chapterItemKey(cSlug, current.number),
        bookSlug: cSlug,
        chapter: current.number,
        title: current.title,
        subtitle: `${current.book.name} ${current.number}`,
      });
    }, VISIT_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [hydrated, itemKey, recordVisit]);

  const setCompletion = useCallback(
    (done: boolean) => {
      const current = viewRef.current;
      const cSlug = canonicalBookSlug(current.book.code) ?? current.book.slug;
      if (done && isFirstCompletionToday(progressRef.current)) {
        setSheetOpen(true);
      }
      void toggleCompleted({
        kind: "chapter",
        itemKey: chapterItemKey(cSlug, current.number),
        bookSlug: cSlug,
        chapter: current.number,
        title: current.title,
        subtitle: `${current.book.name} ${current.number}`,
        completed: done,
      });
    },
    [toggleCompleted],
  );

  // Reset auto-complete state machine per chapter visit and arm the 30s dwell timer.
  useEffect(() => {
    autoStateRef.current = onChapterChanged(autoStateRef.current, itemKey);
    const timer = setTimeout(() => {
      const transition = onDwellElapsed(autoStateRef.current, {
        hydrated: hydratedRef.current,
        alreadyCompleted: completedRef.current,
      });
      autoStateRef.current = transition.state;
      if (transition.shouldAutoComplete) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setCompletion(true);
      }
    }, AUTO_COMPLETE_MS);
    return () => clearTimeout(timer);
  }, [itemKey, setCompletion]);

  // Evaluate auto-completion whenever scroll reaches end or history finishes hydrating.
  useEffect(() => {
    autoStateRef.current = onChapterChanged(autoStateRef.current, itemKey);
    const transition = onScrollPosition(
      autoStateRef.current,
      { percent: scrollPct, reachedEnd },
      { hydrated, alreadyCompleted: completed },
    );
    autoStateRef.current = transition.state;
    if (transition.shouldAutoComplete) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setCompletion(true);
    }
  }, [itemKey, scrollPct, reachedEnd, hydrated, completed, setCompletion]);

  const handleToggle = () => {
    autoStateRef.current = onManualToggle(autoStateRef.current);
    const nextDone = !completed;
    if (nextDone) {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else {
      void Haptics.selectionAsync().catch(() => {});
    }
    setCompletion(nextDone);
  };

  if (!hydrated) return null;

  const displayPercent = completed ? 100 : scrollPct;
  const primaryBtnText = isDark ? palette.paper : palette.card;
  const bottomOffset = Math.max(insets.bottom, SPACING.xs) + SPACING.xs;

  return (
    <>
      <View
        pointerEvents="box-none"
        style={[styles.overlay, { bottom: bottomOffset }]}
      >
        <View
          accessibilityLabel={t.chapter.progressRegionLabel}
          style={[
            styles.pill,
            {
              backgroundColor: palette.card,
              borderColor: palette.rule,
              shadowColor: palette.ink,
            },
          ]}
        >
          {/* Previous chapter */}
          <Pressable
            disabled={!view.prev}
            onPress={() => {
              if (!view.prev) return;
              void Haptics.selectionAsync().catch(() => {});
              onOpenChapter(view.prev.book.slug, view.prev.number);
            }}
            accessibilityRole="button"
            accessibilityLabel={
              view.prev ? t.chapter.prevChapterAria(view.prev.book.name, view.prev.number) : undefined
            }
            accessibilityState={{ disabled: !view.prev }}
            style={({ pressed }) => [
              styles.navBtn,
              !view.prev && styles.navDisabled,
              pressed && view.prev && styles.pressed,
            ]}
          >
            <ArrowLeft size={18} color={palette.muted} />
          </Pressable>

          {/* Progress ring + percentage */}
          <View style={styles.progressGroup}>
            <ProgressRing radius={11} percent={displayPercent} strokeWidth={3} />
            <Text style={[styles.percentText, { color: palette.muted }]}>
              {`${displayPercent}%`}
            </Text>
          </View>

          {/* Primary completion toggle */}
          <Pressable
            onPress={handleToggle}
            accessibilityRole="button"
            accessibilityState={{ selected: completed }}
            style={({ pressed }) => [
              styles.completeBtn,
              {
                backgroundColor: completed ? palette.side : palette.accent,
              },
              pressed && styles.completePressed,
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.completeText,
                { color: completed ? palette.accent : primaryBtnText },
              ]}
            >
              {completed ? t.chapter.completedLabel : t.chapter.markCompleteLabel}
            </Text>
          </Pressable>

          {/* Next chapter */}
          <Pressable
            disabled={!view.next}
            onPress={() => {
              if (!view.next) return;
              void Haptics.selectionAsync().catch(() => {});
              onOpenChapter(view.next.book.slug, view.next.number);
            }}
            accessibilityRole="button"
            accessibilityLabel={
              view.next ? t.chapter.nextChapterAria(view.next.book.name, view.next.number) : undefined
            }
            accessibilityState={{ disabled: !view.next }}
            style={({ pressed }) => [
              styles.navBtn,
              !view.next && styles.navDisabled,
              pressed && view.next && styles.pressed,
            ]}
          >
            <ArrowRight size={18} color={palette.muted} />
          </Pressable>
        </View>
      </View>

      <DoneSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        next={view.next}
        onOpenChapter={onOpenChapter}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    left: SPACING.sm,
    right: SPACING.sm,
    alignItems: "center",
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    padding: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    maxWidth: "100%",
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 14,
      },
      android: {
        elevation: 6,
      },
      default: {},
    }),
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  navDisabled: {
    opacity: 0.32,
  },
  progressGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingLeft: 2,
  },
  percentText: {
    minWidth: 34,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
    fontVariant: ["tabular-nums"],
  },
  completeBtn: {
    minHeight: 40,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 1,
  },
  completeText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.72,
  },
  completePressed: {
    opacity: 0.86,
    transform: [{ scale: 0.97 }],
  },
});
