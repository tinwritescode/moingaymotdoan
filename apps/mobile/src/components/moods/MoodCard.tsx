import type { MoodSummary } from "@moingaymotdoan/core/moods";
import { StyleSheet, Text, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { Card } from "../ui";

export type MoodCardProps = {
  mood: MoodSummary;
  isRead?: boolean;
  onPress: (slug: string) => void;
};

/** Quiet card representing a single mood guide in the browser or related moods section. */
export function MoodCard({ mood, isRead = false, onPress }: MoodCardProps) {
  const { palette, font } = useTheme();
  const { t } = useLocale();

  return (
    <Card
      padding="md"
      onPress={() => onPress(mood.slug)}
      accessibilityLabel={`${mood.title}. ${mood.prompt}`}
      style={styles.card}
    >
      <View style={styles.titleRow}>
        <Text
          style={[
            styles.title,
            {
              color: palette.ink,
              fontFamily: font.nativeFamily.semibold,
            },
          ]}
        >
          {mood.title}
        </Text>
        {isRead ? (
          <Text style={[styles.readBadge, { color: palette.accent }]}>{t.moods.readBadge}</Text>
        ) : null}
      </View>
      <Text style={[styles.prompt, { color: palette.muted }]}>{mood.prompt}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: SPACING.xs + 2,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  title: {
    flex: 1,
    fontSize: 17,
    lineHeight: 24,
  },
  readBadge: {
    flexShrink: 0,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 11,
  },
  prompt: {
    marginTop: 4,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13.5,
    lineHeight: 20,
  },
});
