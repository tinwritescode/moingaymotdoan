import { useRouter } from "expo-router";
import { SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import {
  Button,
  Card,
  DisplayControlsSheet,
  FlameView,
  Screen,
  SectionHeader,
  WeeklyDots,
} from "../../components/ui";
import { useLocale, useStreak, useTheme } from "../../providers";

export default function HomeScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t } = useLocale();
  const streak = useStreak();
  const [displayOpen, setDisplayOpen] = useState(false);

  return (
    <Screen scroll>
      <View style={styles.header}>
        <SectionHeader
          kicker={t.header.brand}
          title={t.home.fallbackHeadline}
          subtitle={t.home.subtitle}
          right={
            <Button
              label={t.display.triggerLabel}
              variant="outline"
              size="sm"
              icon={<SlidersHorizontal size={15} color={palette.ink} />}
              onPress={() => setDisplayOpen(true)}
            />
          }
        />
      </View>

      <Card style={styles.card}>
        <View style={styles.streakRow}>
          <FlameView
            kind="nen"
            mode={streak.state.kind === "done" ? "lit" : streak.atRisk ? "dim" : "out"}
            size={64}
          />
          <View style={styles.streakMeta}>
            <Text style={[styles.streakTitle, { color: palette.ink }]}>
              {t.streak.daysLabel(streak.state.days)}
            </Text>
            <WeeklyDots />
          </View>
        </View>
      </Card>

      <Button
        label={t.home.startReading("Sáng-thế Ký", 1)}
        onPress={() =>
          router.push({
            pathname: "/chapter/[book]/[chapter]",
            params: { book: "sang-the-ky", chapter: "1" },
          })
        }
        fullWidth
      />

      <DisplayControlsSheet visible={displayOpen} onClose={() => setDisplayOpen(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  card: {
    marginBottom: SPACING.md,
  },
  streakRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  streakMeta: {
    flex: 1,
    gap: SPACING.xs,
  },
  streakTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 17,
  },
});
