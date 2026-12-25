import type { QuickMoodShortcut } from "@moingaymotdoan/core/i18n";
import type { MoodGroup } from "@moingaymotdoan/core/moods";
import { Search, Shuffle, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";
import { PillTab } from "../ui";
import { ALL_MOOD_GROUP_ID } from "./mood-helpers";

export type MoodBrowserHeaderProps = {
  totalCount: number;
  filteredCount: number;
  search: string;
  onSearchChange: (next: string) => void;
  selectedGroup: string;
  onSelectGroup: (groupId: string) => void;
  onResetFilter: () => void;
  onRandom: () => void;
  onOpenMood: (slug: string) => void;
  groups: readonly MoodGroup[];
  countsByGroup: ReadonlyMap<string, number>;
  quickLinks: readonly QuickMoodShortcut[];
};

/** Header for the Moods tab: kicker/title, search bar, quick shortcuts, group chips, and random pick. */
export function MoodBrowserHeader({
  totalCount,
  filteredCount,
  search,
  onSearchChange,
  selectedGroup,
  onSelectGroup,
  onResetFilter,
  onRandom,
  onOpenMood,
  groups,
  countsByGroup,
  quickLinks,
}: MoodBrowserHeaderProps) {
  const { palette } = useTheme();
  const { t } = useLocale();
  const [focused, setFocused] = useState(false);

  const isFiltered = search.trim().length > 0 || selectedGroup !== ALL_MOOD_GROUP_ID;

  return (
    <View style={styles.root}>
      <Text style={[styles.kicker, { color: palette.accent }]}>{t.moods.kicker(totalCount)}</Text>
      <Text style={[styles.heading, { color: palette.ink }]}>{t.moods.heading}</Text>
      <Text style={[styles.subtitle, { color: palette.muted }]}>{t.moods.subtitle}</Text>

      <View style={styles.searchRow}>
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: palette.card,
              borderColor: focused ? palette.accent : palette.rule,
            },
          ]}
        >
          <Search size={17} color={palette.muted} />
          <TextInput
            value={search}
            onChangeText={onSearchChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={t.moods.searchPlaceholder}
            placeholderTextColor={palette.muted}
            accessibilityLabel={t.moods.searchLabel}
            returnKeyType="search"
            autoCorrect={false}
            autoCapitalize="none"
            clearButtonMode="never"
            style={[styles.searchInput, { color: palette.ink }]}
          />
          {search.length > 0 ? (
            <Pressable
              onPress={() => onSearchChange("")}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t.moods.clearSearchAria}
              style={({ pressed }) => [
                styles.clearBtn,
                { backgroundColor: pressed ? palette.side : "transparent" },
              ]}
            >
              <X size={16} color={palette.muted} />
            </Pressable>
          ) : null}
        </View>

        {isFiltered ? (
          <Pressable
            onPress={onResetFilter}
            accessibilityRole="button"
            accessibilityLabel={t.moods.clearFilter}
            style={({ pressed }) => [
              styles.clearFilterBtn,
              {
                backgroundColor: palette.card,
                borderColor: palette.rule,
              },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.clearFilterText, { color: palette.muted }]}>
              {t.moods.clearFilter}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {!isFiltered && quickLinks.length > 0 ? (
        <View style={styles.quickWrap}>
          {quickLinks.map((item) => (
            <Pressable
              key={item.slug}
              onPress={() => onOpenMood(item.slug)}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              style={({ pressed }) => [
                styles.quickChip,
                {
                  backgroundColor: palette.side,
                  borderColor: palette.rule,
                },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.quickChipText, { color: palette.ink }]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <View style={styles.groupsBarHeader}>
        <Text style={[styles.groupsHeading, { color: palette.ink }]}>{t.moods.groupsHeading}</Text>
        <Pressable
          onPress={onRandom}
          accessibilityRole="button"
          accessibilityLabel={t.moods.randomMessage}
          style={({ pressed }) => [
            styles.randomPill,
            { backgroundColor: palette.side },
            pressed && styles.pressed,
          ]}
        >
          <Shuffle size={13} color={palette.accent} />
          <Text style={[styles.randomText, { color: palette.accent }]}>
            {t.moods.randomMessage}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        accessibilityRole="tablist"
        accessibilityLabel={t.moods.filterGroupAria}
        contentContainerStyle={styles.chipsContent}
        style={styles.chipsScroll}
      >
        <PillTab
          label={t.home.filterAll}
          count={totalCount}
          active={selectedGroup === ALL_MOOD_GROUP_ID}
          onPress={() => onSelectGroup(ALL_MOOD_GROUP_ID)}
        />
        {groups.map((group) => {
          const active = selectedGroup === group.id;
          return (
            <PillTab
              key={group.id}
              label={group.shortName}
              count={countsByGroup.get(group.id) ?? 0}
              active={active}
              onPress={() => onSelectGroup(active ? ALL_MOOD_GROUP_ID : group.id)}
            />
          );
        })}
      </ScrollView>

      {isFiltered ? (
        <Text style={[styles.countLine, { color: palette.muted }]}>
          {t.moods.showingCountPrefix}{" "}
          <Text style={[styles.countStrong, { color: palette.ink }]}>{filteredCount}</Text>{" "}
          {t.moods.showingCountSuffix(totalCount)}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
  },
  kicker: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  heading: {
    marginTop: 4,
    fontFamily: UI_FONT_FAMILIES.native.light,
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 6,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 14.5,
    lineHeight: 22,
  },
  searchRow: {
    marginTop: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    minHeight: 48,
    borderRadius: RADII.pill,
    borderWidth: 1,
    paddingLeft: SPACING.md,
    paddingRight: SPACING.xs,
  },
  searchInput: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 15,
    paddingVertical: SPACING.xs,
  },
  clearBtn: {
    width: 32,
    height: 32,
    borderRadius: RADII.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  clearFilterBtn: {
    minHeight: 48,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  clearFilterText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 13,
  },
  quickWrap: {
    marginTop: SPACING.sm + 2,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
  },
  quickChip: {
    minHeight: 36,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  quickChipText: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 13.5,
  },
  groupsBarHeader: {
    marginTop: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  groupsHeading: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 17,
  },
  randomPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 36,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
  },
  randomText: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12.5,
  },
  chipsScroll: {
    marginTop: SPACING.sm,
    marginHorizontal: -SPACING.pageGutter,
  },
  chipsContent: {
    paddingHorizontal: SPACING.pageGutter,
    gap: SPACING.xs,
  },
  countLine: {
    marginTop: SPACING.sm,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
  },
  countStrong: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
});
