import { sampleReminder, zonePlace } from "@moingaymotdoan/core/streak";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  Bell,
  BookDown,
  ExternalLink,
  Globe,
  SlidersHorizontal,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type LayoutChangeEvent,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import {
  getReminderPermissionStatusAsync,
  type ReminderPermissionStatus,
} from "../adapters";
import {
  buildEbookBundles,
  DisplayControlsInline,
  OfflinePackCard,
  REMINDER_HOURS,
} from "../components/account";
import { Button, Card, Screen, SectionHeader } from "../components/ui";
import { getContentBaseUrl } from "../config/env";
import { useLocale, useStreak, useTheme } from "../providers";

function resolveDeviceZonePlace(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz ? zonePlace(tz) : null;
  } catch {
    return null;
  }
}

export default function SettingsScreen() {
  const router = useRouter();
  const { section } = useLocalSearchParams<{ section?: string }>();
  const { palette, isDark } = useTheme();
  const { locale, setLocale, t } = useLocale();
  const streak = useStreak();

  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const sectionsYRef = useRef<number | null>(null);
  const ebookYRef = useRef<number | null>(null);
  const scrolledToEbookRef = useRef(false);

  const [permissionStatus, setPermissionStatus] =
    useState<ReminderPermissionStatus>("undetermined");
  const [togglingReminder, setTogglingReminder] = useState(false);

  const tryScrollToEbook = useCallback(() => {
    if (section !== "ebook" || scrolledToEbookRef.current) return;
    if (sectionsYRef.current === null || ebookYRef.current === null) return;
    scrolledToEbookRef.current = true;
    const targetY = Math.max(0, sectionsYRef.current + ebookYRef.current - SPACING.md);
    scrollRef.current?.scrollTo({ y: targetY, animated: true });
  }, [section]);

  useEffect(() => {
    if (section !== "ebook") {
      scrolledToEbookRef.current = false;
      return;
    }
    tryScrollToEbook();
  }, [section, tryScrollToEbook]);

  const handleSectionsLayout = useCallback(
    (e: LayoutChangeEvent) => {
      sectionsYRef.current = e.nativeEvent.layout.y;
      tryScrollToEbook();
    },
    [tryScrollToEbook],
  );

  const handleEbookLayout = useCallback(
    (e: LayoutChangeEvent) => {
      ebookYRef.current = e.nativeEvent.layout.y;
      tryScrollToEbook();
    },
    [tryScrollToEbook],
  );

  const place = useMemo(() => resolveDeviceZonePlace(), []);
  const ebookInfo = useMemo(
    () => buildEbookBundles(locale, getContentBaseUrl()),
    [locale],
  );
  const completeBundle = ebookInfo.bundles[0];
  const sample = useMemo(
    () => sampleReminder(streak.state, locale),
    [streak.state, locale],
  );

  useEffect(() => {
    let active = true;
    void getReminderPermissionStatusAsync().then((status) => {
      if (active) setPermissionStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleReminder = async (next: boolean) => {
    setTogglingReminder(true);
    try {
      const enabled = await streak.setReminderEnabled(next);
      const status = await getReminderPermissionStatusAsync();
      setPermissionStatus(status);
      if (enabled) {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => {},
        );
      } else {
        void Haptics.selectionAsync().catch(() => {});
      }
    } finally {
      setTogglingReminder(false);
    }
  };

  const openExternal = (url: string) => {
    void Linking.openURL(url).catch(() => {});
  };

  const activeTextColor = isDark ? palette.paper : palette.card;

  return (
    <Screen edges={["top", "left", "right", "bottom"]} padded={false} constrainWidth={false}>
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.topRow}>
          <Button
            label={t.tour.back}
            variant="ghost"
            size="sm"
            icon={<ArrowLeft size={16} color={palette.muted} />}
            onPress={() => router.back()}
          />
        </View>

        <SectionHeader
          kicker={t.settings.kicker}
          title={t.settings.heading}
          subtitle={t.settings.intro}
          style={styles.header}
        />

        <View onLayout={handleSectionsLayout} style={styles.sections}>
        {/* 1. Display (7 themes, 3 scales, 6 reading fonts) */}
        <Card>
          <View style={styles.sectionTitleRow}>
            <SlidersHorizontal size={15} color={palette.accent} />
            <Text style={[styles.sectionHeading, { color: palette.accent }]}>
              {t.settings.displayHeading}
            </Text>
          </View>
          <View style={styles.sectionBody}>
            <DisplayControlsInline />
          </View>
        </Card>

        {/* 2. Language */}
        <Card>
          <View style={styles.sectionTitleRow}>
            <Globe size={15} color={palette.accent} />
            <Text style={[styles.sectionHeading, { color: palette.accent }]}>
              {t.settings.languageHeading}
            </Text>
          </View>
          <Text style={[styles.hint, { color: palette.muted }]}>
            {t.settings.languageHint}
          </Text>

          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={t.settings.languageHeading}
            style={[
              styles.segmentWrap,
              { backgroundColor: palette.paper, borderColor: palette.rule },
            ]}
          >
            <Pressable
              onPress={() => {
                void Haptics.selectionAsync().catch(() => {});
                setLocale("vi");
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: locale === "vi" }}
              style={[
                styles.segmentBtn,
                locale === "vi" && { backgroundColor: palette.accent },
              ]}
            >
              <Text
                style={[
                  styles.segmentLabel,
                  { color: locale === "vi" ? activeTextColor : palette.muted },
                ]}
              >
                Tiếng Việt
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                void Haptics.selectionAsync().catch(() => {});
                setLocale("en");
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: locale === "en" }}
              style={[
                styles.segmentBtn,
                locale === "en" && { backgroundColor: palette.accent },
              ]}
            >
              <Text
                style={[
                  styles.segmentLabel,
                  { color: locale === "en" ? activeTextColor : palette.muted },
                ]}
              >
                English
              </Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => openExternal(t.footer.contributeLanguageUrl)}
            accessibilityRole="link"
            style={styles.contributeLink}
          >
            <Text style={[styles.contributeText, { color: palette.muted }]}>
              {t.footer.contributeLanguage}
            </Text>
            <ExternalLink size={12} color={palette.muted} />
          </Pressable>
        </Card>

        {/* 3. Daily reading reminder */}
        <Card>
          <View style={styles.sectionTitleRow}>
            <Bell size={15} color={palette.accent} />
            <Text style={[styles.sectionHeading, { color: palette.accent }]}>
              {t.settings.reminderHeading}
            </Text>
          </View>
          <Text style={[styles.hint, { color: palette.muted }]}>
            {t.settings.reminderHint}
          </Text>

          <View
            style={[
              styles.switchRow,
              { backgroundColor: palette.paper, borderColor: palette.rule },
            ]}
          >
            <View style={styles.switchMeta}>
              <Text style={[styles.switchTitle, { color: palette.ink }]}>
                {t.streak.remindMe(streak.remindHour, place)}
              </Text>
              <Text style={[styles.switchSub, { color: palette.muted }]}>
                {streak.reminderEnabled
                  ? locale === "en"
                    ? "Scheduled on this device (works offline)"
                    : "Đã đặt lịch trên thiết bị (hoạt động cả khi offline)"
                  : locale === "en"
                    ? "Off"
                    : "Đang tắt"}
              </Text>
            </View>
            <Switch
              value={streak.reminderEnabled}
              disabled={togglingReminder}
              onValueChange={(next) => void handleToggleReminder(next)}
              trackColor={{ false: palette.rule, true: palette.accent }}
              thumbColor={palette.card}
            />
          </View>

          {permissionStatus === "denied" ? (
            <View
              style={[
                styles.permissionBox,
                { backgroundColor: palette.paper, borderColor: palette.thap },
              ]}
            >
              <Text style={[styles.permissionText, { color: palette.thap }]}>
                {locale === "en"
                  ? "Notification permission is turned off in system settings. Enable notifications for this app to receive daily reminders."
                  : "Quyền thông báo đang bị tắt trong Cài đặt thiết bị. Hãy bật thông báo cho ứng dụng để nhận lời nhắc mỗi ngày."}
              </Text>
              <Button
                label={locale === "en" ? "Open system settings" : "Mở Cài đặt thiết bị"}
                variant="outline"
                size="sm"
                onPress={() => void Linking.openSettings().catch(() => {})}
                style={styles.settingsBtn}
              />
            </View>
          ) : null}

          {/* Hour selector (6:00 – 23:00) */}
          <Text style={[styles.hourLabel, { color: palette.muted }]}>
            {t.streak.remindHourLabel(place)}
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.hourScroll}
          >
            {REMINDER_HOURS.map((hour) => {
              const active = streak.remindHour === hour;
              return (
                <Pressable
                  key={hour}
                  onPress={() => {
                    void Haptics.selectionAsync().catch(() => {});
                    streak.setRemindHour(hour);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.hourPill,
                    {
                      backgroundColor: active ? palette.accent : palette.paper,
                      borderColor: active ? palette.accent : palette.rule,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.hourPillText,
                      { color: active ? activeTextColor : palette.ink },
                    ]}
                  >
                    {hour}:00
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {streak.reminderEnabled ? (
            <View
              style={[
                styles.sampleBox,
                { backgroundColor: palette.side, borderColor: palette.rule },
              ]}
            >
              <Text style={[styles.sampleTitle, { color: palette.accent }]}>
                {sample.title}
              </Text>
              <Text style={[styles.sampleBody, { color: palette.ink }]}>
                {sample.body}
              </Text>
            </View>
          ) : null}
        </Card>

        {/* 4. Offline SQLite Pack Manager */}
        <OfflinePackCard />

        {/* 5. Ebook EPUB Downloads */}
        <View onLayout={handleEbookLayout}>
          <Card>
            <View style={styles.sectionTitleRow}>
              <BookDown size={15} color={palette.accent} />
              <Text style={[styles.sectionHeading, { color: palette.accent }]}>
                {t.ebook.kicker} · EPUB
              </Text>
            </View>
            <Text style={[styles.hint, { color: palette.muted }]}>{t.ebook.intro}</Text>

            <View style={styles.ebookButtons}>
              {completeBundle ? (
                <>
                  <Button
                    label={`${t.ebook.conciseEdition} · EPUB`}
                    variant="secondary"
                    fullWidth
                    icon={<BookDown size={15} color={palette.accent} />}
                    onPress={() => openExternal(completeBundle.conciseUrl)}
                  />
                  <Button
                    label={`${t.ebook.fullTextEdition} · EPUB`}
                    variant="outline"
                    fullWidth
                    icon={<BookDown size={15} color={palette.ink} />}
                    onPress={() => openExternal(completeBundle.fullTextUrl)}
                  />
                </>
              ) : null}
              <Button
                label={
                  locale === "en"
                    ? "Browse all EPUB editions (Kindle / Apple Books)"
                    : "Xem tất cả bản Ebook (Kindle / Apple Books)"
                }
                variant="ghost"
                fullWidth
                trailingIcon={<ExternalLink size={14} color={palette.muted} />}
                onPress={() => openExternal(ebookInfo.pageUrl)}
              />
            </View>
          </Card>
        </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.pageGutter,
    paddingBottom: SPACING.xxl,
    width: "100%",
    maxWidth: SPACING.readerMaxWidth + SPACING.pageGutter * 2,
    alignSelf: "center",
  },
  topRow: {
    flexDirection: "row",
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  sections: {
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  sectionHeading: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  sectionBody: {
    marginTop: SPACING.md,
  },
  hint: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
    marginTop: SPACING.xs,
  },
  segmentWrap: {
    flexDirection: "row",
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 4,
    gap: 4,
    marginTop: SPACING.md,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 14,
  },
  contributeLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: SPACING.sm,
  },
  contributeText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    textDecorationLine: "underline",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    marginTop: SPACING.md,
    padding: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  switchMeta: {
    flex: 1,
    gap: 2,
  },
  switchTitle: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 14,
  },
  switchSub: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  permissionBox: {
    marginTop: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
    gap: SPACING.xs,
  },
  permissionText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  settingsBtn: {
    alignSelf: "flex-start",
  },
  hourLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  hourScroll: {
    gap: SPACING.xs,
    paddingVertical: 2,
  },
  hourPill: {
    minWidth: 62,
    minHeight: 38,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  hourPillText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
    fontVariant: ["tabular-nums"],
  },
  sampleBox: {
    marginTop: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
    gap: 2,
  },
  sampleTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 12,
  },
  sampleBody: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  ebookButtons: {
    marginTop: SPACING.md,
    gap: SPACING.xs,
  },
});
