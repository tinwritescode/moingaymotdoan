import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { chaptersOf, type Bible } from "@moingaymotdoan/core/content";
import { BOOKS_EN, BOOKS_VI, groupBooks, testamentOf, type BookGroupId } from "@moingaymotdoan/core/content";
import { lookupRef } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import {
  getBookIntroByCode,
  getBookIntroBySlug,
  getBookIntrosByGroup,
  getBookIntrosByTestament,
  listBookIntros,
  loadBookIntros,
} from "./book-intros";
import {
  GLOSSARY_CATEGORIES,
  getGlossaryByCategory,
  getGlossaryEntryById,
  listGlossaryEntries,
  loadGlossary,
  lookupGlossaryTerm,
  matchesGlossaryEntry,
  searchGlossary,
} from "./glossary";

function loadBibleDataset(locale: Locale): Bible {
  const dir = join(process.cwd(), "data", locale === "en" ? "bible-en" : "bible");
  const books = locale === "en" ? BOOKS_EN : BOOKS_VI;
  const map = new Map<string, string[][]>();
  for (const book of books) {
    const raw: unknown = JSON.parse(readFileSync(join(dir, `${book.code}.json`), "utf8"));
    const chapters =
      typeof raw === "object" && raw !== null && "chapters" in raw && Array.isArray(raw.chapters)
        ? (raw.chapters as string[][])
        : [];
    map.set(book.code, chapters);
  }
  return map;
}

const bibleVi = loadBibleDataset("vi");
const bibleEn = loadBibleDataset("en");

function expectedGroupOf(order: number): BookGroupId {
  const grouped = groupBooks(BOOKS_VI.map((book) => ({ book })));
  for (const g of grouped) {
    if (g.entries.some((e) => e.book.order === order)) return g.id;
  }
  throw new Error(`No group found for order ${order}`);
}

function assertCleanVietnameseText(text: string, label: string) {
  expect(text, `${label}: must not contain Giê-xu / Giê-su drift`).not.toMatch(/Giê-xu|Giê-su/i);
  const withoutAllowedCompounds = text.replace(/chương trình|văn chương|hiến chương/gi, "");
  expect(withoutAllowedCompounds, `${label}: must use "đoạn" not "chương"`).not.toMatch(
    /(?:^|[^\p{L}])chương(?:$|[^\p{L}])/iu,
  );
}

function assertValidRef(refText: string, locale: Locale, context: string) {
  const bible = locale === "en" ? bibleEn : bibleVi;
  const resolved = lookupRef({ text: refText, book: undefined, bible, locale });
  expect(resolved.verses.length, `${context}: "${refText}" must resolve to at least 1 verse`).toBeGreaterThan(0);
  for (const verse of resolved.verses) {
    expect(verse.text, `${context}: "${refText}" must not point to an omitted/empty verse`).not.toBe(
      "[Verse omitted in earliest manuscripts]",
    );
    expect(verse.text.trim().length, `${context}: "${refText}" verse text must be non-empty`).toBeGreaterThan(0);
  }
  const from = resolved.verses[0].number;
  const to = resolved.verses[resolved.verses.length - 1].number;
  return `${resolved.book.code}:${resolved.chapter}:${from}-${to}`;
}

describe("66 Book Introductions (Item #11)", () => {
  it("loads all 66 canonical books in exact order for both VI and EN", () => {
    const vi = loadBookIntros("vi");
    const en = loadBookIntros("en");

    expect(vi.locale).toBe("vi");
    expect(en.locale).toBe("en");
    expect(vi.books).toHaveLength(66);
    expect(en.books).toHaveLength(66);

    for (let i = 0; i < 66; i++) {
      const bookVi = BOOKS_VI[i];
      const bookEn = BOOKS_EN[i];
      const introVi = vi.books[i];
      const introEn = en.books[i];
      const expectedChapters = chaptersOf(bibleVi, bookVi).length;
      const expectedTestament = testamentOf(bookVi);
      const expectedGroup = expectedGroupOf(bookVi.order);

      expect(introVi.code).toBe(bookVi.code);
      expect(introVi.slug).toBe(bookVi.slug);
      expect(introVi.name).toBe(bookVi.name);
      expect(introVi.testament).toBe(expectedTestament);
      expect(introVi.group).toBe(expectedGroup);
      expect(introVi.chapterCount).toBe(expectedChapters);

      expect(introEn.code).toBe(bookEn.code);
      expect(introEn.slug).toBe(bookEn.slug);
      expect(introEn.name).toBe(bookEn.name);
      expect(introEn.testament).toBe(expectedTestament);
      expect(introEn.group).toBe(expectedGroup);
      expect(introEn.chapterCount).toBe(expectedChapters);
    }
  });

  it("validates rich non-empty fields, contiguous chapter outlines (1..chapterCount), keyVerses, and VI naming", () => {
    const viBooks = listBookIntros("vi");
    const enBooks = listBookIntros("en");

    for (let i = 0; i < 66; i++) {
      const vi = viBooks[i];
      const en = enBooks[i];

      for (const [locale, intro] of [
        ["vi", vi],
        ["en", en],
      ] as const) {
        const label = `${intro.code} (${locale})`;
        expect(intro.author.trim().length, `${label} author`).toBeGreaterThan(5);
        expect(intro.audienceAndDate.trim().length, `${label} audienceAndDate`).toBeGreaterThan(10);
        expect(intro.summary.trim().length, `${label} summary`).toBeGreaterThan(80);
        expect(intro.christConnection.trim().length, `${label} christConnection`).toBeGreaterThan(60);
        expect(intro.readingTips.trim().length, `${label} readingTips`).toBeGreaterThan(60);

        expect(intro.outline.length, `${label} outline parts`).toBeGreaterThanOrEqual(3);
        expect(intro.outline.length, `${label} outline parts`).toBeLessThanOrEqual(5);
        expect(intro.outline[0].fromChapter, `${label} starts at ch 1`).toBe(1);
        expect(intro.outline[intro.outline.length - 1].toChapter, `${label} ends at last ch`).toBe(
          intro.chapterCount,
        );

        for (let p = 0; p < intro.outline.length; p++) {
          const part = intro.outline[p];
          expect(part.range.trim().length, `${label} outline[${p}].range`).toBeGreaterThan(0);
          expect(part.title.trim().length, `${label} outline[${p}].title`).toBeGreaterThan(0);
          expect(part.summary.trim().length, `${label} outline[${p}].summary`).toBeGreaterThan(15);
          expect(part.fromChapter, `${label} outline[${p}].fromChapter`).toBeGreaterThanOrEqual(1);
          expect(part.toChapter, `${label} outline[${p}].toChapter`).toBeLessThanOrEqual(intro.chapterCount);
          expect(part.fromChapter, `${label} outline[${p}] range order`).toBeLessThanOrEqual(part.toChapter);
          if (p > 0) {
            expect(part.fromChapter, `${label} outline[${p}] no chapter gap`).toBeLessThanOrEqual(
              intro.outline[p - 1].toChapter + 1,
            );
          }
        }

        expect(intro.coreThemes.length, `${label} coreThemes count`).toBeGreaterThanOrEqual(3);
        expect(intro.coreThemes.length, `${label} coreThemes count`).toBeLessThanOrEqual(4);
        for (const theme of intro.coreThemes) {
          expect(theme.trim().length, `${label} theme non-empty`).toBeGreaterThan(10);
        }

        expect(intro.keyVerses.length, `${label} keyVerses count`).toBeGreaterThanOrEqual(2);
        expect(intro.keyVerses.length, `${label} keyVerses count`).toBeLessThanOrEqual(3);
      }

      // Check Vietnamese naming conventions across all fields
      assertCleanVietnameseText(
        [
          vi.author,
          vi.audienceAndDate,
          vi.summary,
          vi.christConnection,
          vi.readingTips,
          ...vi.coreThemes,
          ...vi.outline.flatMap((p) => [p.range, p.title, p.summary]),
        ].join("\n"),
        `${vi.code} (vi)`,
      );

      // Verify all keyVerses resolve cleanly against data/bible and data/bible-en and match 1:1
      const viRefKeys = vi.keyVerses.map((ref) => assertValidRef(ref, "vi", `${vi.code} vi`));
      const enRefKeys = en.keyVerses.map((ref) => assertValidRef(ref, "en", `${en.code} en`));
      expect(viRefKeys, `${vi.code}: VI and EN keyVerses should match identically`).toEqual(enRefKeys);
    }
  });

  it("supports lookups by code, VI/EN slug, testament, and group", () => {
    expect(getBookIntroByCode({ code: "psa", locale: "vi" })?.name).toBe("Thi-thiên");
    expect(getBookIntroByCode({ code: "PSA", locale: "en" })?.name).toBe("Psalms");
    expect(getBookIntroBySlug({ slug: "genesis", locale: "vi" })?.code).toBe("GEN");
    expect(getBookIntroBySlug({ slug: "sang-the-ky", locale: "en" })?.name).toBe("Genesis");
    expect(getBookIntroBySlug({ slug: "not-a-book", locale: "vi" })).toBeUndefined();

    expect(getBookIntrosByTestament({ testament: "cu-uoc", locale: "vi" })).toHaveLength(39);
    expect(getBookIntrosByTestament({ testament: "tan-uoc", locale: "en" })).toHaveLength(27);
    expect(getBookIntrosByGroup({ group: "law", locale: "vi" })).toHaveLength(5);
    expect(getBookIntrosByGroup({ group: "paul", locale: "en" })).toHaveLength(13);
  });
});

describe("Bible & 1926 Archaic Word Glossary (Item #13)", () => {
  it("has at least 250 unique, aligned bilingual entries covering all 4 categories", () => {
    const vi = loadGlossary("vi");
    const en = loadGlossary("en");

    expect(vi.locale).toBe("vi");
    expect(en.locale).toBe("en");
    expect(vi.entries.length).toBeGreaterThanOrEqual(250);
    expect(en.entries.length).toBe(vi.entries.length);

    const seenIds = new Set<string>();
    const seenViTerms = new Set<string>();
    for (let i = 0; i < vi.entries.length; i++) {
      const eVi = vi.entries[i];
      const eEn = en.entries[i];

      expect(eVi.id).toBe(eEn.id);
      expect(eVi.category).toBe(eEn.category);
      expect(seenIds.has(eVi.id), `Duplicate glossary ID: ${eVi.id}`).toBe(false);
      seenIds.add(eVi.id);
      expect(seenViTerms.has(eVi.term.toLowerCase()), `Duplicate VI term: ${eVi.term}`).toBe(false);
      seenViTerms.add(eVi.term.toLowerCase());
    }

    for (const category of GLOSSARY_CATEGORIES) {
      const viCat = getGlossaryByCategory({ category, locale: "vi" });
      const enCat = getGlossaryByCategory({ category, locale: "en" });
      expect(viCat.length, `Category ${category} VI count`).toBeGreaterThanOrEqual(30);
      expect(enCat.length, `Category ${category} EN count`).toBe(viCat.length);
    }
  });

  it("validates every glossary entry's fields, scripture references, VI canonical naming, and real 1926 word occurrences", () => {
    const viEntries = listGlossaryEntries("vi");
    const enEntries = listGlossaryEntries("en");

    for (let i = 0; i < viEntries.length; i++) {
      const vi = viEntries[i];
      const en = enEntries[i];

      for (const [locale, entry] of [
        ["vi", vi],
        ["en", en],
      ] as const) {
        const ctx = `${entry.id} (${locale})`;
        expect(entry.id.trim().length, `${ctx} id`).toBeGreaterThan(0);
        expect(entry.term.trim().length, `${ctx} term`).toBeGreaterThan(0);
        expect(entry.shortDef.trim().length, `${ctx} shortDef`).toBeGreaterThan(8);
        expect(entry.explanation.trim().length, `${ctx} explanation`).toBeGreaterThan(30);
        expect(entry.exampleRefs.length, `${ctx} exampleRefs`).toBeGreaterThanOrEqual(1);
        if (entry.aliases) {
          for (const alias of entry.aliases) {
            expect(alias.trim().length, `${ctx} alias non-empty`).toBeGreaterThan(0);
          }
        }
        if (entry.category === "archaic-1926" || entry.category === "measures-units") {
          expect(entry.modernEquivalent?.trim().length ?? 0, `${ctx} modernEquivalent`).toBeGreaterThan(0);
        }
      }

      assertCleanVietnameseText(
        [vi.term, ...(vi.aliases ?? []), vi.shortDef, vi.explanation, vi.modernEquivalent ?? ""].join("\n"),
        `${vi.id} (vi)`,
      );

      const viRefKeys = vi.exampleRefs.map((ref) => assertValidRef(ref, "vi", `${vi.id} vi`));
      const enRefKeys = en.exampleRefs.map((ref) => assertValidRef(ref, "en", `${en.id} en`));
      expect(viRefKeys, `${vi.id}: VI and EN exampleRefs must align 1:1`).toEqual(enRefKeys);

      // Every archaic-1926 entry's Vietnamese headword must genuinely appear in its cited 1926 Bible verse(s)
      if (vi.category === "archaic-1926") {
        const escaped = vi.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const wordRegex = new RegExp(`(?:^|[^\\p{L}])${escaped}(?:$|[^\\p{L}])`, "iu");
        const matchedInAnyExample = vi.exampleRefs.some((refText) => {
          const resolved = lookupRef({ text: refText, book: undefined, bible: bibleVi, locale: "vi" });
          const verseBody = resolved.verses.map((v) => v.text).join(" ");
          return wordRegex.test(verseBody);
        });
        expect(
          matchedInAnyExample,
          `archaic-1926 term "${vi.term}" (${vi.id}) must appear in its cited 1926 verse(s): ${vi.exampleRefs.join(", ")}`,
        ).toBe(true);
      }
    }
  });

  it("supports accent-insensitive lookup, alias matching, and ranked search", () => {
    // Accent-insensitive Vietnamese lookup (with and without diacritics)
    const sanh = lookupGlossaryTerm({ term: "sanh", locale: "vi" });
    expect(sanh?.category).toBe("archaic-1926");

    const dangNoDiacritics = lookupGlossaryTerm({ term: "dang", locale: "vi" });
    expect(dangNoDiacritics?.term.toLowerCase()).toBe("đặng");

    const gomGhiecNoDiacritics = lookupGlossaryTerm({ term: "gom ghiec", locale: "vi" });
    expect(gomGhiecNoDiacritics?.category).toBe("archaic-1926");

    const giaoUoc = lookupGlossaryTerm({ term: "giao uoc", locale: "vi" });
    expect(giaoUoc?.category).toBe("theology");

    const hesed = lookupGlossaryTerm({ term: "hesed", locale: "en" });
    expect(hesed?.category).toBe("original-language");

    // Lookup by ID aligns across locales
    const byIdVi = getGlossaryEntryById({ id: sanh?.id ?? "", locale: "vi" });
    const byIdEn = getGlossaryEntryById({ id: sanh?.id ?? "", locale: "en" });
    expect(byIdVi).toBeDefined();
    expect(byIdEn).toBeDefined();

    // Search ranks exact/prefix matches first and filters by category
    const cubitResults = searchGlossary({ query: "cu-de", locale: "vi", category: "measures-units" });
    expect(cubitResults.length).toBeGreaterThan(0);
    expect(cubitResults[0].category).toBe("measures-units");
    expect(matchesGlossaryEntry(cubitResults[0], "cu")).toBe(true);

    const graceResults = searchGlossary({ query: "grace", locale: "en", category: "theology" });
    expect(graceResults.length).toBeGreaterThan(0);
    expect(graceResults[0].term.toLowerCase()).toContain("grace");
  });
});
