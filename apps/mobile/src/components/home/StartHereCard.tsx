import { findSection, plainText, type TocBook } from "@moingaymotdoan/core/content";
import { firstSentence } from "@moingaymotdoan/core/reader";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useContentClient, useLocale, useTheme } from "../../providers";
import { Skeleton } from "../ui/Skeleton";

export type StartHereCardProps = {
  book: TocBook;
};

/**
 * Quiet "Start here" entry card for the first book's first chapter,
 * matching `StartHere` in `apps/web/src/pages/home-page.tsx`.
 */
export function StartHereCard({ book }: StartHereCardProps) {
  const router = useRouter();
  const contentClient = useContentClient();
  const { palette, font } = useTheme();
  const { locale, t } = useLocale();

  const ch = book.chapters[0];

  const leadQuery = useQuery({
    queryKey: ["chapter-lead", locale, book.book.slug, ch?.number ?? 1],
    enabled: Boolean(ch),
    queryFn: async () => {
      if (!ch) return "";
      const view = await contentClient.getChapter({
        slug: book.book.slug,
        number: ch.number,
        locale,
      });
      const story = view ? findSection(view.sections, "story")?.paragraphs[0] : undefined;
      return story ? firstSentence(plainText(story)) : "";
    },
  });

  if (!ch) return null;

  const openStartChapter = () => {
    router.push({
      pathname: "/chapter/[book]/[chapter]",
      params: { book: book.book.slug, chapter: String(ch.number) },
    });
  };

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.side, borderColor: palette.rule },
      ]}
    >
      <Text style={[styles.kicker, { color: palette.accent }]}>
        {t.home.startReading(book.book.name, ch.number)}
      </Text>

      <Text
        style={[
          styles.title,
          { color: palette.ink, fontFamily: font.nativeFamily.semibold },
        ]}
      >
        {ch.title}
      </Text>

      {leadQuery.isLoading ? (
        <View style={styles.leadSkeleton}>
          <Skeleton width="95%" height={14} />
          <Skeleton width="72%" height={14} />
        </View>
      ) : leadQuery.data ? (
        <Text
          style={[
            styles.lead,
            { color: palette.ink, fontFamily: font.nativeFamily.regular },
          ]}
        >
          {leadQuery.data}
        </Text>
      ) : null}

      <View style={styles.footerRow}>
        <Pressable
          onPress={openStartChapter}
          accessibilityRole="button"
          style={({ pressed }) => [styles.primaryLink, pressed && styles.pressed]}
        >
          <Text style={[styles.primaryLinkText, { color: palette.accent }]}>
            {t.home.readThisChapter}
          </Text>
        </Pressable>

        <View style={styles.secondaryLinks}>
          <Pressable
            onPress={() => router.push("/(tabs)/moods")}
            hitSlop={8}
            accessibilityRole="link"
            style={({ pressed }) => [styles.secLinkBtn, pressed && styles.pressed]}
          >
            <Text style={[styles.secLinkText, { color: palette.muted }]}>{t.home.moodsLink}</Text>
          </Pressable>
          <Text style={[styles.dotSep, { color: palette.muted }]}>·</Text>
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/settings",
                params: { section: "ebook" },
              })
            }
            hitSlop={8}
            accessibilityRole="link"
            style={({ pressed }) => [styles.secLinkBtn, pressed && styles.pressed]}
          >
            <Text style={[styles.secLinkText, { color: palette.muted }]}>{t.home.ebookLink}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.xl,
    borderWidth: StyleSheet.hairlineWidth * 2,
    padding: SPACING.lg,
  },
  kicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  title: {
    fontSize: 22,
    lineHeight: 29,
    marginTop: 4,
  },
  lead: {
    fontSize: 15.5,
    lineHeight: 24,
    marginTop: SPACING.xs,
    opacity: 0.92,
  },
  leadSkeleton: {
    marginTop: SPACING.sm,
    gap: SPACING.xs,
  },
  footerRow: {
    marginTop: SPACING.md,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  primaryLink: {
    minHeight: SPACING.touchMin,
    justifyContent: "center",
  },
  primaryLinkText: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 14,
  },
  secondaryLinks: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  secLinkBtn: {
    minHeight: 36,
    justifyContent: "center",
  },
  secLinkText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12.5,
  },
  dotSep: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12.5,
  },
  pressed: {
    opacity: 0.72,
  },
});
