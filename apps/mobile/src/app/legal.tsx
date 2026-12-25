import {
  communityContactChannels,
  DIRECT_CONTACT_CHANNELS,
  LEGAL,
  type ContactChannel,
  type ContactIcon,
} from "@moingaymotdoan/core/i18n";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ArrowLeft,
  AtSign,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  GitBranch,
  Globe,
  Mail,
  MessageCircle,
} from "lucide-react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { Button, Card, PillTabBar, Screen, SectionHeader } from "../components/ui";
import { useLocale, useTheme } from "../providers";

type LegalTab = "contact" | "privacy" | "terms";

function resolveLegalTab(tabParam: string | undefined, docParam: string | undefined): LegalTab {
  const raw = tabParam ?? docParam;
  if (raw === "contact") return "contact";
  if (raw === "terms") return "terms";
  return "privacy";
}

function formatUpdatedDate(iso: string, htmlLang: string): string {
  try {
    return new Date(iso).toLocaleDateString(htmlLang, {
      dateStyle: "long",
      timeZone: "UTC",
    });
  } catch {
    return iso;
  }
}

function ChannelIcon({ kind, color }: { kind: ContactIcon; color: string }) {
  switch (kind) {
    case "email":
      return <Mail size={18} color={color} />;
    case "zalo":
      return <MessageCircle size={18} color={color} />;
    case "facebook":
      return <Globe size={18} color={color} />;
    case "instagram":
      return <AtSign size={18} color={color} />;
    case "github":
      return <GitBranch size={18} color={color} />;
    case "guide":
      return <BookOpen size={18} color={color} />;
  }
}

export default function LegalScreen() {
  const router = useRouter();
  const { palette, isDark } = useTheme();
  const { locale, t } = useLocale();
  const { tab, doc } = useLocalSearchParams<{ tab?: string; doc?: string }>();

  const [activeTab, setActiveTab] = useState<LegalTab>(() => resolveLegalTab(tab, doc));
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setActiveTab(resolveLegalTab(tab, doc));
  }, [tab, doc]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const tabItems = useMemo(
    () => [
      { id: "contact" as const, label: t.footer.contact },
      { id: "privacy" as const, label: t.footer.privacy },
      { id: "terms" as const, label: t.footer.terms },
    ],
    [t.footer.contact, t.footer.privacy, t.footer.terms],
  );

  const communityChannels = useMemo(
    () => communityContactChannels(t.footer.contributeLanguageUrl),
    [t.footer.contributeLanguageUrl],
  );

  const handleOpenLink = useCallback((href: string) => {
    void Linking.openURL(href).catch(() => {});
  }, []);

  const handleCopyChannel = useCallback(async (id: string, value: string) => {
    try {
      await Clipboard.setStringAsync(value);
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setCopiedId(id);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 2000);
    } catch {
      // ignore
    }
  }, []);

  const primaryTextColor = isDark ? palette.paper : palette.card;

  const renderChannel = (channel: ContactChannel) => {
    const info = t.contact.channels[channel.id];
    const isCopied = copiedId === channel.id;

    return (
      <Card key={channel.id} padding="sm">
        <View style={styles.channelRow}>
          <Pressable
            onPress={() => handleOpenLink(channel.href)}
            accessibilityRole="link"
            accessibilityLabel={info.label}
            style={({ pressed }) => [styles.channelMain, pressed && styles.pressed]}
          >
            <View style={[styles.channelIconWrap, { backgroundColor: palette.side }]}>
              <ChannelIcon kind={channel.icon} color={palette.accent} />
            </View>
            <View style={styles.channelMeta}>
              <View style={styles.channelTitleLine}>
                <Text style={[styles.channelLabel, { color: palette.ink }]}>
                  {info.label}
                </Text>
                {channel.handle ? (
                  <Text
                    numberOfLines={1}
                    style={[styles.channelHandle, { color: palette.accent }]}
                  >
                    {channel.handle}
                  </Text>
                ) : null}
              </View>
              <Text style={[styles.channelDesc, { color: palette.muted }]}>
                {info.description}
              </Text>
            </View>
            {!channel.copyValue ? (
              <ExternalLink size={15} color={palette.muted} />
            ) : null}
          </Pressable>

          {channel.copyValue ? (
            <Pressable
              onPress={() => void handleCopyChannel(channel.id, channel.copyValue!)}
              accessibilityRole="button"
              accessibilityLabel={t.contact.copyAriaLabel(info.label)}
              style={({ pressed }) => [
                styles.copyPill,
                {
                  backgroundColor: isCopied ? palette.accent : palette.side,
                },
                pressed && styles.pressed,
              ]}
            >
              {isCopied ? (
                <Check size={13} color={primaryTextColor} />
              ) : (
                <Copy size={13} color={palette.accent} />
              )}
              <Text
                style={[
                  styles.copyLabel,
                  { color: isCopied ? primaryTextColor : palette.accent },
                ]}
              >
                {isCopied ? t.contact.copied : t.contact.copy}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </Card>
    );
  };

  const legalDoc = activeTab === "contact" ? null : LEGAL[locale][activeTab];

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

      <PillTabBar
        items={tabItems}
        activeId={activeTab}
        onSelect={setActiveTab}
        style={styles.tabBar}
      />

      {activeTab === "contact" ? (
        <View style={styles.contentWrap}>
          <SectionHeader
            kicker={t.contact.kicker}
            title={t.contact.heading}
            subtitle={t.contact.intro}
          />

          <View style={styles.group}>
            <Text style={[styles.groupTitle, { color: palette.ink }]}>
              {t.contact.directHeading}
            </Text>
            <View style={styles.channelList}>
              {DIRECT_CONTACT_CHANNELS.map(renderChannel)}
            </View>
          </View>

          <View style={styles.group}>
            <Text style={[styles.groupTitle, { color: palette.ink }]}>
              {t.contact.communityHeading}
            </Text>
            <View style={styles.channelList}>
              {communityChannels.map(renderChannel)}
            </View>
          </View>

          <Card tinted>
            <Text style={[styles.noteTitle, { color: palette.accent }]}>
              {t.contact.noteHeading}
            </Text>
            <Text style={[styles.noteBody, { color: palette.ink }]}>
              {t.contact.noteBody}
            </Text>
            <Text style={[styles.noteFootnote, { color: palette.muted }]}>
              {t.contact.noteFootnote}
            </Text>
          </Card>
        </View>
      ) : legalDoc ? (
        <View style={styles.contentWrap}>
          <SectionHeader
            kicker={t.header.brand}
            title={legalDoc.title}
            subtitle={`${t.legal.updatedLabel} ${formatUpdatedDate(legalDoc.updated, t.htmlLang)}`}
          />

          <View style={styles.legalList}>
            {legalDoc.sections.map((section) => (
              <Card key={section.heading}>
                <Text style={[styles.sectionHeading, { color: palette.ink }]}>
                  {section.heading}
                </Text>
                {section.paragraphs.map((paragraph, idx) => (
                  <Text
                    key={idx}
                    style={[
                      styles.paragraph,
                      { color: palette.muted },
                      idx === section.paragraphs.length - 1 && styles.lastParagraph,
                    ]}
                  >
                    {paragraph}
                  </Text>
                ))}
              </Card>
            ))}
          </View>

          <View style={[styles.contactPromptBox, { borderTopColor: palette.rule }]}>
            <Text style={[styles.contactPromptText, { color: palette.muted }]}>
              {t.legal.contactPrompt}{" "}
              <Text
                accessibilityRole="link"
                onPress={() => setActiveTab("contact")}
                style={[styles.contactLink, { color: palette.accent }]}
              >
                {t.legal.contactLink}
              </Text>
            </Text>
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  tabBar: {
    marginBottom: SPACING.md,
  },
  contentWrap: {
    gap: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  group: {
    gap: SPACING.xs,
  },
  groupTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 16,
  },
  channelList: {
    gap: SPACING.xs,
  },
  channelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  channelMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    minHeight: 52,
  },
  channelIconWrap: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  channelMeta: {
    flex: 1,
    gap: 2,
  },
  channelTitleLine: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    gap: SPACING.xs,
  },
  channelLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 15,
  },
  channelHandle: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  channelDesc: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  copyPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 34,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADII.pill,
  },
  copyLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  noteTitle: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 14,
  },
  noteBody: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
    marginTop: SPACING.xs,
  },
  noteFootnote: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 18,
    marginTop: SPACING.sm,
  },
  legalList: {
    gap: SPACING.sm,
  },
  sectionHeading: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 15,
    marginBottom: SPACING.xs,
  },
  paragraph: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: SPACING.xs,
  },
  lastParagraph: {
    marginBottom: 0,
  },
  contactPromptBox: {
    paddingTop: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  contactPromptText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  contactLink: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    textDecorationLine: "underline",
  },
  pressed: {
    opacity: 0.78,
  },
});
