import { localDateKey } from "@moingaymotdoan/core/history";
import { parseProfile } from "@moingaymotdoan/core/profile";
import {
  CARD_VERSES,
  DEFAULT_SHARE_TEMPLATE,
  flameFor,
  isShareTemplate,
  last30Days,
  SHARE_TEMPLATE_STORAGE_KEY,
  SHARE_TEMPLATES,
  type ShareTemplate,
} from "@moingaymotdoan/core/streak";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import * as Haptics from "expo-haptics";
import * as Sharing from "expo-sharing";
import { ChevronLeft, ChevronRight, RotateCcw, Share2 } from "lucide-react-native";
import type React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import ViewShot, { captureRef, releaseCapture, type ViewShotRef } from "react-native-view-shot";
import { readStorage, writeStorage } from "../../adapters/storage";
import { useAuth, useLocale, useProfile, useStreak, useTheme } from "../../providers";
import { Avatar } from "../ui/Avatar";
import { BottomSheetModal } from "../ui/BottomSheetModal";
import { Button } from "../ui/Button";
import { ShareCardCanvas } from "./ShareCardCanvas";
import {
  formatShareDate,
  getCardVerseByIndex,
  getDefaultCardVerseIndex,
  SHARE_DIMENSIONS,
  shareCardFileName,
  stepCardVerseIndex,
  type ShareSize,
} from "./share-card-themes";

export type ShareStreakSheetProps = {
  visible: boolean;
  onClose: () => void;
  days: number;
};

export function ShareStreakSheet({
  visible,
  onClose,
  days,
}: ShareStreakSheetProps): React.ReactElement | null {
  const { palette, isDark } = useTheme();
  const { locale, t } = useLocale();
  const streak = useStreak();
  const auth = useAuth();
  const me = useProfile();
  const { width: windowWidth } = useWindowDimensions();

  const [size, setSize] = useState<ShareSize>("post");
  const [template, setTemplate] = useState<ShareTemplate>(() => {
    const saved = readStorage(SHARE_TEMPLATE_STORAGE_KEY);
    return isShareTemplate(saved) ? saved : DEFAULT_SHARE_TEMPLATE;
  });

  const today = localDateKey(streak.now);
  const defaultVerseIndex = useMemo(
    () => getDefaultCardVerseIndex(locale, auth.user?.id ?? null, today),
    [locale, auth.user?.id, today],
  );
  const [verseIndex, setVerseIndex] = useState<number>(defaultVerseIndex);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);

  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const shotRef = useRef<ViewShotRef | null>(null);

  useEffect(() => {
    if (visible) {
      setVerseIndex(defaultVerseIndex);
      setShareError(null);
      setEditingName(false);
      setNameError(null);
    }
  }, [visible, defaultVerseIndex]);

  const activeVerse = useMemo(
    () => getCardVerseByIndex(locale, verseIndex),
    [locale, verseIndex],
  );
  const last30 = useMemo(() => last30Days(streak.readDays, today), [streak.readDays, today]);
  const flame = useMemo(() => flameFor(days), [days]);
  const siteTitle = useMemo(() => t.seo.siteName.split(" — ")[0] ?? t.header.brand, [t]);
  const formattedDate = useMemo(() => formatShareDate(today), [today]);

  if (!visible) return null;

  const maxPreviewWidth = Math.min(windowWidth - SPACING.pageGutter * 2 - SPACING.md, 320);
  const cardPreviewWidth = size === "post" ? Math.min(maxPreviewWidth, 256) : Math.min(maxPreviewWidth, 188);

  const handleSelectTemplate = (next: ShareTemplate) => {
    setTemplate(next);
    writeStorage(SHARE_TEMPLATE_STORAGE_KEY, next === DEFAULT_SHARE_TEMPLATE ? null : next);
    void Haptics.selectionAsync().catch(() => {});
  };

  const handleSelectSize = (next: ShareSize) => {
    setSize(next);
    void Haptics.selectionAsync().catch(() => {});
  };

  const handleStepVerse = (delta: number) => {
    setVerseIndex((prev) => stepCardVerseIndex(prev, delta));
    void Haptics.selectionAsync().catch(() => {});
  };

  const handleStartEditName = () => {
    setNameDraft(me.profile?.name ?? "");
    setNameError(null);
    setEditingName(true);
  };

  const handleSaveName = async () => {
    const rawAvatar = me.profile?.avatar ?? null;
    // `parseProfile` only accepts JPEG data URLs or null; never pass a remote WorkOS `https://` URL.
    const safeAvatar =
      rawAvatar && parseProfile({ name: "A", avatar: rawAvatar }) ? rawAvatar : null;
    const parsed = parseProfile({ name: nameDraft, avatar: safeAvatar });
    if (!parsed) {
      setNameError(t.profile.saveFailed);
      return;
    }
    setSavingName(true);
    setNameError(null);
    try {
      await me.save(parsed);
      me.setOnCard(true);
      setEditingName(false);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      setNameError(t.profile.saveFailed);
    } finally {
      setSavingName(false);
    }
  };

  const handleShare = async () => {
    if (sharing || !shotRef.current) return;
    setSharing(true);
    setShareError(null);
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    let capturedUri: string | null = null;
    try {
      const dims = SHARE_DIMENSIONS[size];
      capturedUri = await captureRef(shotRef, {
        format: "png",
        quality: 1,
        result: "tmpfile",
        width: dims.width,
        height: dims.height,
        fileName: shareCardFileName(days, template, size),
      });

      const available = await Sharing.isAvailableAsync();
      if (!available) {
        setShareError(t.streak.shareFailed);
        return;
      }

      await Sharing.shareAsync(capturedUri, {
        mimeType: "image/png",
        dialogTitle: t.streak.share(days),
        UTI: "public.png",
      });
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      setShareError(t.streak.shareFailed);
    } finally {
      if (capturedUri) {
        try {
          releaseCapture(capturedUri);
        } catch {
          // Ignore cleanup errors on platforms that auto-reclaim tmpfile URIs.
        }
      }
      setSharing(false);
    }
  };

  const onAccentText = isDark ? palette.paper : palette.card;

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title={t.streak.share(days)}
      subtitle={t.streak.sharePreview}
      maxHeightPercent="92%"
    >
      {/* Post (4:5) vs Story (9:16) aspect ratio switcher */}
      <View
        accessibilityRole="radiogroup"
        style={[
          styles.segmentedWrap,
          { backgroundColor: palette.card, borderColor: palette.rule },
        ]}
      >
        {(["post", "story"] as const).map((option) => {
          const active = size === option;
          const ratioLabel = option === "post" ? "4:5" : "9:16";
          const textLabel = option === "post" ? t.streak.sharePost : t.streak.shareStory;
          return (
            <Pressable
              key={option}
              onPress={() => handleSelectSize(option)}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.segmentBtn,
                active && { backgroundColor: palette.accent },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color: active ? onAccentText : palette.muted,
                    fontFamily: active ? UI_FONT_FAMILIES.native.semibold : UI_FONT_FAMILIES.native.medium,
                  },
                ]}
              >
                {`${textLabel} · ${ratioLabel}`}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Live captured share card preview */}
      <View style={styles.previewStage}>
        <View
          style={[
            styles.cardFrame,
            {
              borderColor: palette.rule,
              backgroundColor: palette.card,
            },
          ]}
        >
          <ViewShot
            ref={shotRef}
            options={{
              format: "png",
              quality: 1,
              result: "tmpfile",
            }}
          >
            <ShareCardCanvas
              size={size}
              template={template}
              days={days}
              flame={flame.kind}
              last30={last30}
              date={formattedDate}
              site={siteTitle}
              tagline={t.streak.cardTagline(days)}
              verse={activeVerse.text}
              verseRef={activeVerse.ref}
              identity={me.onCard ? me.profile : null}
              width={cardPreviewWidth}
            />
          </ViewShot>
        </View>
      </View>

      {/* All 11 share templates */}
      <Text style={[styles.sectionLabel, { color: palette.muted }]}>
        {t.streak.shareTemplateLabel}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.templateStrip}
      >
        {SHARE_TEMPLATES.map((item) => {
          const selected = template === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => handleSelectTemplate(item.id)}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.templatePill,
                {
                  backgroundColor: selected ? palette.side : palette.card,
                  borderColor: selected ? palette.accent : palette.rule,
                },
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.swatchOuter,
                  {
                    backgroundColor: item.swatch[0],
                    borderColor: palette.rule,
                  },
                ]}
              >
                <View style={[styles.swatchInner, { backgroundColor: item.swatch[1] }]} />
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.templateLabel,
                  {
                    color: selected ? palette.ink : palette.muted,
                    fontFamily: selected
                      ? UI_FONT_FAMILIES.native.semibold
                      : UI_FONT_FAMILIES.native.medium,
                  },
                ]}
              >
                {t.streak.shareTemplates[item.id]}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Verse selector (all CARD_VERSES with daily default reset) */}
      <View
        style={[
          styles.controlBox,
          { backgroundColor: palette.card, borderColor: palette.rule },
        ]}
      >
        <View style={styles.verseControlRow}>
          <Pressable
            onPress={() => handleStepVerse(-1)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.worship.prevItem}
            style={({ pressed }) => [
              styles.iconChip,
              { backgroundColor: palette.paper, borderColor: palette.rule },
              pressed && styles.pressed,
            ]}
          >
            <ChevronLeft size={16} color={palette.ink} />
          </Pressable>

          <View style={styles.verseMeta}>
            <Text numberOfLines={1} style={[styles.verseRefText, { color: palette.ink }]}>
              {activeVerse.ref}
            </Text>
            <Text style={[styles.verseIndexText, { color: palette.muted }]}>
              {`${activeVerse.index + 1} / ${CARD_VERSES.length}`}
            </Text>
          </View>

          {verseIndex !== defaultVerseIndex ? (
            <Pressable
              onPress={() => setVerseIndex(defaultVerseIndex)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t.history.refresh}
              style={({ pressed }) => [
                styles.iconChip,
                { backgroundColor: palette.side, borderColor: palette.rule },
                pressed && styles.pressed,
              ]}
            >
              <RotateCcw size={14} color={palette.accent} />
            </Pressable>
          ) : null}

          <Pressable
            onPress={() => handleStepVerse(1)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t.worship.nextItem}
            style={({ pressed }) => [
              styles.iconChip,
              { backgroundColor: palette.paper, borderColor: palette.rule },
              pressed && styles.pressed,
            ]}
          >
            <ChevronRight size={16} color={palette.ink} />
          </Pressable>
        </View>
      </View>

      {/* Reader identity toggle / quick name editor */}
      <View
        style={[
          styles.controlBox,
          { backgroundColor: palette.card, borderColor: palette.rule },
        ]}
      >
        {editingName ? (
          <View style={styles.nameEditor}>
            <Text style={[styles.nameLabel, { color: palette.muted }]}>{t.profile.nameLabel}</Text>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              maxLength={40}
              autoFocus
              placeholder={t.account.defaultUserName}
              placeholderTextColor={palette.muted}
              style={[
                styles.nameInput,
                {
                  color: palette.ink,
                  backgroundColor: palette.paper,
                  borderColor: palette.rule,
                },
              ]}
              returnKeyType="done"
              onSubmitEditing={() => void handleSaveName()}
            />
            {nameError ? (
              <Text style={[styles.errorText, { color: palette.thap }]}>{nameError}</Text>
            ) : null}
            <View style={styles.inlineBtnRow}>
              <Button
                label={t.profile.cancel}
                variant="outline"
                size="sm"
                onPress={() => setEditingName(false)}
                style={styles.flexBtn}
              />
              <Button
                label={t.profile.save}
                variant="primary"
                size="sm"
                loading={savingName}
                onPress={() => void handleSaveName()}
                style={styles.flexBtn}
              />
            </View>
          </View>
        ) : me.profile ? (
          <View style={styles.identityToggleRow}>
            <Avatar name={me.profile.name} uri={me.profile.avatar} size={38} />
            <View style={styles.identityMeta}>
              <Text numberOfLines={1} style={[styles.identityTitle, { color: palette.ink }]}>
                {t.profile.showOnCard}
              </Text>
              <Text numberOfLines={1} style={[styles.identitySub, { color: palette.muted }]}>
                {me.profile.name}
              </Text>
            </View>
            <Switch
              value={me.onCard}
              onValueChange={(next) => {
                me.setOnCard(next);
                void Haptics.selectionAsync().catch(() => {});
              }}
              trackColor={{ false: palette.rule, true: palette.accent }}
              thumbColor={palette.card}
            />
            <Pressable
              onPress={handleStartEditName}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={t.profile.editLong}
              style={({ pressed }) => [styles.editLink, pressed && styles.pressed]}
            >
              <Text style={[styles.editLinkText, { color: palette.accent }]}>{t.profile.edit}</Text>
            </Pressable>
          </View>
        ) : (
          <Button
            label={t.profile.add}
            variant="ghost"
            size="sm"
            fullWidth
            onPress={handleStartEditName}
            labelStyle={{ color: palette.accent }}
          />
        )}
      </View>

      {shareError ? (
        <Text style={[styles.shareError, { color: palette.thap }]}>{shareError}</Text>
      ) : null}

      {/* Bottom primary actions */}
      <View style={styles.actionRow}>
        <Button
          label={t.streak.shareClose}
          variant="outline"
          onPress={onClose}
          style={styles.flexBtn}
        />
        <Button
          label={t.streak.shareSend}
          variant="primary"
          loading={sharing}
          icon={<Share2 size={16} color={onAccentText} />}
          onPress={() => void handleShare()}
          style={styles.flexBtn}
        />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  segmentedWrap: {
    flexDirection: "row",
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 3,
    marginBottom: SPACING.md,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 36,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.sm,
  },
  segmentText: {
    fontSize: 13,
  },
  previewStage: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  cardFrame: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  sectionLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: SPACING.xs,
  },
  templateStrip: {
    flexDirection: "row",
    gap: SPACING.xs,
    paddingBottom: SPACING.sm,
  },
  templatePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minHeight: 38,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  swatchOuter: {
    width: 16,
    height: 16,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  swatchInner: {
    width: 6,
    height: 6,
    borderRadius: RADII.pill,
  },
  templateLabel: {
    fontSize: 12,
  },
  controlBox: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  verseControlRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  iconChip: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  verseMeta: {
    flex: 1,
    alignItems: "center",
  },
  verseRefText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  verseIndexText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
  },
  identityToggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  identityMeta: {
    flex: 1,
    minWidth: 0,
  },
  identityTitle: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  identitySub: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  editLink: {
    paddingHorizontal: SPACING.xs,
    paddingVertical: SPACING.xs,
  },
  editLinkText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  nameEditor: {
    gap: SPACING.xs,
  },
  nameLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  nameInput: {
    minHeight: SPACING.touchMin,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
  },
  errorText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  inlineBtnRow: {
    flexDirection: "row",
    gap: SPACING.xs,
  },
  shareError: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    textAlign: "center",
    marginBottom: SPACING.xs,
  },
  actionRow: {
    flexDirection: "row",
    gap: SPACING.xs,
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  flexBtn: {
    flex: 1,
  },
  pressed: {
    opacity: 0.78,
  },
});
