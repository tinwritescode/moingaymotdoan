import { BookDown, ExternalLink, Share2 } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Linking, Pressable, Share, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { getContentBaseUrl } from "../../config/env";
import { useLocale, useTheme } from "../../providers";
import { BottomSheetModal, Button, Card } from "../ui";
import { buildEbookBundles } from "./profile-helpers";

export type EbookSheetProps = {
  visible: boolean;
  onClose: () => void;
};

export function EbookSheet({ visible, onClose }: EbookSheetProps) {
  const { palette, font, isDark } = useTheme();
  const { locale, t } = useLocale();
  const [fullText, setFullText] = useState(false);

  const { pageUrl, bundles } = useMemo(
    () => buildEbookBundles(locale, getContentBaseUrl()),
    [locale],
  );

  const activeTextColor = isDark ? palette.paper : palette.card;

  const openUrl = (url: string) => {
    void Linking.openURL(url).catch(() => {});
  };

  const shareUrl = (title: string, url: string) => {
    void Share.share({
      title,
      message: `${title}\n${url}`,
      url,
    }).catch(() => {});
  };

  return (
    <BottomSheetModal
      visible={visible}
      onClose={onClose}
      title={t.ebook.heading}
      subtitle={t.ebook.kicker}
    >
      <View style={styles.container}>
        <Text style={[styles.intro, { color: palette.muted }]}>{t.ebook.intro}</Text>

        {/* Concise / Full text edition toggle */}
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t.ebook.editionGroupLabel}
          style={[
            styles.segmentWrap,
            { backgroundColor: palette.card, borderColor: palette.rule },
          ]}
        >
          <Pressable
            onPress={() => setFullText(false)}
            accessibilityRole="radio"
            accessibilityState={{ selected: !fullText }}
            style={[
              styles.segmentBtn,
              !fullText && { backgroundColor: palette.accent },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.segmentLabel,
                { color: !fullText ? activeTextColor : palette.muted },
              ]}
            >
              {t.ebook.conciseEdition}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setFullText(true)}
            accessibilityRole="radio"
            accessibilityState={{ selected: fullText }}
            style={[
              styles.segmentBtn,
              fullText && { backgroundColor: palette.accent },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[
                styles.segmentLabel,
                { color: fullText ? activeTextColor : palette.muted },
              ]}
            >
              {t.ebook.fullTextEdition}
            </Text>
          </Pressable>
        </View>

        <Text style={[styles.hint, { color: palette.muted }]}>
          {fullText ? t.ebook.fullTextHint : t.ebook.conciseHint}
        </Text>

        {/* EPUB bundles list */}
        <View style={styles.bundleList}>
          {bundles.map((bundle) => {
            const url = fullText ? bundle.fullTextUrl : bundle.conciseUrl;
            const info = t.ebook.bundleInfo(bundle.books, bundle.chapters);
            return (
              <Card key={bundle.slug} padding="sm">
                <View style={styles.bundleRow}>
                  <Pressable
                    onPress={() => openUrl(url)}
                    accessibilityRole="link"
                    style={({ pressed }) => [styles.bundleMain, pressed && styles.pressed]}
                  >
                    <View style={[styles.iconBadge, { backgroundColor: palette.side }]}>
                      <BookDown size={17} color={palette.accent} />
                    </View>
                    <View style={styles.bundleMeta}>
                      <Text
                        style={[
                          styles.bundleName,
                          { color: palette.ink, fontFamily: font.nativeFamily.semibold },
                        ]}
                      >
                        {bundle.name}
                      </Text>
                      <Text style={[styles.bundleInfo, { color: palette.muted }]}>
                        {info} · EPUB
                      </Text>
                    </View>
                  </Pressable>

                  <Pressable
                    onPress={() => shareUrl(`${bundle.name} (EPUB)`, url)}
                    hitSlop={6}
                    accessibilityRole="button"
                    accessibilityLabel={t.share.share}
                    style={({ pressed }) => [
                      styles.shareBtn,
                      { backgroundColor: palette.paper, borderColor: palette.rule },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Share2 size={15} color={palette.accent} />
                  </Pressable>
                </View>
              </Card>
            );
          })}
        </View>

        {/* Kindle guidance */}
        <Card tinted>
          <Text style={[styles.kindleTitle, { color: palette.accent }]}>
            {t.ebook.kindleHeading}
          </Text>
          <Text style={[styles.stepText, { color: palette.ink }]}>
            1. {t.ebook.kindleSteps.step1}
          </Text>
          <Text style={[styles.stepText, { color: palette.ink }]}>
            2. {t.ebook.kindleSteps.step2Before}
            amazon.com/sendtokindle
            {t.ebook.kindleSteps.step2After}
            {t.ebook.kindleSteps.step2Path}).
          </Text>
          <Text style={[styles.stepText, { color: palette.ink }]}>
            3. {t.ebook.kindleSteps.step3}
          </Text>
        </Card>

        <Button
          label={locale === "en" ? "Open Ebook page on web" : "Mở trang tải Ebook trên web"}
          variant="outline"
          fullWidth
          trailingIcon={<ExternalLink size={14} color={palette.ink} />}
          onPress={() => openUrl(pageUrl)}
        />
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.md,
    paddingBottom: SPACING.sm,
  },
  intro: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  segmentWrap: {
    flexDirection: "row",
    borderRadius: RADII.pill,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: 38,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.sm,
  },
  segmentLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  hint: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
    marginTop: -SPACING.xs,
  },
  bundleList: {
    gap: SPACING.xs,
  },
  bundleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  bundleMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    minHeight: SPACING.touchMin,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  bundleMeta: {
    flex: 1,
    gap: 2,
  },
  bundleName: {
    fontSize: 16,
  },
  bundleInfo: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  shareBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  kindleTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 14,
    marginBottom: SPACING.xs,
  },
  stepText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.78,
  },
});
