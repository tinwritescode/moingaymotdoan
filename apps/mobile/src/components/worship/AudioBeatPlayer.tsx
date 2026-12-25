import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import * as Haptics from "expo-haptics";
import { Pause, Play, RotateCcw, RotateCw, Volume2, WifiOff } from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { formatAudioTime } from "./worship-helpers";

export type AudioBeatPlayerProps = {
  /** Remote MP3 URL (e.g. `thanhCaBeatUrl(hymn.number)` or `hymn.mp3Url`). */
  url: string;
  /** Concise label shown above the scrubber (e.g. `Beat · Thánh ca #1`). */
  label: string;
  /** Optional subtitle (e.g. hymn title). */
  subtitle?: string;
};

const LOAD_TIMEOUT_MS = 12_000;

const COPY = {
  vi: {
    loading: "Đang tải âm thanh…",
    offlineError: "Không phát được âm thanh. Kiểm tra kết nối mạng hoặc thử lại sau.",
    retry: "Thử lại",
    play: "Phát",
    pause: "Tạm dừng",
    rewind10: "Lùi 10 giây",
    forward10: "Tiến 10 giây",
  },
  en: {
    loading: "Loading audio…",
    offlineError: "Unable to play audio. Check your connection or try again.",
    retry: "Retry",
    play: "Play",
    pause: "Pause",
    rewind10: "Rewind 10 seconds",
    forward10: "Forward 10 seconds",
  },
} as const;

export function AudioBeatPlayer({ url, label, subtitle }: AudioBeatPlayerProps) {
  const { palette, isDark } = useTheme();
  const { locale } = useLocale();
  const copy = COPY[locale];

  const player = useAudioPlayer(url, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);

  const [barWidth, setBarWidth] = useState(0);
  const [localError, setLocalError] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const autoPlayOnRetryRef = useRef(false);

  // Allow playback in silent mode and when the device screen locks (matches `app.config.ts`).
  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: "doNotMix",
    }).catch(() => {});
  }, []);

  // Reset error state when URL changes.
  useEffect(() => {
    setLocalError(null);
    setTimedOut(false);
  }, [url]);

  // Timeout guard when offline so the spinner settles cleanly into an offline fallback.
  useEffect(() => {
    if (status.isLoaded || status.playing || status.error || localError) {
      setTimedOut(false);
      return;
    }
    const timer = setTimeout(() => {
      setTimedOut(true);
    }, LOAD_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [status.isLoaded, status.playing, status.error, localError, url, retryCount]);

  // Resume playback after retry completes loading.
  useEffect(() => {
    if (autoPlayOnRetryRef.current && status.isLoaded) {
      autoPlayOnRetryRef.current = false;
      try {
        player.play();
      } catch {
        setLocalError(copy.offlineError);
      }
    }
  }, [status.isLoaded, player, copy.offlineError]);

  const errorMessage = status.error || localError || (timedOut ? copy.offlineError : null);
  const isBusy = !errorMessage && (!status.isLoaded || status.isBuffering);
  const duration = Number.isFinite(status.duration) && status.duration > 0 ? status.duration : 0;
  const currentTime =
    Number.isFinite(status.currentTime) && status.currentTime >= 0
      ? Math.min(status.currentTime, duration || status.currentTime)
      : 0;
  const progress = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;

  const handlePlayPause = useCallback(() => {
    void Haptics.selectionAsync().catch(() => {});
    setLocalError(null);
    setTimedOut(false);
    try {
      if (status.playing) {
        player.pause();
      } else {
        if (duration > 0 && (status.didJustFinish || currentTime >= duration - 0.35)) {
          void player.seekTo(0).then(() => player.play());
        } else {
          player.play();
        }
      }
    } catch {
      setLocalError(copy.offlineError);
    }
  }, [status.playing, status.didJustFinish, duration, currentTime, player, copy.offlineError]);

  const handleSeekRelative = useCallback(
    (deltaSec: number) => {
      if (!status.isLoaded || duration <= 0) return;
      const target = Math.max(0, Math.min(duration, currentTime + deltaSec));
      void player.seekTo(target).catch(() => {});
    },
    [status.isLoaded, duration, currentTime, player],
  );

  const handleBarPress = useCallback(
    (event: GestureResponderEvent) => {
      if (!status.isLoaded || duration <= 0 || barWidth <= 0) return;
      const ratio = Math.min(1, Math.max(0, event.nativeEvent.locationX / barWidth));
      void player.seekTo(ratio * duration).catch(() => {});
    },
    [status.isLoaded, duration, barWidth, player],
  );

  const handleRetry = useCallback(() => {
    setLocalError(null);
    setTimedOut(false);
    setRetryCount((c) => c + 1);
    autoPlayOnRetryRef.current = true;
    try {
      player.replace(url);
    } catch {
      autoPlayOnRetryRef.current = false;
      setLocalError(copy.offlineError);
    }
  }, [player, url, copy.offlineError]);

  const handleBarLayout = useCallback((e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  }, []);

  const primaryIconColor = isDark ? palette.paper : palette.card;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.paper, borderColor: palette.rule },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={[styles.badgeIcon, { backgroundColor: palette.side }]}>
          <Volume2 size={14} color={palette.accent} />
        </View>
        <View style={styles.labelWrap}>
          <Text numberOfLines={1} style={[styles.label, { color: palette.ink }]}>
            {label}
          </Text>
          {subtitle ? (
            <Text numberOfLines={1} style={[styles.subtitle, { color: palette.muted }]}>
              {subtitle}
            </Text>
          ) : null}
        </View>
      </View>

      {errorMessage ? (
        <View
          style={[
            styles.errorBox,
            { backgroundColor: palette.card, borderColor: palette.thap },
          ]}
        >
          <WifiOff size={16} color={palette.thap} />
          <Text style={[styles.errorText, { color: palette.thap }]}>{copy.offlineError}</Text>
          <Pressable
            onPress={handleRetry}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.retryBtn,
              { borderColor: palette.rule, backgroundColor: palette.paper },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.retryLabel, { color: palette.accent }]}>{copy.retry}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.controlsWrap}>
          <View style={styles.transportRow}>
            <Pressable
              onPress={() => handleSeekRelative(-10)}
              disabled={!status.isLoaded || duration <= 0}
              accessibilityRole="button"
              accessibilityLabel={copy.rewind10}
              style={({ pressed }) => [
                styles.skipBtn,
                { borderColor: palette.rule, backgroundColor: palette.card },
                (!status.isLoaded || duration <= 0) && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <RotateCcw size={15} color={palette.muted} />
              <Text style={[styles.skipText, { color: palette.muted }]}>10s</Text>
            </Pressable>

            <Pressable
              onPress={handlePlayPause}
              accessibilityRole="button"
              accessibilityLabel={status.playing ? copy.pause : copy.play}
              style={({ pressed }) => [
                styles.playBtn,
                { backgroundColor: palette.accent },
                pressed && styles.pressed,
              ]}
            >
              {isBusy ? (
                <ActivityIndicator size="small" color={primaryIconColor} />
              ) : status.playing ? (
                <Pause size={18} color={primaryIconColor} />
              ) : (
                <Play size={18} color={primaryIconColor} />
              )}
            </Pressable>

            <Pressable
              onPress={() => handleSeekRelative(10)}
              disabled={!status.isLoaded || duration <= 0}
              accessibilityRole="button"
              accessibilityLabel={copy.forward10}
              style={({ pressed }) => [
                styles.skipBtn,
                { borderColor: palette.rule, backgroundColor: palette.card },
                (!status.isLoaded || duration <= 0) && styles.disabled,
                pressed && styles.pressed,
              ]}
            >
              <RotateCw size={15} color={palette.muted} />
              <Text style={[styles.skipText, { color: palette.muted }]}>10s</Text>
            </Pressable>
          </View>

          <View style={styles.scrubberWrap}>
            <Pressable
              onPress={handleBarPress}
              onLayout={handleBarLayout}
              hitSlop={10}
              accessibilityRole="adjustable"
              style={styles.trackTouch}
            >
              <View style={[styles.trackBg, { backgroundColor: palette.rule }]}>
                <View
                  style={[
                    styles.trackFill,
                    { backgroundColor: palette.accent, width: `${Math.round(progress * 100)}%` },
                  ]}
                />
              </View>
            </Pressable>
            <View style={styles.timeRow}>
              <Text style={[styles.timeText, { color: palette.muted }]}>
                {isBusy && duration === 0 ? copy.loading : formatAudioTime(currentTime)}
              </Text>
              <Text style={[styles.timeText, { color: palette.muted }]}>
                {duration > 0 ? formatAudioTime(duration) : "--:--"}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    padding: SPACING.sm,
    gap: SPACING.sm,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  badgeIcon: {
    width: 28,
    height: 28,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  labelWrap: {
    flex: 1,
  },
  label: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 13,
  },
  subtitle: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
  },
  errorText: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  retryBtn: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  retryLabel: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
  },
  controlsWrap: {
    gap: SPACING.xs,
  },
  transportRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  playBtn: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  skipBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 36,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  skipText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 11,
  },
  scrubberWrap: {
    gap: 2,
  },
  trackTouch: {
    paddingVertical: SPACING.xs,
    justifyContent: "center",
  },
  trackBg: {
    height: 5,
    borderRadius: RADII.pill,
    overflow: "hidden",
  },
  trackFill: {
    height: "100%",
    borderRadius: RADII.pill,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  timeText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
  pressed: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.4,
  },
});
