import * as Haptics from "expo-haptics";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { PillTabBar, type PillTabItem } from "../ui";
import type { HistoryFilterTab } from "./history-helpers";

export type HistoryFilterBarProps = {
  activeTab: HistoryFilterTab;
  onSelectTab: (tab: HistoryFilterTab) => void;
  counts: Readonly<Record<HistoryFilterTab, number>>;
  canClear: boolean;
  confirmClear: boolean;
  onRequestClear: () => void;
  onConfirmClear: () => void;
  onCancelClear: () => void;
};

/** Filter pills (All / Bible / Moods / Completed) with 2-step inline Clear All confirmation. */
export function HistoryFilterBar({
  activeTab,
  onSelectTab,
  counts,
  canClear,
  confirmClear,
  onRequestClear,
  onConfirmClear,
  onCancelClear,
}: HistoryFilterBarProps) {
  const { palette, isDark } = useTheme();
  const { t } = useLocale();

  const items: readonly PillTabItem<HistoryFilterTab>[] = [
    { id: "tat-ca", label: t.history.tabAll, count: counts["tat-ca"] },
    { id: "chapter", label: t.history.tabBible, count: counts.chapter },
    { id: "mood", label: t.history.tabMoods, count: counts.mood },
    { id: "completed", label: t.history.tabCompleted, count: counts.completed },
  ];

  const handleSelect = (tab: HistoryFilterTab) => {
    void Haptics.selectionAsync().catch(() => {});
    onSelectTab(tab);
  };

  return (
    <View style={styles.root}>
      <PillTabBar
        items={items}
        activeId={activeTab}
        onSelect={handleSelect}
        style={styles.bar}
        contentContainerStyle={styles.barContent}
      />

      {canClear ? (
        <View style={styles.clearRow}>
          {confirmClear ? (
            <View style={styles.confirmGroup}>
              <Pressable
                onPress={() => {
                  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
                    () => {},
                  );
                  onConfirmClear();
                }}
                accessibilityRole="button"
                accessibilityLabel={t.history.confirmClear}
                style={({ pressed }) => [
                  styles.confirmBtn,
                  { backgroundColor: palette.thap },
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.confirmText,
                    { color: isDark ? palette.paper : palette.card },
                  ]}
                >
                  {t.history.confirmClear}
                </Text>
              </Pressable>

              <Pressable
                onPress={onCancelClear}
                accessibilityRole="button"
                accessibilityLabel={t.history.cancel}
                style={({ pressed }) => [
                  styles.cancelBtn,
                  { borderColor: palette.rule, backgroundColor: palette.card },
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.cancelText, { color: palette.muted }]}>
                  {t.history.cancel}
                </Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync().catch(() => {});
                onRequestClear();
              }}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={t.history.clearAll}
              style={({ pressed }) => [styles.clearTrigger, pressed && styles.pressed]}
            >
              <Text style={[styles.clearTriggerText, { color: palette.muted }]}>
                {t.history.clearAll}
              </Text>
            </Pressable>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    marginTop: SPACING.lg,
    gap: SPACING.xs,
  },
  bar: {
    marginHorizontal: -SPACING.pageGutter,
  },
  barContent: {
    paddingHorizontal: SPACING.pageGutter,
  },
  clearRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  clearTrigger: {
    minHeight: 36,
    paddingHorizontal: SPACING.xs,
    justifyContent: "center",
  },
  clearTriggerText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12.5,
  },
  confirmGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  confirmBtn: {
    minHeight: 36,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  confirmText: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12.5,
  },
  cancelBtn: {
    minHeight: 36,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12.5,
  },
  pressed: {
    opacity: 0.8,
  },
});
