import { LEGAL, type LegalKind } from "@moingaymotdoan/core/i18n";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { Button, Card, Screen, SectionHeader } from "../components/ui";
import { useLocale, useTheme } from "../providers";

function resolveLegalKind(raw: string | undefined): LegalKind {
  return raw === "terms" ? "terms" : "privacy";
}

export default function LegalScreen() {
  const router = useRouter();
  const { palette } = useTheme();
  const { locale, t } = useLocale();
  const { doc } = useLocalSearchParams<{ doc?: string }>();
  const kind = resolveLegalKind(doc);
  const content = LEGAL[locale][kind];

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
        kicker={t.header.brand}
        title={content.title}
        subtitle={`${t.legal.updatedLabel} ${content.updated}`}
        style={styles.header}
      />
      <View style={styles.list}>
        {content.sections.map((section) => (
          <Card key={section.heading}>
            <Text style={[styles.heading, { color: palette.ink }]}>{section.heading}</Text>
            {section.paragraphs.map((p, idx) => (
              <Text key={idx} style={[styles.body, { color: palette.muted }]}>
                {p}
              </Text>
            ))}
          </Card>
        ))}
      </View>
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
  list: {
    gap: SPACING.sm,
  },
  heading: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 15,
    marginBottom: SPACING.xs,
  },
  body: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: SPACING.xs,
  },
});
