import { useRouter } from "expo-router";
import { Settings } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { Avatar, Button, Card, Screen, SectionHeader } from "../../components/ui";
import { useAuth, useLocale, useProfile, useTheme } from "../../providers";

export default function AccountTabScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t } = useLocale();
  const { user } = useAuth();
  const { profile } = useProfile();

  return (
    <Screen scroll>
      <View style={styles.header}>
        <SectionHeader
          kicker={t.dock.me}
          title={t.seo.accountTitle}
          right={
            <Button
              label={t.header.settingsLabel}
              variant="outline"
              size="sm"
              icon={<Settings size={15} color={palette.ink} />}
              onPress={() => router.push("/settings")}
            />
          }
        />
      </View>
      <Card style={styles.profileCard}>
        <View style={styles.row}>
          <Avatar name={profile?.name ?? user?.name} uri={profile?.avatar ?? user?.avatarUrl} size={52} />
          <View style={styles.meta}>
            <Text style={[styles.name, { color: palette.ink }]}>
              {profile?.name ?? user?.name ?? t.header.signInLabel}
            </Text>
            {user?.email ? (
              <Text style={[styles.email, { color: palette.muted }]}>{user.email}</Text>
            ) : null}
          </View>
        </View>
      </Card>
      <Button
        label={t.footer.privacy}
        variant="ghost"
        onPress={() => router.push({ pathname: "/legal", params: { doc: "privacy" } })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  profileCard: {
    marginBottom: SPACING.md,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  meta: {
    flex: 1,
  },
  name: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 16,
  },
  email: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    marginTop: 2,
  },
});
