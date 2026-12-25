import {
  buildCreedSlides,
  hasProgramItem,
  programItemId,
  type ProgramItem,
  type TinDieuDataset,
  type WorshipSlide,
} from "@moingaymotdoan/core/worship";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { Check, Copy, ListPlus, Presentation } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { Card } from "../ui";
import { ScriptureChip } from "./ScriptureChip";
import { LYRIC_FONT_SIZES } from "./worship-helpers";

export type TinDieuViewProps = {
  dataset: TinDieuDataset;
  fontIndex: number;
  program: readonly ProgramItem[];
  onStepFont: (delta: -1 | 1) => void;
  onToggleProgram: (item: ProgramItem) => void;
  onPresent: (slides: WorshipSlide[]) => void;
};

export function TinDieuView({
  dataset,
  fontIndex,
  program,
  onStepFont,
  onToggleProgram,
  onPresent,
}: TinDieuViewProps) {
  const { palette, font, isDark } = useTheme();
  const { t } = useLocale();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const lyricTypo = LYRIC_FONT_SIZES[fontIndex] ?? LYRIC_FONT_SIZES[1];
  const primaryTextColor = isDark ? palette.paper : palette.card;

  const creedItem: ProgramItem = {
    kind: "tin-dieu",
    code: "Tín điều CSĐ",
    title: dataset.creed.title,
  };
  const inProgram = hasProgramItem(program, programItemId(creedItem));

  const copySection = useCallback(async (id: string, text: string) => {
    try {
      await Clipboard.setStringAsync(text);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setCopiedId(id);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 2000);
    } catch {
      // ignore
    }
  }, []);

  const liturgyItems = [
    { key: "lordsPrayer", item: dataset.liturgy.lordsPrayer },
    { key: "benediction", item: dataset.liturgy.benediction },
  ] as const;

  return (
    <View style={styles.container}>
      {/* Full verbatim Apostles' Creed */}
      <Card>
        <Text style={[styles.kicker, { color: palette.accent }]}>
          {t.worship.creedFullHeading}
        </Text>
        <Text
          style={[
            styles.heading,
            { color: palette.ink, fontFamily: font.nativeFamily.semibold },
          ]}
        >
          {dataset.creed.title}
        </Text>
        <Text style={[styles.citation, { color: palette.muted }]}>
          {dataset.creed.citation}
        </Text>

        {/* Actions */}
        <View style={styles.actionRow}>
          <Pressable
            onPress={() => onPresent(buildCreedSlides(dataset))}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionPill,
              { backgroundColor: palette.accent, borderColor: palette.accent },
              pressed && styles.pressed,
            ]}
          >
            <Presentation size={14} color={primaryTextColor} />
            <Text style={[styles.actionText, { color: primaryTextColor }]}>
              {t.worship.present}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              void Haptics.selectionAsync().catch(() => {});
              onToggleProgram(creedItem);
            }}
            accessibilityRole="button"
            accessibilityState={{ selected: inProgram }}
            style={({ pressed }) => [
              styles.actionPill,
              {
                backgroundColor: inProgram ? palette.side : palette.paper,
                borderColor: inProgram ? palette.accent : palette.rule,
              },
              pressed && styles.pressed,
            ]}
          >
            {inProgram ? (
              <Check size={14} color={palette.accent} />
            ) : (
              <ListPlus size={14} color={palette.ink} />
            )}
            <Text style={[styles.actionText, { color: inProgram ? palette.accent : palette.ink }]}>
              {inProgram ? t.worship.inProgram : t.worship.addToProgram}
            </Text>
          </Pressable>

          <Pressable
            onPress={() =>
              void copySection(
                "creed",
                `${dataset.creed.title}\n\n${dataset.creed.verbatimText}`,
              )
            }
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.actionPill,
              {
                backgroundColor: copiedId === "creed" ? palette.accent : palette.paper,
                borderColor: copiedId === "creed" ? palette.accent : palette.rule,
              },
              pressed && styles.pressed,
            ]}
          >
            {copiedId === "creed" ? (
              <Check size={14} color={primaryTextColor} />
            ) : (
              <Copy size={14} color={palette.ink} />
            )}
            <Text
              style={[
                styles.actionText,
                { color: copiedId === "creed" ? primaryTextColor : palette.ink },
              ]}
            >
              {copiedId === "creed" ? t.worship.copied : t.worship.copy}
            </Text>
          </Pressable>

          <View
            style={[
              styles.fontGroup,
              { backgroundColor: palette.paper, borderColor: palette.rule },
            ]}
          >
            <Pressable
              onPress={() => onStepFont(-1)}
              disabled={fontIndex <= 0}
              accessibilityRole="button"
              accessibilityLabel="A-"
              style={[styles.fontStepBtn, fontIndex <= 0 && styles.disabled]}
            >
              <Text style={[styles.fontStepText, { color: palette.ink }]}>A−</Text>
            </Pressable>
            <Pressable
              onPress={() => onStepFont(1)}
              disabled={fontIndex >= LYRIC_FONT_SIZES.length - 1}
              accessibilityRole="button"
              accessibilityLabel="A+"
              style={[
                styles.fontStepBtn,
                fontIndex >= LYRIC_FONT_SIZES.length - 1 && styles.disabled,
              ]}
            >
              <Text style={[styles.fontStepText, { color: palette.ink }]}>A+</Text>
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.verbatimBox,
            { backgroundColor: palette.side, borderColor: palette.rule },
          ]}
        >
          <Text
            selectable
            style={{
              fontFamily: font.nativeFamily.regular,
              fontSize: lyricTypo.fontSize,
              lineHeight: lyricTypo.lineHeight,
              color: palette.ink,
            }}
          >
            {dataset.creed.verbatimText}
          </Text>
        </View>

        <Text style={[styles.note, { color: palette.muted }]}>
          {dataset.creed.liturgicalNote}
        </Text>
      </Card>

      {/* 12 Creed Clauses */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.ink }]}>
          {t.worship.creedClausesHeading(dataset.creed.clauses.length)}
        </Text>
        <View style={styles.clausesList}>
          {dataset.creed.clauses.map((clause) => (
            <Card key={clause.id}>
              <View style={styles.clauseTopRow}>
                <Text style={[styles.clauseOrder, { color: palette.accent }]}>
                  #{clause.order} · {clause.trinitySection}
                </Text>
                <Text style={[styles.clauseRef, { color: palette.muted }]}>
                  {clause.hienChuongRef}
                </Text>
              </View>
              <Text
                style={[
                  styles.clauseQuote,
                  { color: palette.ink, fontFamily: font.nativeFamily.semibold },
                ]}
              >
                “{clause.clause}”
              </Text>
              <Text style={[styles.doctrineTitle, { color: palette.ink }]}>
                {clause.doctrineTitle}
              </Text>
              <Text style={[styles.explanation, { color: palette.muted }]}>
                {clause.explanation}
              </Text>
              <View style={[styles.chipsRow, { borderTopColor: palette.rule }]}>
                {clause.scriptureRefs.map((ref) => (
                  <ScriptureChip key={ref} citation={ref} />
                ))}
              </View>
            </Card>
          ))}
        </View>
      </View>

      {/* Lord's Prayer & Benediction */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: palette.ink }]}>
          {t.worship.creedLiturgyHeading}
        </Text>
        <View style={styles.clausesList}>
          {liturgyItems.map(({ key, item }) => {
            const isCopied = copiedId === key;
            return (
              <Card key={key}>
                <View style={styles.liturgyHeader}>
                  <View style={styles.liturgyTitleWrap}>
                    <Text style={[styles.kicker, { color: palette.accent }]}>
                      {item.performer}
                    </Text>
                    <Text
                      style={[
                        styles.liturgyTitle,
                        { color: palette.ink, fontFamily: font.nativeFamily.semibold },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text style={[styles.citation, { color: palette.muted }]}>
                      {item.citation}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() =>
                      void copySection(key, `${item.title}\n\n${item.verbatimText}`)
                    }
                    accessibilityRole="button"
                    style={({ pressed }) => [
                      styles.actionPill,
                      {
                        backgroundColor: isCopied ? palette.accent : palette.paper,
                        borderColor: isCopied ? palette.accent : palette.rule,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionText,
                        { color: isCopied ? primaryTextColor : palette.ink },
                      ]}
                    >
                      {isCopied ? t.worship.copied : t.worship.copy}
                    </Text>
                  </Pressable>
                </View>

                <Text
                  selectable
                  style={{
                    fontFamily: font.nativeFamily.regular,
                    fontSize: lyricTypo.fontSize,
                    lineHeight: lyricTypo.lineHeight,
                    color: palette.ink,
                    marginTop: SPACING.sm,
                  }}
                >
                  {item.verbatimText}
                </Text>
                <Text style={[styles.note, { color: palette.muted }]}>{item.note}</Text>
              </Card>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.lg,
  },
  kicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  heading: {
    fontSize: 22,
    lineHeight: 29,
    marginTop: 2,
  },
  citation: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },
  actionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 36,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  actionText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  fontGroup: {
    flexDirection: "row",
    borderRadius: RADII.pill,
    borderWidth: 1,
    overflow: "hidden",
  },
  fontStepBtn: {
    minHeight: 36,
    paddingHorizontal: SPACING.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  fontStepText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  verbatimBox: {
    marginTop: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
  },
  note: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
    marginTop: SPACING.sm,
  },
  section: {
    gap: SPACING.sm,
  },
  sectionTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 17,
  },
  clausesList: {
    gap: SPACING.sm,
  },
  clauseTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: SPACING.xs,
  },
  clauseOrder: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
  },
  clauseRef: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
  },
  clauseQuote: {
    fontSize: 17,
    lineHeight: 26,
    marginTop: SPACING.xs,
  },
  doctrineTitle: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
    marginTop: SPACING.xs,
  },
  explanation: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
  },
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    marginTop: SPACING.sm,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  liturgyHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  liturgyTitleWrap: {
    flex: 1,
  },
  liturgyTitle: {
    fontSize: 18,
    lineHeight: 24,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.35,
  },
});
