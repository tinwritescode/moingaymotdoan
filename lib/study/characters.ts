import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bookByCode } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import { chapterHref } from "@moingaymotdoan/core/i18n";
import { normalizeSearch } from "@moingaymotdoan/core/moods";
import { isLocalizedText, isRecord, type LocalizedText } from "./reading-plans";

export type { LocalizedText } from "./reading-plans";

export type CharacterTestament = "ot" | "nt" | "both";

export function isCharacterTestament(value: unknown): value is CharacterTestament {
  return value === "ot" || value === "nt" || value === "both";
}

export type CharacterKeyChapter = {
  code: string;
  chapter: number;
  note: LocalizedText;
};

export type BiblicalCharacter = {
  id: string;
  name: LocalizedText;
  testament: CharacterTestament;
  era: LocalizedText;
  role: LocalizedText;
  summary: LocalizedText;
  strengths: LocalizedText;
  struggles: LocalizedText;
  lesson: LocalizedText;
  keyChapters: CharacterKeyChapter[];
};

export type CharactersDataset = {
  characters: BiblicalCharacter[];
};

function isCharacterKeyChapter(value: unknown): value is CharacterKeyChapter {
  return (
    isRecord(value) &&
    typeof value.code === "string" &&
    typeof value.chapter === "number" &&
    Number.isInteger(value.chapter) &&
    value.chapter >= 1 &&
    isLocalizedText(value.note)
  );
}

function isBiblicalCharacter(value: unknown): value is BiblicalCharacter {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isLocalizedText(value.name) &&
    isCharacterTestament(value.testament) &&
    isLocalizedText(value.era) &&
    isLocalizedText(value.role) &&
    isLocalizedText(value.summary) &&
    isLocalizedText(value.strengths) &&
    isLocalizedText(value.struggles) &&
    isLocalizedText(value.lesson) &&
    Array.isArray(value.keyChapters) &&
    value.keyChapters.every(isCharacterKeyChapter)
  );
}

function isCharactersDataset(value: unknown): value is CharactersDataset {
  return (
    isRecord(value) &&
    Array.isArray(value.characters) &&
    value.characters.every(isBiblicalCharacter)
  );
}

const STUDY_DIR = join(process.cwd(), "data", "study");

let charactersCache: CharactersDataset | undefined;

export function loadCharacters(): CharactersDataset {
  if (!charactersCache) {
    const file = join(STUDY_DIR, "characters.json");
    const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
    if (!isCharactersDataset(parsed)) {
      throw new Error(`Invalid characters dataset format: ${file}`);
    }
    charactersCache = parsed;
  }
  return charactersCache;
}

export function getCharacters(): readonly BiblicalCharacter[] {
  return loadCharacters().characters;
}

export function getCharacterById(id: string): BiblicalCharacter | undefined {
  return loadCharacters().characters.find((character) => character.id === id);
}

/**
 * Filters characters by testament.
 * Passing `"ot"` or `"nt"` includes `"both"` figures who span both Testaments.
 */
export function filterCharactersByTestament(
  testament: "all" | CharacterTestament,
): BiblicalCharacter[] {
  const all = loadCharacters().characters;
  if (testament === "all") return [...all];
  if (testament === "both") return all.filter((c) => c.testament === "both");
  return all.filter((c) => c.testament === testament || c.testament === "both");
}

export function getCharacterEras(locale: Locale = "vi"): string[] {
  const seen = new Set<string>();
  const eras: string[] = [];
  for (const character of loadCharacters().characters) {
    const label = character.era[locale];
    if (!seen.has(label)) {
      seen.add(label);
      eras.push(label);
    }
  }
  return eras;
}

export function getCharactersByBook(code: string): BiblicalCharacter[] {
  return loadCharacters().characters.filter((c) =>
    c.keyChapters.some((ref) => ref.code === code),
  );
}

export function getCharactersByChapter(code: string, chapter: number): BiblicalCharacter[] {
  return loadCharacters().characters.filter((c) =>
    c.keyChapters.some((ref) => ref.code === code && ref.chapter === chapter),
  );
}

export function characterChapterHref(
  ref: Pick<CharacterKeyChapter, "code" | "chapter">,
  locale: Locale = "vi",
): string | null {
  const book = bookByCode(ref.code, locale);
  if (!book) return null;
  return chapterHref({ slug: book.slug, number: ref.chapter, locale });
}

export function matchesCharacter(character: BiblicalCharacter, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystack = normalizeSearch(
    `${character.id} ${character.name.vi} ${character.name.en} ${character.role.vi} ${character.role.en} ${character.era.vi} ${character.era.en} ${character.summary.vi} ${character.summary.en}`,
  );
  return normalizedQuery.split(" ").every((term) => haystack.includes(term));
}
