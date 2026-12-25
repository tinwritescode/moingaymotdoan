import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { StyleSheet, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { Button, Card, Screen, SectionHeader, VerseText } from "../../../components/ui";
import { useLocale, useTheme } from "../../../providers";

export default function ChapterScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t } = useLocale();
  const { book, chapter } = useLocalSearchParams<{ book: string; chapter: string }>();

  return (
    <Screen scroll edges={["top", "left", "right", "bottom"]}>
      <View style={styles.topRow}>
        <Button
          label={t.header.backToToc}
          variant="ghost"
          size="sm"
          icon={<ArrowLeft size={16} color={palette.muted} />}
          onPress={() => router.back()}
        />
      </View>
      <SectionHeader
        kicker={book ?? ""}
        title={`${book ?? ""} ${chapter ?? "1"}`}
        style={styles.header}
      />
      <Card>
        <VerseText number={1} text={t.display.previewVerse} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    marginTop: SPACING.xs,
    marginBottom: SPACING.sm,
  },
  header: {
    marginBottom: SPACING.md,
  },
});
