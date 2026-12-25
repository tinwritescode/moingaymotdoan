import type { WorshipSlide } from "@moingaymotdoan/core/worship";
import * as Haptics from "expo-haptics";
import { useKeepAwake } from "expo-keep-awake";
import { StatusBar } from "expo-status-bar";
import { ChevronLeft, ChevronRight, X } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ListRenderItemInfo,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { slideBodyTypography } from "./worship-helpers";

/**
 * High-contrast dark projection stage colors (intentionally fixed black/ivory for church
 * sanctuary projection and OLED legibility regardless of the reader's daylight theme).
 */
const STAGE_COLORS = {
  background: "#0B0C0B",
  surface: "#171A18",
  border: "#2A2E2B",
  ivory: "#F7F4EC",
  ivoryMuted: "#B7B2A6",
  emphasis: "#E6D39A",
  badgeBg: "#1F2621",
  badgeText: "#C7DEC9",
} as const;

export type WorshipSlidesModalProps = {
  slides: readonly WorshipSlide[] | null;
  onClose: () => void;
};

/** Keeps the screen awake strictly while the presentation stage is mounted. */
function KeepAwakeGuard() {
  useKeepAwake("worship-slides-stage");
  return null;
}

export function WorshipSlidesModal({ slides, onClose }: WorshipSlidesModalProps) {
  const visible = slides !== null && slides.length > 0;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      {visible && slides ? <SlideStage slides={slides} onClose={onClose} /> : null}
    </Modal>
  );
}

function SlideStage({
  slides,
  onClose,
}: {
  slides: readonly WorshipSlide[];
  onClose: () => void;
}) {
  const { font } = useTheme();
  const { t } = useLocale();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const listRef = useRef<FlatList<WorshipSlide>>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [slides]);

  const goTo = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
      if (clamped === index) return;
      setIndex(clamped);
      void Haptics.selectionAsync().catch(() => {});
      listRef.current?.scrollToIndex({ index: clamped, animated: true });
    },
    [index, slides.length],
  );

  const handlePrev = useCallback(() => goTo(index - 1), [goTo, index]);
  const handleNext = useCallback(() => goTo(index + 1), [goTo, index]);

  const handleMomentumEnd = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (width <= 0) return;
      const next = Math.round(event.nativeEvent.contentOffset.x / width);
      const clamped = Math.max(0, Math.min(slides.length - 1, next));
      setIndex(clamped);
    },
    [width, slides.length],
  );

  const current = slides[index] ?? slides[0];

  const renderSlide = useCallback(
    ({ item }: ListRenderItemInfo<WorshipSlide>) => {
      const typo = slideBodyTypography(item.body);
      return (
        <View style={[styles.slidePage, { width }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.slideScrollContent}
          >
            <Pressable
              onPress={handleNext}
              accessibilityRole="button"
              accessibilityLabel={t.worship.slideNext}
              style={styles.slideTapArea}
            >
              <Text
                style={[
                  styles.slideBody,
                  {
                    fontFamily: item.emphasis
                      ? font.nativeFamily.semibold
                      : font.nativeFamily.regular,
                    fontSize: typo.fontSize,
                    lineHeight: typo.lineHeight,
                    color: item.emphasis ? STAGE_COLORS.emphasis : STAGE_COLORS.ivory,
                  },
                ]}
              >
                {item.body}
              </Text>
              {item.footer ? (
                <Text style={styles.slideFooter}>{item.footer}</Text>
              ) : null}
            </Pressable>
          </ScrollView>
        </View>
      );
    },
    [width, font, handleNext, t.worship.slideNext],
  );

  const getItemLayout = useCallback(
    (_: ArrayLike<WorshipSlide> | null | undefined, idx: number) => ({
      length: width,
      offset: width * idx,
      index: idx,
    }),
    [width],
  );

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: Math.max(insets.top, SPACING.md),
          paddingBottom: Math.max(insets.bottom, SPACING.md),
        },
      ]}
    >
      <KeepAwakeGuard />
      <StatusBar style="light" />

      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.badgePill}>
          <Text numberOfLines={1} style={styles.badgeText}>
            {current?.badge ?? ""}
          </Text>
        </View>
        <View style={styles.topRight}>
          <Text style={styles.counterText}>
            {t.worship.slideOf(index + 1, slides.length)}
          </Text>
          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.worship.slideClose}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}
          >
            <X size={18} color={STAGE_COLORS.ivory} />
          </Pressable>
        </View>
      </View>

      {/* Swipeable horizontal slides */}
      <FlatList
        ref={listRef}
        data={slides}
        keyExtractor={(_, idx) => `slide-${idx}`}
        renderItem={renderSlide}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        getItemLayout={getItemLayout}
        onMomentumScrollEnd={handleMomentumEnd}
        initialNumToRender={3}
        maxToRenderPerBatch={4}
        windowSize={5}
        style={styles.pager}
      />

      {/* Bottom navigation bar */}
      <View style={styles.bottomBar}>
        <Pressable
          onPress={handlePrev}
          disabled={index === 0}
          accessibilityRole="button"
          accessibilityLabel={t.worship.slidePrev}
          style={({ pressed }) => [
            styles.navBtn,
            index === 0 && styles.disabled,
            pressed && index > 0 && styles.pressed,
          ]}
        >
          <ChevronLeft size={18} color={STAGE_COLORS.ivory} />
          <Text style={styles.navBtnText}>{t.worship.slidePrev}</Text>
        </Pressable>

        <Pressable
          onPress={handleNext}
          disabled={index >= slides.length - 1}
          accessibilityRole="button"
          accessibilityLabel={t.worship.slideNext}
          style={({ pressed }) => [
            styles.navBtnPrimary,
            index >= slides.length - 1 && styles.disabled,
            pressed && index < slides.length - 1 && styles.pressed,
          ]}
        >
          <Text style={styles.navBtnPrimaryText}>{t.worship.slideNext}</Text>
          <ChevronRight size={18} color={STAGE_COLORS.background} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: STAGE_COLORS.background,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.pageGutter,
    paddingBottom: SPACING.sm,
  },
  badgePill: {
    flexShrink: 1,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    backgroundColor: STAGE_COLORS.badgeBg,
    borderWidth: 1,
    borderColor: STAGE_COLORS.border,
  },
  badgeText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
    color: STAGE_COLORS.badgeText,
  },
  topRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  counterText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
    color: STAGE_COLORS.ivoryMuted,
    fontVariant: ["tabular-nums"],
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    backgroundColor: STAGE_COLORS.surface,
    borderWidth: 1,
    borderColor: STAGE_COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pager: {
    flex: 1,
  },
  slidePage: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  slideScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: SPACING.lg,
  },
  slideTapArea: {
    alignItems: "center",
    justifyContent: "center",
  },
  slideBody: {
    textAlign: "center",
    width: "100%",
  },
  slideFooter: {
    marginTop: SPACING.lg,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    color: STAGE_COLORS.ivoryMuted,
    textAlign: "center",
  },
  bottomBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.pageGutter,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: STAGE_COLORS.border,
  },
  navBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xxs,
    minHeight: SPACING.touchMin,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: STAGE_COLORS.border,
    backgroundColor: STAGE_COLORS.surface,
    paddingHorizontal: SPACING.md,
  },
  navBtnText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
    color: STAGE_COLORS.ivory,
  },
  navBtnPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.xxs,
    minHeight: SPACING.touchMin,
    borderRadius: RADII.pill,
    backgroundColor: STAGE_COLORS.ivory,
    paddingHorizontal: SPACING.md,
  },
  navBtnPrimaryText: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 13,
    color: STAGE_COLORS.background,
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.35,
  },
});
