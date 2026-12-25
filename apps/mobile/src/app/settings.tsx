import { useRouter } from "expo-router";
import { ArrowLeft, Globe, SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { Button, DisplayControlsSheet, Screen, SectionHeader } from "../components/ui";
import { useLocale, useTheme } from "../providers";

export default function SettingsScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { t, toggleLocale } = useLocale();
  const [displayOpen, setDisplayOpen] = useState(false);

  return (
    <Screen scroll edges={["top", "left", "right", "bottom"]}>
      <View style={styles.topRow}>
        <Button
          label={t.dock.me}
          variant="ghost"
          size="sm"
          icon={<ArrowLeft size={16} color={palette.muted} />}
          onPress={() => router.back()}
        />
      </View>
      <SectionHeader
        kicker={t.header.settingsLabel}
        title={t.seo.settingsTitle}
        subtitle={t.seo.settingsDescription}
        style={styles.header}
      />
      <View style={styles.actions}>
        <Button
          label={t.display.title}
          variant="secondary"
          fullWidth
          icon={<SlidersHorizontal size={16} color={palette.accent} />}
          onPress={() => setDisplayOpen(true)}
        />
        <Button
          label={t.header.switchLanguageLabel}
          variant="outline"
          fullWidth
          icon={<Globe size={16} color={palette.ink} />}
          onPress={toggleLocale}
        />
      </View>
      <DisplayControlsSheet visible={displayOpen} onClose={() => setDisplayOpen(false)} />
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
    marginBottom: SPACING.lg,
  },
  actions: {
    gap: SPACING.sm,
  },
});
