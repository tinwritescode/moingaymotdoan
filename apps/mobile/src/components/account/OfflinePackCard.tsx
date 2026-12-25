import type { Locale } from "@moingaymotdoan/core/i18n";
import * as Haptics from "expo-haptics";
import { CheckCircle2, Database, Download, Trash2, X } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import {
  clearContentDiskCache,
  downloadOfflinePack,
  getOfflinePackStatus,
  removeOfflinePack,
  type OfflinePackProgress,
  type OfflinePackStatus,
} from "../../adapters";
import { useLocale, useTheme } from "../../providers";
import { Button, Card } from "../ui";
import { formatFileSize } from "./profile-helpers";

const PACK_LOCALES: readonly Locale[] = ["vi", "en"] as const;

const COPY = {
  vi: {
    heading: "Đọc Offline",
    hint: "Tải gói SQLite trọn bộ 66 sách, 1.189 đoạn, 100 cảm xúc và Thánh ca để đọc & tìm kiếm ngay cả khi không có mạng.",
    autoCacheNote:
      "Bộ nhớ đệm JSON tự động đang bật: mọi đoạn Kinh Thánh, chủ đề cảm xúc và bài Thánh ca bạn đã mở đều được lưu trên máy để đọc lại khi ngoại tuyến.",
    unconfiguredNote:
      "Máy chủ gói SQLite chưa được cấu hình (EXPO_PUBLIC_OFFLINE_PACK_URL). Bộ nhớ đệm JSON tự động vẫn đang hoạt động cho mọi đoạn bạn đã mở.",
    packLabels: {
      vi: "Gói Tiếng Việt (Bản Truyền Thống)",
      en: "Gói Tiếng Anh (BSB)",
    },
    installed: "Đã tải",
    notInstalled: "Chưa tải",
    download: "Tải gói",
    cancel: "Hủy",
    remove: "Gỡ gói",
    removeConfirmTitle: "Gỡ gói đọc offline?",
    removeConfirmBody: "Bạn luôn có thể tải lại bất cứ lúc nào khi có mạng.",
    downloading: (pct: number) => `Đang tải… ${pct}%`,
    downloadFailed:
      "Chưa tải được gói SQLite lúc này. Bộ nhớ đệm JSON tự động vẫn đang lưu các đoạn bạn đã mở.",
    clearCache: "Xóa bộ nhớ đệm JSON",
    cacheCleared: "Đã xóa bộ nhớ đệm JSON.",
    packStats: (books: number, chapters: number) => `${books} sách · ${chapters} đoạn`,
  },
  en: {
    heading: "Offline Reading",
    hint: "Download a full SQLite pack (66 books, 1,189 chapters, 100 moods & worship library) for instant zero-network reading and search.",
    autoCacheNote:
      "Automatic JSON caching is already active: every chapter, mood guide, and hymn you open is saved locally for offline reading.",
    unconfiguredNote:
      "Offline SQLite pack URL (EXPO_PUBLIC_OFFLINE_PACK_URL) is not configured in this build. Automatic JSON caching is already active for all chapters you open.",
    packLabels: {
      vi: "Vietnamese Pack (1926 Traditional)",
      en: "English Pack (BSB)",
    },
    installed: "Installed",
    notInstalled: "Not installed",
    download: "Download",
    cancel: "Cancel",
    remove: "Remove",
    removeConfirmTitle: "Remove offline pack?",
    removeConfirmBody: "You can download it again anytime you are online.",
    downloading: (pct: number) => `Downloading… ${pct}%`,
    downloadFailed:
      "Could not download the SQLite pack right now. Automatic JSON caching remains active for opened chapters.",
    clearCache: "Clear JSON cache",
    cacheCleared: "JSON cache cleared.",
    packStats: (books: number, chapters: number) => `${books} books · ${chapters} chapters`,
  },
} as const;

function isPackUrlExplicitlyConfigured(): boolean {
  const configured = (
    process.env.EXPO_PUBLIC_OFFLINE_PACK_URL ??
    process.env.EXPO_PUBLIC_PACK_MANIFEST_URL ??
    ""
  ).trim();
  return configured.length > 0;
}

export function OfflinePackCard() {
  const { palette, isDark } = useTheme();
  const { locale, t } = useLocale();
  const copy = COPY[locale];
  const packUrlConfigured = isPackUrlExplicitlyConfigured();

  const [statuses, setStatuses] = useState<Partial<Record<Locale, OfflinePackStatus>>>({});
  const [progressByLocale, setProgressByLocale] = useState<
    Partial<Record<Locale, OfflinePackProgress>>
  >({});
  const [busyLocale, setBusyLocale] = useState<Locale | null>(null);
  const [errorByLocale, setErrorByLocale] = useState<Partial<Record<Locale, string>>>({});
  const [clearingCache, setClearingCache] = useState(false);
  const [cacheNotice, setCacheNotice] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const refreshStatuses = useCallback(async () => {
    const [vi, en] = await Promise.all([
      getOfflinePackStatus("vi"),
      getOfflinePackStatus("en"),
    ]);
    setStatuses({ vi, en });
  }, []);

  useEffect(() => {
    void refreshStatuses();
    return () => {
      abortRef.current?.abort();
    };
  }, [refreshStatuses]);

  const handleDownload = async (packLocale: Locale) => {
    setErrorByLocale((prev) => ({ ...prev, [packLocale]: undefined }));
    setBusyLocale(packLocale);
    setProgressByLocale((prev) => ({
      ...prev,
      [packLocale]: { bytesWritten: 0, totalBytes: 0, fraction: 0 },
    }));

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const updated = await downloadOfflinePack(
        packLocale,
        (progress) => {
          setProgressByLocale((prev) => ({ ...prev, [packLocale]: progress }));
        },
        { signal: controller.signal },
      );
      setStatuses((prev) => ({ ...prev, [packLocale]: updated }));
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      if (!controller.signal.aborted) {
        setErrorByLocale((prev) => ({ ...prev, [packLocale]: copy.downloadFailed }));
      }
    } finally {
      abortRef.current = null;
      setBusyLocale(null);
      setProgressByLocale((prev) => ({ ...prev, [packLocale]: undefined }));
    }
  };

  const handleCancelDownload = () => {
    abortRef.current?.abort();
  };

  const handleRemove = (packLocale: Locale) => {
    Alert.alert(copy.removeConfirmTitle, copy.removeConfirmBody, [
      { text: t.history.cancel, style: "cancel" },
      {
        text: copy.remove,
        style: "destructive",
        onPress: () => {
          void (async () => {
            await removeOfflinePack(packLocale);
            await refreshStatuses();
            void Haptics.selectionAsync().catch(() => {});
          })();
        },
      },
    ]);
  };

  const handleClearCache = async () => {
    setClearingCache(true);
    setCacheNotice(null);
    try {
      await clearContentDiskCache();
      setCacheNotice(copy.cacheCleared);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } finally {
      setClearingCache(false);
    }
  };

  const primaryIconColor = isDark ? palette.paper : palette.card;

  return (
    <Card>
      <View style={styles.headerRow}>
        <Database size={16} color={palette.accent} />
        <Text style={[styles.heading, { color: palette.accent }]}>{copy.heading}</Text>
      </View>
      <Text style={[styles.hint, { color: palette.muted }]}>{copy.hint}</Text>

      <View
        style={[
          styles.infoBanner,
          { backgroundColor: palette.side, borderColor: palette.rule },
        ]}
      >
        <Text style={[styles.infoText, { color: palette.ink }]}>
          {packUrlConfigured ? copy.autoCacheNote : copy.unconfiguredNote}
        </Text>
      </View>

      <View style={styles.packList}>
        {PACK_LOCALES.map((packLocale) => {
          const status = statuses[packLocale];
          const installed = status?.installed ?? false;
          const isDownloading = busyLocale === packLocale;
          const progress = progressByLocale[packLocale];
          const pct = Math.round((progress?.fraction ?? 0) * 100);
          const errorMsg = errorByLocale[packLocale];

          return (
            <View
              key={packLocale}
              style={[
                styles.packBox,
                { backgroundColor: palette.paper, borderColor: palette.rule },
              ]}
            >
              <View style={styles.packTopRow}>
                <View style={styles.packMeta}>
                  <Text style={[styles.packName, { color: palette.ink }]}>
                    {copy.packLabels[packLocale]}
                  </Text>
                  <View style={styles.packStatusRow}>
                    {installed ? (
                      <CheckCircle2 size={13} color={palette.cao} />
                    ) : null}
                    <Text
                      style={[
                        styles.packStatusText,
                        { color: installed ? palette.cao : palette.muted },
                      ]}
                    >
                      {installed
                        ? `${copy.installed} · ${formatFileSize(status?.fileSizeBytes ?? 0)}`
                        : copy.notInstalled}
                    </Text>
                  </View>
                  {installed && status && status.bookCount > 0 ? (
                    <Text style={[styles.packStats, { color: palette.muted }]}>
                      {copy.packStats(status.bookCount, status.chapterCount)}
                    </Text>
                  ) : null}
                </View>

                {isDownloading ? (
                  <Button
                    label={copy.cancel}
                    variant="outline"
                    size="sm"
                    icon={<X size={14} color={palette.ink} />}
                    onPress={handleCancelDownload}
                  />
                ) : installed ? (
                  <Button
                    label={copy.remove}
                    variant="danger"
                    size="sm"
                    disabled={busyLocale !== null}
                    icon={<Trash2 size={14} color={palette.thap} />}
                    onPress={() => handleRemove(packLocale)}
                  />
                ) : packUrlConfigured ? (
                  <Button
                    label={copy.download}
                    variant="primary"
                    size="sm"
                    disabled={busyLocale !== null}
                    icon={<Download size={14} color={primaryIconColor} />}
                    onPress={() => void handleDownload(packLocale)}
                  />
                ) : null}
              </View>

              {isDownloading ? (
                <View style={styles.progressWrap}>
                  <View style={[styles.progressTrack, { backgroundColor: palette.rule }]}>
                    <View
                      style={[
                        styles.progressFill,
                        { backgroundColor: palette.accent, width: `${pct}%` },
                      ]}
                    />
                  </View>
                  <View style={styles.progressLabels}>
                    <Text style={[styles.progressText, { color: palette.muted }]}>
                      {copy.downloading(pct)}
                    </Text>
                    {progress && progress.totalBytes > 0 ? (
                      <Text style={[styles.progressText, { color: palette.muted }]}>
                        {formatFileSize(progress.bytesWritten)} /{" "}
                        {formatFileSize(progress.totalBytes)}
                      </Text>
                    ) : null}
                  </View>
                </View>
              ) : null}

              {errorMsg ? (
                <Text style={[styles.errorText, { color: palette.thap }]}>{errorMsg}</Text>
              ) : null}
            </View>
          );
        })}
      </View>

      <View style={[styles.cacheFooter, { borderTopColor: palette.rule }]}>
        <Button
          label={copy.clearCache}
          variant="outline"
          size="sm"
          fullWidth
          loading={clearingCache}
          icon={<Trash2 size={14} color={palette.ink} />}
          onPress={() => void handleClearCache()}
        />
        {cacheNotice ? (
          <Text style={[styles.cacheNotice, { color: palette.accent }]}>{cacheNotice}</Text>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  heading: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  hint: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
    marginTop: SPACING.xs,
  },
  infoBanner: {
    marginTop: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
  },
  infoText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  packList: {
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  packBox: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  packTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  packMeta: {
    flex: 1,
    gap: 2,
  },
  packName: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 14,
  },
  packStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  packStatusText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  packStats: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
  },
  progressWrap: {
    gap: 4,
    marginTop: 4,
  },
  progressTrack: {
    height: 6,
    borderRadius: RADII.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: RADII.pill,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  progressText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
  errorText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  cacheFooter: {
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: SPACING.xs,
  },
  cacheNotice: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
    textAlign: "center",
  },
});
