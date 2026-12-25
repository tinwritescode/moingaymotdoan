import { formatAuthError } from "@moingaymotdoan/core/auth";
import { useRouter } from "expo-router";
import {
  BookDown,
  FileText,
  History,
  LogOut,
  Mail,
  Pencil,
  Settings,
  Shield,
  UserCheck,
} from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { EbookSheet, NavRow, ProfileEditorModal } from "../../components/account";
import {
  Avatar,
  Button,
  Card,
  Screen,
  SectionHeader,
  Skeleton,
  WeeklyDots,
} from "../../components/ui";
import { useAuth, useHistory, useLocale, useProfile, useStreak, useTheme } from "../../providers";

export default function AccountTabScreen() {
  const router = useRouter();
  const { palette, font, isDark } = useTheme();
  const { locale, t } = useLocale();
  const auth = useAuth();
  const { stats } = useHistory();
  const streak = useStreak();
  const me = useProfile();

  const [editingProfile, setEditingProfile] = useState(false);
  const [ebookOpen, setEbookOpen] = useState(false);

  const authErrorMessage = useMemo(
    () => formatAuthError(auth.error, locale),
    [auth.error, locale],
  );

  // Follow post-login returnTo redirect (matches web account-page behavior).
  useEffect(() => {
    const target = auth.redirectReturnTo;
    if (!target) return;
    auth.clearRedirectReturnTo();
    if (target === "/history" || target === "/lich-su" || target === "/en/history") {
      router.push("/(tabs)/history");
    }
  }, [auth, router]);

  const displayName = me.profile?.name ?? auth.user?.name ?? t.account.defaultUserName;
  const displayAvatar = me.profile?.avatar ?? auth.user?.avatarUrl ?? null;

  return (
    <Screen scroll>
      <View style={styles.header}>
        <SectionHeader kicker={t.dock.me} title={t.settings.accountRowTitle} />
      </View>

      {/* Main Auth / Profile Card */}
      {!auth.initialized ? (
        <Card padding="lg" style={styles.mainCard}>
          <View style={styles.skeletonProfileRow}>
            <Skeleton width={56} height={56} radius={RADII.pill} />
            <View style={styles.skeletonMeta}>
              <Skeleton width="42%" height={12} />
              <Skeleton width="66%" height={20} style={{ marginTop: 8 }} />
              <Skeleton width="52%" height={12} style={{ marginTop: 6 }} />
            </View>
          </View>
          <Skeleton width="100%" height={46} radius={RADII.pill} style={{ marginTop: 20 }} />
          <Skeleton width="100%" height={46} radius={RADII.pill} style={{ marginTop: 10 }} />
        </Card>
      ) : !auth.user ? (
        <Card padding="lg" style={styles.mainCard}>
          <Text style={[styles.kicker, { color: palette.accent }]}>
            {t.account.syncKicker}
          </Text>
          <Text
            style={[
              styles.authHeading,
              { color: palette.ink, fontFamily: font.nativeFamily.semibold },
            ]}
          >
            {t.account.signInHeading}
          </Text>
          <Text style={[styles.authDesc, { color: palette.muted }]}>
            {t.account.signInDesc}
          </Text>

          {authErrorMessage ? (
            <View
              accessibilityRole="alert"
              style={[
                styles.errorAlert,
                { backgroundColor: palette.paper, borderColor: palette.thap },
              ]}
            >
              <Text style={[styles.errorText, { color: palette.thap }]}>
                {authErrorMessage}
              </Text>
            </View>
          ) : null}

          {auth.configured ? (
            <View style={styles.authButtons}>
              <Button
                label={auth.loading ? t.account.redirecting : t.account.signInBtn}
                variant="primary"
                size="lg"
                fullWidth
                loading={auth.loading}
                haptic
                onPress={() => void auth.signIn()}
              />
              <Button
                label={t.account.signUpBtn}
                variant="secondary"
                size="lg"
                fullWidth
                disabled={auth.loading}
                haptic
                onPress={() => void auth.signUp()}
              />
            </View>
          ) : (
            <View
              style={[
                styles.localInfoBox,
                { backgroundColor: palette.side, borderColor: palette.rule },
              ]}
            >
              <Text style={[styles.localInfoText, { color: palette.ink }]}>
                {t.account.notConfiguredBefore}
                <Text
                  accessibilityRole="link"
                  onPress={() => router.push("/(tabs)/history")}
                  style={[styles.inlineLink, { color: palette.accent }]}
                >
                  {t.account.notConfiguredLink}
                </Text>
                {t.account.notConfiguredAfter}
              </Text>
            </View>
          )}

          <Text
            style={[
              styles.footnote,
              { color: palette.muted, borderTopColor: palette.rule },
            ]}
          >
            {t.account.securityFootnote}
          </Text>
        </Card>
      ) : (
        <Card padding="lg" style={styles.mainCard}>
          {/* User identity header */}
          <View style={styles.profileRow}>
            <Avatar name={displayName} uri={displayAvatar} size={56} />
            <View style={styles.profileMeta}>
              <Text style={[styles.syncBadge, { color: palette.accent }]}>
                {t.account.syncingBadge}
              </Text>
              <Text
                numberOfLines={1}
                style={[
                  styles.profileName,
                  { color: palette.ink, fontFamily: font.nativeFamily.semibold },
                ]}
              >
                {displayName}
              </Text>
              <Text numberOfLines={1} style={[styles.profileEmail, { color: palette.muted }]}>
                {auth.user.email}
              </Text>
            </View>
            <Pressable
              onPress={() => setEditingProfile(true)}
              accessibilityRole="button"
              accessibilityLabel={t.profile.editLong}
              style={({ pressed }) => [
                styles.editPill,
                { backgroundColor: palette.side },
                pressed && styles.pressed,
              ]}
            >
              <Pencil size={13} color={palette.accent} />
              <Text style={[styles.editLabel, { color: palette.accent }]}>
                {t.profile.edit}
              </Text>
            </Pressable>
          </View>

          {/* 3 Reading Stats Cards */}
          <View style={styles.statsGrid}>
            <View
              style={[
                styles.statBox,
                { backgroundColor: palette.paper, borderColor: palette.rule },
              ]}
            >
              <Text style={[styles.statNumber, { color: palette.ink }]}>
                {stats.chaptersRead}
              </Text>
              <Text style={[styles.statLabel, { color: palette.muted }]}>
                {t.account.chaptersSeen(stats.chaptersRead)}
              </Text>
            </View>

            <View
              style={[
                styles.statBox,
                { backgroundColor: palette.paper, borderColor: palette.rule },
              ]}
            >
              <Text style={[styles.statNumber, { color: palette.accent }]}>
                {stats.chaptersCompleted}
              </Text>
              <Text style={[styles.statLabel, { color: palette.muted }]}>
                {t.account.chaptersCompleted}
              </Text>
            </View>

            <View
              style={[
                styles.statBox,
                { backgroundColor: palette.paper, borderColor: palette.rule },
              ]}
            >
              <Text style={[styles.statNumber, { color: palette.ink }]}>
                {streak.state.days}
              </Text>
              <Text style={[styles.statLabel, { color: palette.muted }]}>
                {t.account.dayStreak}
              </Text>
              <WeeklyDots dotSize={6} style={styles.dots} />
            </View>
          </View>

          {/* History CTA & Sign Out */}
          <View style={styles.profileActions}>
            <Button
              label={t.account.openHistoryBtn}
              variant="primary"
              haptic
              icon={<History size={15} color={isDark ? palette.paper : palette.card} />}
              onPress={() => router.push("/(tabs)/history")}
              style={styles.historyBtn}
            />
            <Button
              label={t.account.signOutBtn}
              variant="danger"
              loading={auth.loading}
              icon={<LogOut size={15} color={palette.thap} />}
              onPress={() => void auth.signOut()}
            />
          </View>
        </Card>
      )}

      {/* Navigation Rows */}
      <View style={styles.navList}>
        {!auth.user ? (
          <NavRow
            title={me.profile ? t.profile.editLong : t.profile.add}
            description={t.profile.showOnCard}
            rightText={me.profile?.name}
            icon={<UserCheck size={18} color={palette.accent} />}
            onPress={() => setEditingProfile(true)}
          />
        ) : null}

        <NavRow
          title={t.settings.kicker}
          description={t.settings.intro}
          icon={<Settings size={18} color={palette.accent} />}
          onPress={() => router.push("/settings")}
        />

        <NavRow
          title={locale === "en" ? "Kindle / EPUB Ebooks" : "Ebook Kindle / EPUB"}
          description={t.ebook.heading}
          icon={<BookDown size={18} color={palette.accent} />}
          onPress={() => setEbookOpen(true)}
        />

        <NavRow
          title={t.footer.contact}
          description={t.contact.kicker}
          icon={<Mail size={18} color={palette.accent} />}
          onPress={() =>
            router.push({ pathname: "/legal", params: { tab: "contact" } })
          }
        />

        <NavRow
          title={t.footer.privacy}
          icon={<Shield size={18} color={palette.accent} />}
          onPress={() =>
            router.push({ pathname: "/legal", params: { tab: "privacy" } })
          }
        />

        <NavRow
          title={t.footer.terms}
          icon={<FileText size={18} color={palette.accent} />}
          onPress={() =>
            router.push({ pathname: "/legal", params: { tab: "terms" } })
          }
        />
      </View>

      <ProfileEditorModal
        visible={editingProfile}
        onClose={() => setEditingProfile(false)}
      />

      <EbookSheet visible={ebookOpen} onClose={() => setEbookOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  mainCard: {
    marginBottom: SPACING.md,
  },
  skeletonProfileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  skeletonMeta: {
    flex: 1,
  },
  kicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  authHeading: {
    fontSize: 24,
    lineHeight: 31,
    marginTop: 4,
  },
  authDesc: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
    lineHeight: 21,
    marginTop: SPACING.xs,
  },
  errorAlert: {
    marginTop: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.sm,
  },
  errorText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  authButtons: {
    marginTop: SPACING.lg,
    gap: SPACING.xs,
  },
  localInfoBox: {
    marginTop: SPACING.md,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
  },
  localInfoText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  inlineLink: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    textDecorationLine: "underline",
  },
  footnote: {
    marginTop: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  profileMeta: {
    flex: 1,
    minWidth: 0,
  },
  syncBadge: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 11,
  },
  profileName: {
    fontSize: 20,
    lineHeight: 26,
    marginTop: 2,
  },
  profileEmail: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    marginTop: 2,
  },
  editPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    minHeight: 36,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
  },
  editLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  statsGrid: {
    flexDirection: "row",
    gap: SPACING.xs,
    marginTop: SPACING.lg,
  },
  statBox: {
    flex: 1,
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.sm,
  },
  statNumber: {
    fontFamily: UI_FONT_FAMILIES.native.light,
    fontSize: 24,
    lineHeight: 28,
    fontVariant: ["tabular-nums"],
  },
  statLabel: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
    marginTop: 4,
  },
  dots: {
    marginTop: SPACING.xs,
  },
  profileActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    marginTop: SPACING.lg,
  },
  historyBtn: {
    flex: 1,
  },
  navList: {
    gap: SPACING.xs,
    paddingBottom: SPACING.md,
  },
  pressed: {
    opacity: 0.78,
  },
});
