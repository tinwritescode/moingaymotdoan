import { useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { EmptyState, Screen, SectionHeader } from "../../components/ui";
import { useLocale, useTheme } from "../../providers";

export default function MoodsTabScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t } = useLocale();

  return (
    <Screen scroll>
      <View style={styles.header}>
        <SectionHeader kicker={t.dock.moods} title={t.seo.moodsTitle} subtitle={t.seo.moodsDescription} />
      </View>
      <EmptyState
        icon={<Heart size={22} color={palette.accent} />}
        title={t.dock.moods}
        description={t.seo.moodsDescription}
        actionLabel={t.header.searchByMood}
        onAction={() => router.push({ pathname: "/mood/[slug]", params: { slug: "binh-an" } })}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
});
