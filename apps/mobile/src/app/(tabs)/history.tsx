import { Clock } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { EmptyState, Screen, SectionHeader } from "../../components/ui";
import { useHistory, useLocale, useTheme } from "../../providers";

export default function HistoryTabScreen() {
  const { palette } = useTheme();
  const { t } = useLocale();
  const { stats } = useHistory();

  return (
    <Screen scroll>
      <View style={styles.header}>
        <SectionHeader
          kicker={t.dock.history}
          title={t.seo.historyTitle}
          subtitle={t.home.readOfTotal(stats.chaptersCompleted, 1189)}
        />
      </View>
      <EmptyState
        icon={<Clock size={22} color={palette.accent} />}
        title={t.seo.historyTitle}
        description={t.seo.historyDescription}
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
