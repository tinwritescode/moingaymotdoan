import { formatDateTime, type ReadingProgress } from "@moingaymotdoan/core/history";
import { StyleSheet, Text, View } from "react-native";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { Button, Card, ProgressRing } from "../ui";
import type { ChapterRouteParams, ContinueReadingModel } from "./history-helpers";

export type ContinueReadingCardProps = {
  latest: ReadingProgress;
  model: ContinueReadingModel;
  onOpenChapter: (route: ChapterRouteParams) => void;
};

/** Continue Reading card showing book completion ring, latest chapter info, and next-chapter CTA. */
export function ContinueReadingCard({
  latest,
  model,
  onOpenChapter,
}: ContinueReadingCardProps) {
  const { palette, font } = useTheme();
  const { locale, t } = useLocale();
  const nextChapter = model.next;

  return (
    <Card padding="lg" style={styles.card}>
      <View style={styles.topRow}>
        <ProgressRing radius={30} percent={model.bookPercent}>
          <Text style={[styles.percentText, { color: palette.ink }]}>{model.bookPercent}%</Text>
        </ProgressRing>

        <View style={styles.metaCol}>
          <Text style={[styles.kicker, { color: palette.accent }]}>
            {t.history.continueHeading(formatDateTime(latest.lastReadAt, locale))}
          </Text>
          <Text numberOfLines={1} style={[styles.subtitle, { color: palette.ink }]}>
            {model.display.subtitle}
          </Text>
          <Text
            numberOfLines={1}
            style={[
              styles.chapterTitle,
              { color: palette.muted, fontFamily: font.nativeFamily.regular },
            ]}
          >
            {model.display.title}
          </Text>
        </View>
      </View>

      <View style={styles.actionsRow}>
        <Button
          label={latest.completed ? t.history.readAgain : t.history.continueBtn}
          variant="primary"
          size="md"
          haptic
          onPress={() => onOpenChapter(model.currentRoute)}
        />
        {nextChapter ? (
          <Button
            label={t.history.nextChapter(nextChapter.label)}
            variant="secondary"
            size="md"
            haptic
            onPress={() => onOpenChapter(nextChapter.route)}
          />
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: SPACING.md,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  percentText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13.5,
  },
  metaCol: {
    flex: 1,
    minWidth: 0,
  },
  kicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  subtitle: {
    marginTop: 2,
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 19,
    lineHeight: 25,
  },
  chapterTitle: {
    marginTop: 2,
    fontSize: 14,
    lineHeight: 20,
  },
  actionsRow: {
    marginTop: SPACING.md,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
  },
});
