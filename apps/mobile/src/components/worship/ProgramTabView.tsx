import { programItemId, type ProgramItem } from "@moingaymotdoan/core/worship";
import * as Haptics from "expo-haptics";
import { ChevronDown, ChevronUp, ListMusic, Presentation, Trash2 } from "lucide-react-native";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { Button, Card, EmptyState } from "../ui";

export type ProgramTabViewProps = {
  items: readonly ProgramItem[];
  busy: boolean;
  onOpen: (item: ProgramItem) => void;
  onMove: (index: number, delta: -1 | 1) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
  onPresentAll: () => void;
};

export function ProgramTabView({
  items,
  busy,
  onOpen,
  onMove,
  onRemove,
  onClear,
  onPresentAll,
}: ProgramTabViewProps) {
  const { palette, font, isDark } = useTheme();
  const { t, locale } = useLocale();
  const primaryIconColor = isDark ? palette.paper : palette.card;

  const confirmClear = () => {
    Alert.alert(
      t.worship.programClear,
      locale === "en"
        ? "Remove all items from your worship program?"
        : "Xóa toàn bộ các tiết mục khỏi chương trình thờ phượng?",
      [
        { text: t.history.cancel, style: "cancel" },
        {
          text: t.worship.programClear,
          style: "destructive",
          onPress: () => {
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
              () => {},
            );
            onClear();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      <Card>
        <Text
          style={[
            styles.heading,
            { color: palette.ink, fontFamily: font.nativeFamily.semibold },
          ]}
        >
          {t.worship.programHeading}
        </Text>
        <Text style={[styles.intro, { color: palette.muted }]}>{t.worship.programIntro}</Text>

        {items.length > 0 ? (
          <View style={styles.toolbar}>
            <Button
              label={t.worship.programPresentAll}
              variant="primary"
              size="md"
              loading={busy}
              haptic
              icon={<Presentation size={15} color={primaryIconColor} />}
              onPress={onPresentAll}
              style={styles.presentBtn}
            />
            <Button
              label={t.worship.programClear}
              variant="danger"
              size="md"
              disabled={busy}
              onPress={confirmClear}
            />
          </View>
        ) : null}
      </Card>

      {items.length === 0 ? (
        <EmptyState
          icon={<ListMusic size={22} color={palette.accent} />}
          title={t.worship.programHeading}
          description={t.worship.programEmpty}
        />
      ) : (
        <View style={styles.list}>
          {items.map((item, idx) => {
            const id = programItemId(item);
            return (
              <Card key={id} padding="sm" style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <Pressable
                    onPress={() => onOpen(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`${idx + 1}. ${item.code} ${item.title}`}
                    style={({ pressed }) => [styles.itemMain, pressed && styles.pressed]}
                  >
                    <Text style={[styles.itemIndex, { color: palette.muted }]}>
                      {idx + 1}.
                    </Text>
                    <View style={[styles.codeBadge, { backgroundColor: palette.side }]}>
                      <Text style={[styles.codeText, { color: palette.accent }]}>
                        {item.code}
                      </Text>
                    </View>
                    <Text
                      numberOfLines={2}
                      style={[
                        styles.itemTitle,
                        { color: palette.ink, fontFamily: font.nativeFamily.semibold },
                      ]}
                    >
                      {item.title}
                    </Text>
                  </Pressable>

                  <View style={styles.controls}>
                    <Pressable
                      onPress={() => {
                        void Haptics.selectionAsync().catch(() => {});
                        onMove(idx, -1);
                      }}
                      disabled={idx === 0}
                      hitSlop={4}
                      accessibilityRole="button"
                      accessibilityLabel={t.worship.programMoveUp}
                      style={({ pressed }) => [
                        styles.ctrlBtn,
                        { backgroundColor: palette.paper, borderColor: palette.rule },
                        idx === 0 && styles.disabled,
                        pressed && styles.pressed,
                      ]}
                    >
                      <ChevronUp size={16} color={palette.ink} />
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        void Haptics.selectionAsync().catch(() => {});
                        onMove(idx, 1);
                      }}
                      disabled={idx === items.length - 1}
                      hitSlop={4}
                      accessibilityRole="button"
                      accessibilityLabel={t.worship.programMoveDown}
                      style={({ pressed }) => [
                        styles.ctrlBtn,
                        { backgroundColor: palette.paper, borderColor: palette.rule },
                        idx === items.length - 1 && styles.disabled,
                        pressed && styles.pressed,
                      ]}
                    >
                      <ChevronDown size={16} color={palette.ink} />
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        void Haptics.selectionAsync().catch(() => {});
                        onRemove(id);
                      }}
                      hitSlop={4}
                      accessibilityRole="button"
                      accessibilityLabel={t.worship.programRemove}
                      style={({ pressed }) => [
                        styles.ctrlBtn,
                        { backgroundColor: palette.paper, borderColor: palette.rule },
                        pressed && { borderColor: palette.thap },
                      ]}
                    >
                      <Trash2 size={15} color={palette.thap} />
                    </Pressable>
                  </View>
                </View>
              </Card>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
  },
  heading: {
    fontSize: 21,
    lineHeight: 28,
  },
  intro: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  toolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },
  presentBtn: {
    flex: 1,
  },
  list: {
    gap: SPACING.xs,
  },
  itemCard: {
    paddingVertical: SPACING.sm,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
  },
  itemMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    minHeight: SPACING.touchMin,
  },
  itemIndex: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
    minWidth: 18,
  },
  codeBadge: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  codeText: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 11,
  },
  itemTitle: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ctrlBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.3,
  },
});
