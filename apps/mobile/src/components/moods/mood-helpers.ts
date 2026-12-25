import type { Verse } from "@moingaymotdoan/core/content";
import { moodGroupIdFor, moodHref, moodSlugFor, type Locale } from "@moingaymotdoan/core/i18n";
import {
  matchesMood,
  normalizeSearch,
  type MoodGroup,
  type MoodSummary,
  type MoodView,
} from "@moingaymotdoan/core/moods";

export const ALL_MOOD_GROUP_ID = "tat-ca" as const;

export type MoodSection = {
  group: MoodGroup;
  moods: MoodSummary[];
};

export type MoodSharePayload = {
  title: string;
  message: string;
  url: string;
};

/**
 * Resolves a requested group ID (possibly from another locale or route param) against the active
 * locale's group list, falling back to `ALL_MOOD_GROUP_ID` if unrecognized.
 */
export function resolveSelectedGroupId(
  requestedId: string | null | undefined,
  groups: readonly MoodGroup[],
  locale: Locale,
): string {
  if (!requestedId || requestedId === ALL_MOOD_GROUP_ID) return ALL_MOOD_GROUP_ID;
  if (groups.some((g) => g.id === requestedId)) return requestedId;
  const translated = moodGroupIdFor(requestedId, locale);
  if (translated && groups.some((g) => g.id === translated)) return translated;
  return ALL_MOOD_GROUP_ID;
}

/** Counts how many moods belong to each group ID. */
export function countMoodsByGroup(moods: readonly MoodSummary[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const mood of moods) {
    counts.set(mood.groupId, (counts.get(mood.groupId) ?? 0) + 1);
  }
  return counts;
}

/**
 * Filters moods by optional group ID and accent-insensitive Vietnamese/English search query
 * using `@moingaymotdoan/core/moods` helpers (`normalizeSearch` + `matchesMood`).
 */
export function filterMoods(
  moods: readonly MoodSummary[],
  args: { query: string; groupId: string },
): MoodSummary[] {
  const normalizedQuery = normalizeSearch(args.query);
  const { groupId } = args;
  return moods.filter(
    (mood) =>
      (groupId === ALL_MOOD_GROUP_ID || mood.groupId === groupId) &&
      matchesMood(mood, normalizedQuery),
  );
}

/** Groups a filtered mood list into non-empty ordered sections matching `groups`. */
export function groupFilteredMoods(
  groups: readonly MoodGroup[],
  filteredMoods: readonly MoodSummary[],
): MoodSection[] {
  const byGroup = new Map<string, MoodSummary[]>();
  for (const mood of filteredMoods) {
    const existing = byGroup.get(mood.groupId);
    if (existing) {
      existing.push(mood);
    } else {
      byGroup.set(mood.groupId, [mood]);
    }
  }
  return groups
    .map((group) => ({ group, moods: byGroup.get(group.id) ?? [] }))
    .filter((section) => section.moods.length > 0);
}

/**
 * Picks a random mood from the active filtered list (or full catalog when filtered is empty),
 * preferring unread moods first — matching Web `MoodBrowser.pickRandom`.
 */
export function pickRandomMood(args: {
  filtered: readonly MoodSummary[];
  all: readonly MoodSummary[];
  isRead: (slug: string) => boolean;
  random?: () => number;
}): MoodSummary | null {
  const shown = args.filtered.length > 0 ? args.filtered : args.all;
  if (shown.length === 0) return null;
  const unread = shown.filter((mood) => !args.isRead(mood.slug));
  const pool = unread.length > 0 ? unread : shown;
  const rng = args.random ?? Math.random;
  const index = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  return pool[index] ?? null;
}

/** Translates a route `slug` param (VI or EN) to the active locale's slug for `getMood`. */
export function resolveMoodSlugForLocale(
  rawSlug: string | readonly string[] | undefined,
  locale: Locale,
): string {
  const slug = Array.isArray(rawSlug) ? (rawSlug[0] ?? "") : (rawSlug ?? "");
  const trimmed = slug.trim();
  if (!trimmed) return "";
  return moodSlugFor(trimmed, locale) ?? trimmed;
}

/** Formats a Scripture passage for native clipboard copy (identical to Web `CopyVerseButton`). */
export function formatPassageForClipboard(
  label: string,
  verses: readonly Verse[],
  formatPassage: (label: string, body: string) => string,
): string {
  const body = verses.map((v) => v.text.trim()).join(" ");
  return formatPassage(label, body);
}

/** Builds native `Share.share` payload with localized public URL on `moingaymotdoan.xyz`. */
export function buildMoodSharePayload(
  mood: Pick<MoodView, "slug" | "title" | "prompt">,
  locale: Locale,
  baseUrl: string,
): MoodSharePayload {
  const origin = baseUrl.trim().replace(/\/+$/u, "");
  const url = `${origin}${moodHref(mood.slug, locale)}`;
  return {
    title: mood.title,
    url,
    message: `${mood.title}\n${mood.prompt}\n${url}`,
  };
}
