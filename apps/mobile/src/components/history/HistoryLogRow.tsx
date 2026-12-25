import { formatTime, type ReadingLog } from "@moingaymotdoan/core/history";
import * as Haptics from "expo-haptics";
import { X } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { Card } from "../ui";
import type { MobileHistoryRoute, ResolvedHistoryLogDisplay } from "./history-helpers";

export type HistoryLogRowProps = {
  log: ReadingLog;
  display: ResolvedHistoryLogDisplay;
  dateLabel: string;
  isCompleted: boolean;
  onOpen: (route: MobileHistoryRoute) => void;
  onToggleCompleted: (log: ReadingLog) => void;
  onDelete: (logId: string) => void;
};

/** Single timeline entry in Reading History with time, localized labels, completion toggle, open, and delete. */
export function HistoryLogRow({
  log,
  display,
  dateLabel,
  isCompleted,
  onOpen,
  onToggleCompleted,
  onDelete,
}: HistoryLogRowProps) {
  const { palette, isDark, font } = useTheme();
  const { t } = useLocale();

  const subtitleLabel =
    log.kind === "chapter" ? display.subtitle : t.history.moodPrefix(display.subtitle);

  return (
    <Card padding="md" style={styles.card}>
      <Pressable
        onPress={() => onOpen(display.route)}
        accessibilityRole="button"
        accessibilityLabel={`${subtitleLabel}. ${display.title}`}
        style={({ pressed }) => pressed && styles.pressedSoft}
      >
        <View style={styles.metaRow}>
          <Text style={[styles.timeText, { color: palette.muted }]}>
            {formatTime(log.readAt)}
          </Text>
          <Text style={[styles.dot, { color: palette.muted }]}>·</Text>
          <Text numberOfLines={1} style={[styles.subtitle, { color: palette.accent }]}>
            {subtitleLabel}
          </Text>
          {isCompleted ? (
            <View style={[styles.donePill, { backgroundColor: palette.side }]}>
              <Text style={[styles.doneText, { color: palette.accent }]}>
                {t.history.doneBadge}
              </Text>
            </View>
          ) : null}
        </View>

        <Text
          style={[
            styles.title,
            { color: palette.ink, fontFamily: font.nativeFamily.semibold },
          ]}
        >
          {display.title}
        </Text>
      </Pressable>

      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => {
            void Haptics.selectionAsync().catch(() => {});
            onToggleCompleted(log);
          }}
          accessibilityRole="button"
          accessibilityLabel={isCompleted ? t.history.unmarkTitle : t.history.markTitle}
          accessibilityState={{ checked: isCompleted }}
          style={({ pressed }) => [
            styles.actionPill,
            isCompleted
              ? { backgroundColor: palette.side, borderColor: palette.side }
              : { backgroundColor: palette.paper, borderColor: palette.rule },
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.actionText,
              { color: isCompleted ? palette.accent : palette.muted },
            ]}
          >
            {isCompleted ? t.history.doneBadge : t.history.markBtn}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onOpen(display.route)}
          accessibilityRole="button"
          accessibilityLabel={`${t.history.continueItemBtn}: ${display.title}`}
          style={({ pressed }) => [
            styles.actionPill,
            { backgroundColor: palette.accent, borderColor: palette.accent },
            pressed && styles.pressed,
          ]}
        >
          <Text
            style={[
              styles.actionText,
              { color: isDark ? palette.paper : palette.card },
            ]}
          >
            {t.history.continueItemBtn}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
            onDelete(log.id);
          }}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={t.history.deleteItemAria(display.title, dateLabel)}
          style={({ pressed }) => [
            styles.deleteBtn,
            pressed && { backgroundColor: palette.side },
          ]}
        >
          <X size={16} color={palette.muted} />
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.xs,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  dot: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  subtitle: {
    flexShrink: 1,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  donePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  doneText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 11,
  },
  title: {
    marginTop: 6,
    fontSize: 16.5,
    lineHeight: 23,
  },
  actionsRow: {
    marginTop: SPACING.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: SPACING.xs,
  },
  actionPill: {
    minHeight: 36,
    paddingHorizontal: SPACING.sm + 2,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12.5,
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.97 }],
  },
  pressedSoft: {
    opacity: 0.78,
  },
});
