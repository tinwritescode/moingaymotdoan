import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { Button, Screen, SectionHeader } from "../../components/ui";
import { useLocale, useTheme } from "../../providers";

export default function MoodDetailScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t } = useLocale();
  const { slug } = useLocalSearchParams<{ slug: string }>();

  return (
    <Screen scroll edges={["top", "left", "right", "bottom"]}>
      <View style={styles.topRow}>
        <Button
          label={t.dock.moods}
          variant="ghost"
          size="sm"
          icon={<ArrowLeft size={16} color={palette.muted} />}
          onPress={() => router.back()}
        />
      </View>
      <SectionHeader kicker={t.dock.moods} title={slug ?? ""} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
});
