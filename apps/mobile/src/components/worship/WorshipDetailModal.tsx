import {
  buildHymnSlides,
  buildKtddSlides,
  formatKtddCopyText,
  formatSongCopyText,
  hasProgramItem,
  programItemId,
  thanhCaBeatUrl,
  type Hymn,
  type ProgramItem,
  type ResponsiveReading,
  type TvchhSong,
  type WorshipSlide,
} from "@moingaymotdoan/core/worship";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  ListPlus,
  Music2,
  Play,
  Presentation,
  Volume2,
} from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { AudioBeatPlayer } from "./AudioBeatPlayer";
import { ScriptureChip } from "./ScriptureChip";
import { isChorusStanza, LYRIC_FONT_SIZES } from "./worship-helpers";

export type WorshipDetailTarget =
  | {
      kind: "thanh-ca";
      song: Hymn;
      prev: Hymn | null;
      next: Hymn | null;
    }
  | {
      kind: "tvchh";
      song: TvchhSong;
      prev: TvchhSong | null;
      next: TvchhSong | null;
    }
  | {
      kind: "doi-dap";
      reading: ResponsiveReading;
      prev: ResponsiveReading | null;
      next: ResponsiveReading | null;
    };

export type WorshipDetailModalProps = {
  target: WorshipDetailTarget | null;
  fontIndex: number;
  program: readonly ProgramItem[];
  onClose: () => void;
  onStepFont: (delta: -1 | 1) => void;
  onToggleProgram: (item: ProgramItem) => void;
  onPresent: (slides: WorshipSlide[]) => void;
  onSelectNumber: (kind: "thanh-ca" | "tvchh" | "doi-dap", number: number) => void;
};

export function WorshipDetailModal({
  target,
  fontIndex,
  program,
  onClose,
  onStepFont,
  onToggleProgram,
  onPresent,
  onSelectNumber,
}: WorshipDetailModalProps) {
  const { palette, font, isDark } = useTheme();
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  const [audioMode, setAudioMode] = useState<"none" | "beat" | "audio">("none");
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const targetKey = target
    ? target.kind === "doi-dap"
      ? `doi-dap:${target.reading.number}`
      : `${target.kind}:${target.song.number}`
    : "";

  useEffect(() => {
    setCopied(false);
    setAudioMode("none");
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [targetKey]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = useCallback(
    async (text: string) => {
      try {
        await Clipboard.setStringAsync(text);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        setCopied(true);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopied(false), 2000);
      } catch {
        // Ignore clipboard errors.
      }
    },
    [],
  );

  const lyricTypo = LYRIC_FONT_SIZES[fontIndex] ?? LYRIC_FONT_SIZES[1];
  const primaryTextColor = isDark ? palette.paper : palette.card;

  if (!target) {
    return null;
  }

  const programItem: ProgramItem =
    target.kind === "thanh-ca"
      ? {
          kind: "thanh-ca",
          number: target.song.number,
          code: target.song.code,
          title: target.song.title,
        }
      : target.kind === "tvchh"
        ? {
            kind: "tvchh",
            number: target.song.number,
            code: target.song.code,
            title: target.song.title,
          }
        : {
            kind: "doi-dap",
            number: target.reading.number,
            code: `KTĐĐ ${target.reading.code}`,
            title: target.reading.title,
          };

  const inProgram = hasProgramItem(program, programItemId(programItem));

  const copyPayload =
    target.kind === "doi-dap"
      ? formatKtddCopyText(target.reading, {
          leader: t.worship.leaderLabel,
          congregation: t.worship.congregationLabel,
        })
      : formatSongCopyText(target.song);

  const handlePresentPress = () => {
    const slides =
      target.kind === "doi-dap"
        ? buildKtddSlides(target.reading, {
            leader: t.worship.leaderLabel,
            congregation: t.worship.congregationLabel,
          })
        : buildHymnSlides(target.song);
    onPresent(slides);
  };

  const handleToggleProgramPress = () => {
    void Haptics.selectionAsync().catch(() => {});
    onToggleProgram(programItem);
  };

  const openExternal = (url: string) => {
    void Linking.openURL(url).catch(() => {});
  };

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        edges={["top", "left", "right", "bottom"]}
        style={[styles.safeRoot, { backgroundColor: palette.paper }]}
      >
        {/* Sticky top header */}
        <View style={[styles.headerBar, { borderBottomColor: palette.rule }]}>
          <Pressable
            onPress={onClose}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.worship.backToList}
            style={({ pressed }) => [styles.backBtn, pressed && styles.pressed]}
          >
            <ArrowLeft size={18} color={palette.accent} />
            <Text style={[styles.backText, { color: palette.accent }]}>
              {t.worship.backToList.replace(/^←\s*/u, "")}
            </Text>
          </Pressable>

          {/* Font size A- / A+ */}
          <View
            accessibilityRole="adjustable"
            accessibilityLabel={t.worship.fontSizeLabel}
            style={[
              styles.fontGroup,
              { backgroundColor: palette.card, borderColor: palette.rule },
            ]}
          >
            <Pressable
              onPress={() => onStepFont(-1)}
              disabled={fontIndex <= 0}
              accessibilityRole="button"
              accessibilityLabel="A-"
              style={({ pressed }) => [
                styles.fontStepBtn,
                fontIndex <= 0 && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.fontStepText, { color: palette.ink }]}>A−</Text>
            </Pressable>
            <View style={[styles.fontDivider, { backgroundColor: palette.rule }]} />
            <Pressable
              onPress={() => onStepFont(1)}
              disabled={fontIndex >= LYRIC_FONT_SIZES.length - 1}
              accessibilityRole="button"
              accessibilityLabel="A+"
              style={({ pressed }) => [
                styles.fontStepBtn,
                fontIndex >= LYRIC_FONT_SIZES.length - 1 && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.fontStepText, { color: palette.ink }]}>A+</Text>
            </Pressable>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Metadata badges */}
          <View style={styles.metaRow}>
            <View style={[styles.codeBadge, { backgroundColor: palette.side }]}>
              <Text style={[styles.codeBadgeText, { color: palette.accent }]}>
                {target.kind === "thanh-ca"
                  ? `Thánh ca #${target.song.number}`
                  : target.kind === "tvchh"
                    ? `TVCHH #${target.song.number}`
                    : `KTĐĐ #${target.reading.code}`}
              </Text>
            </View>
            {target.kind === "thanh-ca" ? (
              <Text style={[styles.categoryText, { color: palette.muted }]}>
                {target.song.category}
              </Text>
            ) : null}
            {target.kind === "doi-dap" ? (
              <Text style={[styles.categoryText, { color: palette.muted }]}>
                {target.reading.category}
              </Text>
            ) : null}
            {target.kind === "tvchh" && target.song.tcRef ? (
              <Pressable
                onPress={() => onSelectNumber("thanh-ca", target.song.tcRef!)}
                style={({ pressed }) => [
                  styles.tcRefPill,
                  { backgroundColor: palette.card, borderColor: palette.rule },
                  pressed && { borderColor: palette.accent },
                ]}
              >
                <Text style={[styles.tcRefText, { color: palette.accent }]}>
                  {t.worship.alsoInThanhCa(target.song.tcRef)} →
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Title */}
          <Text
            style={[
              styles.title,
              { color: palette.ink, fontFamily: font.nativeFamily.semibold },
            ]}
          >
            {target.kind === "doi-dap" ? target.reading.title : target.song.title}
          </Text>

          {/* Scripture references */}
          {target.kind === "thanh-ca" && target.song.scriptureRef ? (
            <View style={styles.scriptureRow}>
              <Text style={[styles.scripturePrefix, { color: palette.muted }]}>
                {t.worship.scripturePrefix}
              </Text>
              <ScriptureChip citation={target.song.scriptureRef} onBeforeNavigate={onClose} />
            </View>
          ) : null}

          {target.kind === "doi-dap" && target.reading.scriptureRefs.length > 0 ? (
            <View style={styles.scriptureRow}>
              {target.reading.scriptureRefs.map((ref) => (
                <ScriptureChip key={ref} citation={ref} onBeforeNavigate={onClose} />
              ))}
            </View>
          ) : null}

          {/* Action toolbar */}
          <View style={[styles.actionBar, { borderColor: palette.rule }]}>
            <Pressable
              onPress={handlePresentPress}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.actionPill,
                { backgroundColor: palette.accent, borderColor: palette.accent },
                pressed && styles.pressed,
              ]}
            >
              <Presentation size={14} color={primaryTextColor} />
              <Text style={[styles.actionPillText, { color: primaryTextColor }]}>
                {t.worship.present}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleToggleProgramPress}
              accessibilityRole="button"
              accessibilityState={{ selected: inProgram }}
              style={({ pressed }) => [
                styles.actionPill,
                {
                  backgroundColor: inProgram ? palette.side : palette.card,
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
              <Text
                style={[
                  styles.actionPillText,
                  { color: inProgram ? palette.accent : palette.ink },
                ]}
              >
                {inProgram ? t.worship.inProgram : t.worship.addToProgram}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => void handleCopy(copyPayload)}
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.actionPill,
                {
                  backgroundColor: copied ? palette.accent : palette.card,
                  borderColor: copied ? palette.accent : palette.rule,
                },
                pressed && styles.pressed,
              ]}
            >
              {copied ? (
                <Check size={14} color={primaryTextColor} />
              ) : (
                <Copy size={14} color={palette.ink} />
              )}
              <Text
                style={[
                  styles.actionPillText,
                  { color: copied ? primaryTextColor : palette.ink },
                ]}
              >
                {copied ? t.worship.copied : t.worship.copy}
              </Text>
            </Pressable>

            {target.kind === "thanh-ca" ? (
              <>
                <Pressable
                  onPress={() => setAudioMode((m) => (m === "beat" ? "none" : "beat"))}
                  accessibilityRole="button"
                  accessibilityState={{ selected: audioMode === "beat" }}
                  style={({ pressed }) => [
                    styles.actionPill,
                    {
                      backgroundColor: audioMode === "beat" ? palette.side : palette.card,
                      borderColor: audioMode === "beat" ? palette.accent : palette.rule,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Music2
                    size={14}
                    color={audioMode === "beat" ? palette.accent : palette.ink}
                  />
                  <Text
                    style={[
                      styles.actionPillText,
                      { color: audioMode === "beat" ? palette.accent : palette.ink },
                    ]}
                  >
                    {t.worship.beat}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setAudioMode((m) => (m === "audio" ? "none" : "audio"))}
                  accessibilityRole="button"
                  accessibilityState={{ selected: audioMode === "audio" }}
                  style={({ pressed }) => [
                    styles.actionPill,
                    {
                      backgroundColor: audioMode === "audio" ? palette.side : palette.card,
                      borderColor: audioMode === "audio" ? palette.accent : palette.rule,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <Volume2
                    size={14}
                    color={audioMode === "audio" ? palette.accent : palette.ink}
                  />
                  <Text
                    style={[
                      styles.actionPillText,
                      { color: audioMode === "audio" ? palette.accent : palette.ink },
                    ]}
                  >
                    {t.worship.listen}
                  </Text>
                </Pressable>

                {target.song.karaokeId ? (
                  <Pressable
                    onPress={() =>
                      openExternal(`https://www.youtube.com/watch?v=${target.song.karaokeId}`)
                    }
                    accessibilityRole="link"
                    style={({ pressed }) => [
                      styles.actionPill,
                      { backgroundColor: palette.card, borderColor: palette.rule },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Play size={13} color={palette.muted} />
                    <Text style={[styles.actionPillText, { color: palette.muted }]}>
                      {t.worship.karaoke}
                    </Text>
                  </Pressable>
                ) : null}

                {target.song.sheetUrl ? (
                  <Pressable
                    onPress={() => openExternal(target.song.sheetUrl)}
                    accessibilityRole="link"
                    style={({ pressed }) => [
                      styles.actionPill,
                      { backgroundColor: palette.card, borderColor: palette.rule },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.actionPillText, { color: palette.muted }]}>
                      {t.worship.sheetMusic}
                    </Text>
                    <ExternalLink size={12} color={palette.muted} />
                  </Pressable>
                ) : null}
              </>
            ) : null}

            {target.kind === "tvchh" && target.song.karaokeId ? (
              <Pressable
                onPress={() =>
                  openExternal(`https://www.youtube.com/watch?v=${target.song.karaokeId}`)
                }
                accessibilityRole="link"
                style={({ pressed }) => [
                  styles.actionPill,
                  { backgroundColor: palette.card, borderColor: palette.rule },
                  pressed && styles.pressed,
                ]}
              >
                <Play size={13} color={palette.muted} />
                <Text style={[styles.actionPillText, { color: palette.muted }]}>
                  {t.worship.karaoke}
                </Text>
              </Pressable>
            ) : null}
          </View>

          {/* Native expo-audio player (lazy mounted only when Beat or Listen is active) */}
          {target.kind === "thanh-ca" && audioMode !== "none" ? (
            <View style={styles.playerWrap}>
              <AudioBeatPlayer
                key={`${target.song.number}-${audioMode}`}
                url={
                  audioMode === "beat"
                    ? thanhCaBeatUrl(target.song.number)
                    : target.song.mp3Url
                }
                label={`${audioMode === "beat" ? t.worship.beat : t.worship.listen} · Thánh ca #${target.song.number}`}
                subtitle={target.song.title}
              />
            </View>
          ) : null}

          {/* Lyrics stanzas or Responsive Reading turns */}
          {target.kind === "doi-dap" ? (
            <View style={styles.stanzasWrap}>
              {target.reading.turns.map((turn, idx) => {
                const isCongregation = turn.role === "congregation";
                return (
                  <View
                    key={idx}
                    style={[
                      styles.turnCard,
                      {
                        backgroundColor: isCongregation ? palette.side : palette.card,
                        borderColor: isCongregation ? palette.accent : palette.rule,
                        borderLeftWidth: isCongregation ? 4 : 1,
                        borderLeftColor: isCongregation ? palette.accent : palette.rule,
                      },
                    ]}
                  >
                    <Text style={[styles.stanzaLabel, { color: palette.accent }]}>
                      {(isCongregation
                        ? t.worship.congregationLabel
                        : t.worship.leaderLabel
                      ).toUpperCase()}
                    </Text>
                    <Text
                      selectable
                      style={{
                        fontFamily: isCongregation
                          ? font.nativeFamily.semibold
                          : font.nativeFamily.regular,
                        fontSize: lyricTypo.fontSize,
                        lineHeight: lyricTypo.lineHeight,
                        color: palette.ink,
                        marginTop: SPACING.xs,
                      }}
                    >
                      {turn.text}
                    </Text>
                    {turn.ref ? (
                      <Text
                        style={[
                          styles.turnRef,
                          { color: palette.muted, fontFamily: font.nativeFamily.italic },
                        ]}
                      >
                        {turn.ref}
                      </Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={styles.stanzasWrap}>
              {target.song.stanzas.map((stanza, idx) => {
                const chorus = isChorusStanza(stanza.label);
                return (
                  <View
                    key={`${stanza.label}-${idx}`}
                    style={[
                      styles.stanzaCard,
                      {
                        backgroundColor: chorus ? palette.side : palette.card,
                        borderColor: chorus ? palette.accent : palette.rule,
                      },
                    ]}
                  >
                    <Text style={[styles.stanzaLabel, { color: palette.accent }]}>
                      {stanza.label}
                    </Text>
                    <Text
                      selectable
                      style={{
                        fontFamily: font.nativeFamily.regular,
                        fontSize: lyricTypo.fontSize,
                        lineHeight: lyricTypo.lineHeight,
                        color: palette.ink,
                        marginTop: SPACING.xs,
                      }}
                    >
                      {stanza.text}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}

          {/* Prev / Next footer navigation */}
          <View style={[styles.prevNextRow, { borderTopColor: palette.rule }]}>
            {target.prev ? (
              <Pressable
                onPress={() => onSelectNumber(target.kind, target.prev!.number)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.prevNextBtn,
                  { backgroundColor: palette.card, borderColor: palette.rule },
                  pressed && styles.pressed,
                ]}
              >
                <ChevronLeft size={15} color={palette.muted} />
                <Text numberOfLines={1} style={[styles.prevNextText, { color: palette.muted }]}>
                  #{target.kind === "doi-dap" ? target.prev.code : target.prev.number}{" "}
                  {target.prev.title}
                </Text>
              </Pressable>
            ) : (
              <View style={styles.prevNextSpacer} />
            )}

            {target.next ? (
              <Pressable
                onPress={() => onSelectNumber(target.kind, target.next!.number)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.prevNextBtn,
                  { backgroundColor: palette.side, borderColor: palette.accent },
                  pressed && styles.pressed,
                ]}
              >
                <Text numberOfLines={1} style={[styles.prevNextText, { color: palette.accent }]}>
                  #{target.kind === "doi-dap" ? target.next.code : target.next.number}{" "}
                  {target.next.title}
                </Text>
                <ChevronRight size={15} color={palette.accent} />
              </Pressable>
            ) : (
              <View style={styles.prevNextSpacer} />
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.pageGutter,
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    minHeight: 36,
    paddingRight: SPACING.sm,
  },
  backText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 14,
  },
  fontGroup: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADII.pill,
    borderWidth: 1,
    overflow: "hidden",
  },
  fontStepBtn: {
    minWidth: 40,
    minHeight: 34,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.sm,
  },
  fontStepText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  fontDivider: {
    width: StyleSheet.hairlineWidth,
    height: 18,
  },
  scrollContent: {
    paddingHorizontal: SPACING.pageGutter,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
    maxWidth: SPACING.readerMaxWidth + SPACING.pageGutter * 2,
    width: "100%",
    alignSelf: "center",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.xs,
  },
  codeBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  codeBadgeText: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
  },
  categoryText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  tcRefPill: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  tcRefText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  title: {
    fontSize: 24,
    lineHeight: 32,
    marginTop: SPACING.xs,
  },
  scriptureRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.xs,
    marginTop: SPACING.sm,
  },
  scripturePrefix: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  actionBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  actionPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 36,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  actionPillText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  playerWrap: {
    marginTop: SPACING.md,
  },
  stanzasWrap: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  stanzaCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  turnCard: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  stanzaLabel: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 11,
    letterSpacing: 0.6,
  },
  turnRef: {
    fontSize: 12,
    textAlign: "right",
    marginTop: SPACING.xs,
  },
  prevNextRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.xs,
    marginTop: SPACING.xl,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  prevNextBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    minHeight: SPACING.touchMin,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  prevNextText: {
    flexShrink: 1,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  prevNextSpacer: {
    flex: 1,
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.35,
  },
});
