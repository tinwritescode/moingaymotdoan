import { MAX_NAME_LENGTH } from "@moingaymotdoan/core/profile";
import * as Haptics from "expo-haptics";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Camera, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useAuth, useLocale, useProfile, useTheme } from "../../providers";
import { Avatar, BottomSheetModal, Button } from "../ui";
import {
  AVATAR_TARGET_SIZE,
  compressAvatarWithLadder,
  computeSquareCrop,
  isValidAvatarDataUrl,
  validateProfileDraft,
} from "./profile-helpers";

export type ProfileEditorModalProps = {
  visible: boolean;
  onClose: () => void;
};

/**
 * Center-crops and resizes a local or remote image URI to a 256px square JPEG data URL
 * guaranteed to fit inside `MAX_AVATAR_LENGTH` (100,000 chars).
 */
async function convertUriToSquareJpegDataUrl(
  uri: string,
  knownWidth?: number,
  knownHeight?: number,
): Promise<string | null> {
  const probeContext = ImageManipulator.manipulate(uri);
  let width = knownWidth ?? 0;
  let height = knownHeight ?? 0;

  try {
    if (width <= 0 || height <= 0) {
      const probed = await probeContext.renderAsync();
      width = probed.width;
      height = probed.height;
      probed.release();
    }
  } catch {
    probeContext.release();
    return null;
  }
  probeContext.release();

  const crop = computeSquareCrop(width, height);
  const context = ImageManipulator.manipulate(uri);
  if (crop && (crop.width !== width || crop.height !== height)) {
    context.crop(crop);
  }
  context.resize({ width: AVATAR_TARGET_SIZE, height: AVATAR_TARGET_SIZE });

  let rendered: Awaited<ReturnType<typeof context.renderAsync>> | null = null;
  try {
    rendered = await context.renderAsync();
    const imgRef = rendered;
    return await compressAvatarWithLadder(async (quality) => {
      const saved = await imgRef.saveAsync({
        format: SaveFormat.JPEG,
        compress: quality,
        base64: true,
      });
      return saved.base64 ?? null;
    });
  } catch {
    return null;
  } finally {
    rendered?.release();
    context.release();
  }
}

export function ProfileEditorModal({ visible, onClose }: ProfileEditorModalProps) {
  const { palette } = useTheme();
  const { t, locale } = useLocale();
  const { user } = useAuth();
  const { profile, onCard, setOnCard, save } = useProfile();

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setName(profile?.name ?? user?.name ?? "");
    setAvatar(profile?.avatar ?? user?.avatarUrl ?? null);
    setError(null);
  }, [visible, profile, user]);

  const handlePickPhoto = async () => {
    setError(null);
    setPicking(true);
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setError(
          locale === "en"
            ? "Photo library access is needed to pick an avatar."
            : "Cần quyền truy cập thư viện ảnh để chọn ảnh đại diện.",
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
      if (result.canceled || !result.assets || result.assets.length === 0) return;

      const asset = result.assets[0];
      const dataUrl = await convertUriToSquareJpegDataUrl(
        asset.uri,
        asset.width,
        asset.height,
      );
      if (dataUrl) {
        setAvatar(dataUrl);
        void Haptics.selectionAsync().catch(() => {});
      } else {
        setError(t.profile.photoFailed);
      }
    } catch {
      setError(t.profile.photoFailed);
    } finally {
      setPicking(false);
    }
  };

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      // WorkOS remote photo URLs cannot be sent verbatim (DB CHECK requires JPEG data URL or null).
      let storedAvatar: string | null = avatar;
      if (storedAvatar && !isValidAvatarDataUrl(storedAvatar)) {
        storedAvatar = await convertUriToSquareJpegDataUrl(storedAvatar);
      }

      const validated = validateProfileDraft(name, storedAvatar);
      if (!validated.ok) {
        setError(
          validated.reason === "invalid_avatar" ? t.profile.photoFailed : t.profile.saveFailed,
        );
        return;
      }

      await save(validated.profile);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      onClose();
    } catch {
      setError(t.profile.saveFailed);
    } finally {
      setSaving(false);
    }
  };

  const trimmedLength = [...name.normalize("NFC").trim()].length;
  const canSave = !saving && !picking && trimmedLength >= 1 && trimmedLength <= MAX_NAME_LENGTH;

  return (
    <BottomSheetModal visible={visible} onClose={onClose} title={t.profile.editLong}>
      <View style={styles.container}>
        {/* Avatar picker row */}
        <View style={styles.avatarRow}>
          <Avatar name={name || user?.name} uri={avatar} size={64} />
          <View style={styles.photoActions}>
            <Button
              label={avatar ? t.profile.changePhoto : t.profile.addPhoto}
              variant="outline"
              size="sm"
              loading={picking}
              disabled={saving}
              icon={<Camera size={15} color={palette.ink} />}
              onPress={() => void handlePickPhoto()}
            />
            {avatar ? (
              <Button
                label={t.profile.removePhoto}
                variant="ghost"
                size="sm"
                disabled={saving || picking}
                icon={<Trash2 size={14} color={palette.muted} />}
                onPress={() => {
                  setAvatar(null);
                  setError(null);
                }}
              />
            ) : null}
          </View>
        </View>

        {/* Display name field */}
        <View style={styles.fieldGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.label, { color: palette.muted }]}>{t.profile.nameLabel}</Text>
            <Text style={[styles.charCount, { color: palette.muted }]}>
              {trimmedLength}/{MAX_NAME_LENGTH}
            </Text>
          </View>
          <TextInput
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (error) setError(null);
            }}
            maxLength={MAX_NAME_LENGTH}
            placeholder={t.account.defaultUserName}
            placeholderTextColor={palette.muted}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="done"
            editable={!saving}
            style={[
              styles.input,
              {
                backgroundColor: palette.card,
                borderColor: palette.rule,
                color: palette.ink,
              },
            ]}
          />
        </View>

        {/* Share card identity toggle */}
        <View
          style={[
            styles.toggleRow,
            { backgroundColor: palette.card, borderColor: palette.rule },
          ]}
        >
          <View style={styles.toggleText}>
            <Text style={[styles.toggleTitle, { color: palette.ink }]}>
              {t.profile.showOnCard}
            </Text>
          </View>
          <Switch
            value={onCard}
            onValueChange={(next) => {
              void Haptics.selectionAsync().catch(() => {});
              setOnCard(next);
            }}
            trackColor={{ false: palette.rule, true: palette.accent }}
            thumbColor={palette.card}
          />
        </View>

        {error ? (
          <Text accessibilityRole="alert" style={[styles.errorText, { color: palette.thap }]}>
            {error}
          </Text>
        ) : null}

        {/* Cancel / Save buttons */}
        <View style={styles.footerBtns}>
          <Button
            label={t.profile.cancel}
            variant="outline"
            disabled={saving}
            onPress={onClose}
            style={styles.halfBtn}
          />
          <Button
            label={t.profile.save}
            variant="primary"
            loading={saving}
            disabled={!canSave}
            onPress={() => void handleSave()}
            style={styles.halfBtn}
          />
        </View>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  photoActions: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: SPACING.xs,
  },
  fieldGroup: {
    gap: SPACING.xs,
  },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  label: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  charCount: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
  input: {
    minHeight: SPACING.touchMin + 4,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 16,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  toggleText: {
    flex: 1,
  },
  toggleTitle: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 14,
  },
  errorText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  footerBtns: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  halfBtn: {
    flex: 1,
  },
});
