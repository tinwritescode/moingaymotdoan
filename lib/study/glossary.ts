import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "@moingaymotdoan/core/i18n";
import { normalizeSearch } from "@moingaymotdoan/core/moods";

export const GLOSSARY_CATEGORIES = [
  "archaic-1926",
  "theology",
  "original-language",
  "measures-units",
] as const;

export type GlossaryCategory = (typeof GLOSSARY_CATEGORIES)[number];

export type GlossaryEntry = {
  id: string;
  term: string;
  aliases?: string[];
  category: GlossaryCategory;
  shortDef: string;
  explanation: string;
  modernEquivalent?: string;
  exampleRefs: string[];
};

export type GlossaryDataset = {
  locale: Locale;
  entries: GlossaryEntry[];
};

const VALID_CATEGORIES = new Set<string>(GLOSSARY_CATEGORIES);

export function isGlossaryCategory(value: unknown): value is GlossaryCategory {
  return typeof value === "string" && VALID_CATEGORIES.has(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isGlossaryEntry(value: unknown): value is GlossaryEntry {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.term === "string" &&
    (value.aliases === undefined || isStringArray(value.aliases)) &&
    isGlossaryCategory(value.category) &&
    typeof value.shortDef === "string" &&
    typeof value.explanation === "string" &&
    (value.modernEquivalent === undefined || typeof value.modernEquivalent === "string") &&
    isStringArray(value.exampleRefs)
  );
}

function isGlossaryDataset(value: unknown): value is GlossaryDataset {
  return (
    isRecord(value) &&
    (value.locale === "vi" || value.locale === "en") &&
    Array.isArray(value.entries) &&
    value.entries.every(isGlossaryEntry)
  );
}

type GlossaryIndex = {
  dataset: GlossaryDataset;
  byId: ReadonlyMap<string, GlossaryEntry>;
  byNormalizedTerm: ReadonlyMap<string, GlossaryEntry>;
  searchable: readonly {
    entry: GlossaryEntry;
    normTerm: string;
    normAliases: string[];
    haystack: string;
  }[];
};

const STUDY_DIR = join(process.cwd(), "data", "study");
const indexCache: Partial<Record<Locale, GlossaryIndex>> = {};

function buildIndex(locale: Locale): GlossaryIndex {
  const existing = indexCache[locale];
  if (existing) return existing;

  const file = join(STUDY_DIR, `glossary-${locale}.json`);
  const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (!isGlossaryDataset(parsed) || parsed.locale !== locale) {
    throw new Error(`Invalid glossary dataset: ${file}`);
  }

  const byId = new Map<string, GlossaryEntry>();
  const byNormalizedTerm = new Map<string, GlossaryEntry>();
  const searchable = parsed.entries.map((entry) => {
    byId.set(entry.id, entry);
    const normTerm = normalizeSearch(entry.term);
    if (normTerm && !byNormalizedTerm.has(normTerm)) {
      byNormalizedTerm.set(normTerm, entry);
    }
    const normAliases = (entry.aliases ?? []).map(normalizeSearch).filter(Boolean);
    for (const alias of normAliases) {
      if (!byNormalizedTerm.has(alias)) {
        byNormalizedTerm.set(alias, entry);
      }
    }
    const haystack = normalizeSearch(
      [
        entry.term,
        ...(entry.aliases ?? []),
        entry.shortDef,
        entry.explanation,
        entry.modernEquivalent ?? "",
        ...entry.exampleRefs,
      ].join(" "),
    );
    return { entry, normTerm, normAliases, haystack };
  });

  const index: GlossaryIndex = { dataset: parsed, byId, byNormalizedTerm, searchable };
  indexCache[locale] = index;
  return index;
}

export function loadGlossary(locale: Locale = "vi"): GlossaryDataset {
  return buildIndex(locale).dataset;
}

export function listGlossaryEntries(locale: Locale = "vi"): readonly GlossaryEntry[] {
  return buildIndex(locale).dataset.entries;
}

export function getGlossaryEntryById(args: { id: string; locale?: Locale }): GlossaryEntry | undefined {
  return buildIndex(args.locale ?? "vi").byId.get(args.id.trim());
}

/** Accent-insensitive exact lookup against a glossary entry's headword or any alias. */
export function lookupGlossaryTerm(args: { term: string; locale?: Locale }): GlossaryEntry | undefined {
  const normalized = normalizeSearch(args.term);
  if (!normalized) return undefined;
  return buildIndex(args.locale ?? "vi").byNormalizedTerm.get(normalized);
}

/** Accent-insensitive match check against a single glossary entry. */
export function matchesGlossaryEntry(entry: GlossaryEntry, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystack = normalizeSearch(
    [
      entry.term,
      ...(entry.aliases ?? []),
      entry.shortDef,
      entry.explanation,
      entry.modernEquivalent ?? "",
      ...entry.exampleRefs,
    ].join(" "),
  );
  return normalizedQuery.split(" ").every((word) => haystack.includes(word));
}

export function getGlossaryByCategory(args: { category: GlossaryCategory; locale?: Locale }): GlossaryEntry[] {
  return listGlossaryEntries(args.locale ?? "vi").filter((entry) => entry.category === args.category);
}

/**
 * Accent-insensitive search across terms, aliases, definitions, explanations, and modern equivalents.
 * Ranks exact term/alias hits first, followed by prefix matches, then general keyword matches.
 */
export function searchGlossary(args: {
  query: string;
  locale?: Locale;
  category?: GlossaryCategory;
}): GlossaryEntry[] {
  const index = buildIndex(args.locale ?? "vi");
  const normalized = normalizeSearch(args.query);
  const items = args.category
    ? index.searchable.filter((item) => item.entry.category === args.category)
    : index.searchable;

  if (!normalized) return items.map((item) => item.entry);

  const tokens = normalized.split(" ");
  const ranked: { score: number; entry: GlossaryEntry }[] = [];

  for (const item of items) {
    if (!tokens.every((token) => item.haystack.includes(token))) continue;
    let score = 3;
    if (item.normTerm === normalized || item.normAliases.includes(normalized)) {
      score = 0;
    } else if (
      item.normTerm.startsWith(normalized) ||
      item.normAliases.some((alias) => alias.startsWith(normalized))
    ) {
      score = 1;
    } else if (
      item.normTerm.includes(normalized) ||
      item.normAliases.some((alias) => alias.includes(normalized))
    ) {
      score = 2;
    }
    ranked.push({ score, entry: item.entry });
  }

  ranked.sort((a, b) => a.score - b.score);
  return ranked.map((item) => item.entry);
}
