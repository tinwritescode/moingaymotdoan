import { Music } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { EmptyState, Screen, SectionHeader } from "../../components/ui";
import { useLocale, useTheme } from "../../providers";

export default function WorshipTabScreen() {
  const { palette } = useTheme();
  const { t } = useLocale();

  return (
    <Screen scroll>
      <View style={styles.header}>
        <SectionHeader
          kicker={t.dock.worship}
          title={t.seo.worshipTitle}
          subtitle={t.seo.worshipDescription}
        />
      </View>
      <EmptyState
        icon={<Music size={22} color={palette.accent} />}
        title={t.seo.worshipTitle}
        description={t.seo.worshipDescription}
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
