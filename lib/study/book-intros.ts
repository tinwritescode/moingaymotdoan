import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bookByCode, bookFromAnySlug, type BookGroupId } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";

export type BookTestament = "cu-uoc" | "tan-uoc";

export type BookOutlinePart = {
  /** Human-readable range label (e.g. "Đoạn 1–11" or "Chapters 1–11"). */
  range: string;
  fromChapter: number;
  toChapter: number;
  title: string;
  summary: string;
};

export type BookIntro = {
  code: string;
  slug: string;
  name: string;
  testament: BookTestament;
  group: BookGroupId;
  chapterCount: number;
  author: string;
  audienceAndDate: string;
  summary: string;
  outline: BookOutlinePart[];
  coreThemes: string[];
  christConnection: string;
  readingTips: string;
  keyVerses: string[];
};

export type BookIntroDataset = {
  locale: Locale;
  books: BookIntro[];
};

const VALID_GROUPS = new Set<string>([
  "law",
  "history",
  "poetry",
  "majorProphets",
  "minorProphets",
  "gospels",
  "paul",
  "general",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isBookGroupId(value: unknown): value is BookGroupId {
  return typeof value === "string" && VALID_GROUPS.has(value);
}

function isBookTestament(value: unknown): value is BookTestament {
  return value === "cu-uoc" || value === "tan-uoc";
}

function isOutlinePart(value: unknown): value is BookOutlinePart {
  return (
    isRecord(value) &&
    typeof value.range === "string" &&
    typeof value.fromChapter === "number" &&
    Number.isInteger(value.fromChapter) &&
    typeof value.toChapter === "number" &&
    Number.isInteger(value.toChapter) &&
    typeof value.title === "string" &&
    typeof value.summary === "string"
  );
}

function isBookIntro(value: unknown): value is BookIntro {
  return (
    isRecord(value) &&
    typeof value.code === "string" &&
    typeof value.slug === "string" &&
    typeof value.name === "string" &&
    isBookTestament(value.testament) &&
    isBookGroupId(value.group) &&
    typeof value.chapterCount === "number" &&
    Number.isInteger(value.chapterCount) &&
    typeof value.author === "string" &&
    typeof value.audienceAndDate === "string" &&
    typeof value.summary === "string" &&
    Array.isArray(value.outline) &&
    value.outline.every(isOutlinePart) &&
    isStringArray(value.coreThemes) &&
    typeof value.christConnection === "string" &&
    typeof value.readingTips === "string" &&
    isStringArray(value.keyVerses)
  );
}

function isBookIntroDataset(value: unknown): value is BookIntroDataset {
  return (
    isRecord(value) &&
    (value.locale === "vi" || value.locale === "en") &&
    Array.isArray(value.books) &&
    value.books.every(isBookIntro)
  );
}

const STUDY_DIR = join(process.cwd(), "data", "study");
const datasetCache: Partial<Record<Locale, BookIntroDataset>> = {};
const byCodeCache: Partial<Record<Locale, ReadonlyMap<string, BookIntro>>> = {};

export function loadBookIntros(locale: Locale = "vi"): BookIntroDataset {
  const existing = datasetCache[locale];
  if (existing) return existing;

  const file = join(STUDY_DIR, `book-intros-${locale}.json`);
  const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
  if (!isBookIntroDataset(parsed) || parsed.locale !== locale) {
    throw new Error(`Invalid book introductions dataset: ${file}`);
  }
  datasetCache[locale] = parsed;
  byCodeCache[locale] = new Map(parsed.books.map((book) => [book.code, book]));
  return parsed;
}

export function listBookIntros(locale: Locale = "vi"): readonly BookIntro[] {
  return loadBookIntros(locale).books;
}

function codeMap(locale: Locale): ReadonlyMap<string, BookIntro> {
  loadBookIntros(locale);
  return byCodeCache[locale] ?? new Map<string, BookIntro>();
}

/** Looks up a book introduction by canonical 3-letter code (e.g. "GEN", "PSA", "REV"). */
export function getBookIntroByCode(args: { code: string; locale?: Locale }): BookIntro | undefined {
  const locale = args.locale ?? "vi";
  return codeMap(locale).get(args.code.trim().toUpperCase());
}

/** Looks up a book introduction by either its Vietnamese or English slug. */
export function getBookIntroBySlug(args: { slug: string; locale?: Locale }): BookIntro | undefined {
  const locale = args.locale ?? "vi";
  const normalizedSlug = args.slug.trim().toLowerCase();
  const matchedBook = bookFromAnySlug(normalizedSlug, locale) ?? bookByCode(normalizedSlug.toUpperCase(), locale);
  if (!matchedBook) return undefined;
  return codeMap(locale).get(matchedBook.code);
}

export function getBookIntrosByGroup(args: { group: BookGroupId; locale?: Locale }): BookIntro[] {
  return listBookIntros(args.locale ?? "vi").filter((book) => book.group === args.group);
}

export function getBookIntrosByTestament(args: { testament: BookTestament; locale?: Locale }): BookIntro[] {
  return listBookIntros(args.locale ?? "vi").filter((book) => book.testament === args.testament);
}
