import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BOOKS_EN, BOOKS_VI, bookByCode, testamentOf } from "@moingaymotdoan/core/content";
import { normalizeSearch } from "@moingaymotdoan/core/moods";
import {
  characterChapterHref,
  filterCharactersByTestament,
  getCharacterById,
  getCharacterEras,
  getCharacters,
  getCharactersByBook,
  getCharactersByChapter,
  isCharacterTestament,
  loadCharacters,
  matchesCharacter,
} from "./characters";
import {
  formatPlanChapterLabel,
  getReadingPlanById,
  getReadingPlanDay,
  getReadingPlans,
  getReadingPlansByCategory,
  isPlanCategory,
  loadReadingPlans,
  matchesReadingPlan,
  planChapterHref,
  readingPlanTotalChapters,
  readingPlanUniqueChapterKeys,
} from "./reading-plans";
import {
  findThreadsForChapter,
  getAllThreadScriptureRefs,
  getCovenantsThread,
  getMiraclesThread,
  getParablesThread,
  getPropheciesThread,
  getThreadById,
  getThreads,
  isThreadId,
  loadThreads,
  matchesThreadItem,
  scriptureRefHref,
  type ScriptureRef,
} from "./threads";

type BibleBookData = { code: string; chapters: string[][] };

const ROOT = process.cwd();

function loadBibleMap(dir: "bible" | "bible-en"): Map<string, string[][]> {
  const map = new Map<string, string[][]>();
  for (const book of BOOKS_VI) {
    const raw = readFileSync(join(ROOT, "data", dir, `${book.code}.json`), "utf8");
    const parsed = JSON.parse(raw) as BibleBookData;
    map.set(book.code, parsed.chapters);
  }
  return map;
}

const BIBLE_VI = loadBibleMap("bible");
const BIBLE_EN = loadBibleMap("bible-en");

const ALL_CHAPTER_KEYS = new Set<string>();
const NT_CHAPTER_KEYS = new Set<string>();
const BOOK_GROUP_CHAPTER_KEYS = {
  gospels: new Set<string>(),
  proverbs: new Set<string>(),
  acts: new Set<string>(),
  paul: new Set<string>(),
  wisdom: new Set<string>(),
  torah: new Set<string>(),
  prophets: new Set<string>(),
};

const PAUL_CODES = new Set([
  "ROM",
  "1CO",
  "2CO",
  "GAL",
  "EPH",
  "PHI",
  "COL",
  "1TH",
  "2TH",
  "1TI",
  "2TI",
  "TIT",
  "PHM",
]);
const TORAH_CODES = new Set(["GEN", "EXO", "LEV", "NUM", "DEU"]);
const GOSPEL_CODES = new Set(["MAT", "MAR", "LUK", "JOH"]);
const WISDOM_CODES = new Set(["PSA", "PRO", "ECC"]);
const PROPHET_CODES = new Set([
  "ISA",
  "JER",
  "LAM",
  "EZE",
  "DAN",
  "HOS",
  "JOE",
  "AMO",
  "OBA",
  "JON",
  "MIC",
  "NAH",
  "HAB",
  "ZEP",
  "HAG",
  "ZEC",
  "MAL",
]);

for (const book of BOOKS_VI) {
  const chapters = BIBLE_VI.get(book.code) ?? [];
  for (let ch = 1; ch <= chapters.length; ch++) {
    const key = `${book.code}:${ch}`;
    ALL_CHAPTER_KEYS.add(key);
    if (testamentOf(book) === "tan-uoc") NT_CHAPTER_KEYS.add(key);
    if (GOSPEL_CODES.has(book.code)) BOOK_GROUP_CHAPTER_KEYS.gospels.add(key);
    if (book.code === "PRO") BOOK_GROUP_CHAPTER_KEYS.proverbs.add(key);
    if (book.code === "ACT") BOOK_GROUP_CHAPTER_KEYS.acts.add(key);
    if (PAUL_CODES.has(book.code)) BOOK_GROUP_CHAPTER_KEYS.paul.add(key);
    if (WISDOM_CODES.has(book.code)) BOOK_GROUP_CHAPTER_KEYS.wisdom.add(key);
    if (TORAH_CODES.has(book.code)) BOOK_GROUP_CHAPTER_KEYS.torah.add(key);
    if (PROPHET_CODES.has(book.code)) BOOK_GROUP_CHAPTER_KEYS.prophets.add(key);
  }
}

const VI_DRIFT_GIE_XU = /Giê-xu/i;
const VI_DRIFT_BARE_JESUS = /\bJesus\b/;
const VI_DRIFT_CHUONG = /\bchương\b/iu;

function assertValidChapter(code: string, chapter: number, context: string) {
  const viBook = BIBLE_VI.get(code);
  const enBook = BIBLE_EN.get(code);
  expect(viBook, `${context}: unknown book code ${code}`).toBeDefined();
  expect(enBook, `${context}: missing EN book code ${code}`).toBeDefined();
  expect(
    Number.isInteger(chapter) && chapter >= 1 && chapter <= (viBook?.length ?? 0),
    `${context}: invalid chapter ${code} ${chapter}`,
  ).toBe(true);
  expect(
    chapter <= (enBook?.length ?? 0),
    `${context}: chapter ${code} ${chapter} missing in EN`,
  ).toBe(true);
}

function assertCleanLocalized(
  text: { vi: string; en: string },
  context: string,
  minLength = 2,
) {
  expect(text.vi.trim().length, `${context}.vi too short`).toBeGreaterThanOrEqual(minLength);
  expect(text.en.trim().length, `${context}.en too short`).toBeGreaterThanOrEqual(minLength);
  expect(VI_DRIFT_GIE_XU.test(text.vi), `${context}.vi contains Giê-xu drift: ${text.vi}`).toBe(false);
  expect(
    VI_DRIFT_BARE_JESUS.test(text.vi),
    `${context}.vi contains bare English Jesus: ${text.vi}`,
  ).toBe(false);
  expect(
    VI_DRIFT_CHUONG.test(text.vi),
    `${context}.vi uses "chương" instead of "đoạn": ${text.vi}`,
  ).toBe(false);
}

function assertValidScriptureRef(ref: ScriptureRef, context: string) {
  assertValidChapter(ref.code, ref.chapter, context);
  assertCleanLocalized(ref.label, `${context}.label`);

  const viVerses = BIBLE_VI.get(ref.code)?.[ref.chapter - 1] ?? [];
  const enVerses = BIBLE_EN.get(ref.code)?.[ref.chapter - 1] ?? [];
  const end = ref.verseEnd ?? ref.verseStart;

  expect(Number.isInteger(ref.verseStart) && ref.verseStart >= 1, `${context}: bad verseStart`).toBe(
    true,
  );
  expect(Number.isInteger(end) && end >= ref.verseStart, `${context}: bad verseEnd`).toBe(true);
  expect(
    end <= viVerses.length,
    `${context}: ${ref.code} ${ref.chapter}:${ref.verseStart}-${end} exceeds VI verses (${viVerses.length})`,
  ).toBe(true);
  expect(
    end <= enVerses.length,
    `${context}: ${ref.code} ${ref.chapter}:${ref.verseStart}-${end} exceeds EN verses (${enVerses.length})`,
  ).toBe(true);

  const viSlice = viVerses.slice(ref.verseStart - 1, end).filter((v) => v.trim().length > 0);
  const enSlice = enVerses.slice(ref.verseStart - 1, end).filter((v) => v.trim().length > 0);
  expect(viSlice.length, `${context}: empty VI verse text`).toBeGreaterThan(0);
  expect(enSlice.length, `${context}: empty EN verse text`).toBeGreaterThan(0);

  const viBook = bookByCode(ref.code, "vi");
  const enBook = bookByCode(ref.code, "en");
  expect(viBook).toBeDefined();
  expect(enBook).toBeDefined();
  expect(
    ref.label.vi.startsWith(`${viBook!.name} `),
    `${context}: VI label "${ref.label.vi}" must start with "${viBook!.name} "`,
  ).toBe(true);
  const validEnPrefix =
    ref.label.en.startsWith(`${enBook!.name} `) ||
    (ref.code === "PSA" && ref.label.en.startsWith("Psalm ")) ||
    (ref.code === "SOL" && ref.label.en.startsWith("Song of Songs "));
  expect(
    validEnPrefix,
    `${context}: EN label "${ref.label.en}" must start with "${enBook!.name} "`,
  ).toBe(true);

  expect(scriptureRefHref(ref, "vi")).not.toBeNull();
  expect(scriptureRefHref(ref, "en")).not.toBeNull();
}

describe("Item #14 — 15 Curated Reading Plans", () => {
  const EXPECTED_PLANS: ReadonlyArray<readonly [string, number]> = [
    ["beginner-14", 14],
    ["life-of-jesus-30", 30],
    ["gospels-30", 30],
    ["proverbs-31", 31],
    ["psalms-prayer-30", 30],
    ["lent-easter-40", 40],
    ["advent-christmas-25", 25],
    ["early-church-28", 28],
    ["paul-letters-45", 45],
    ["wisdom-books-60", 60],
    ["torah-60", 60],
    ["new-testament-90", 90],
    ["prophets-90", 90],
    ["bible-canonical-365", 365],
    ["bible-chronological-365", 365],
  ];

  it("loads all 15 expected plans with exact durations and sequential days", () => {
    const dataset = loadReadingPlans();
    expect(dataset.plans).toHaveLength(15);
    expect(ALL_CHAPTER_KEYS.size).toBe(1189);
    expect(NT_CHAPTER_KEYS.size).toBe(260);

    const ids = dataset.plans.map((p) => p.id);
    expect(ids).toEqual(EXPECTED_PLANS.map(([id]) => id));

    for (const [expectedId, expectedDays] of EXPECTED_PLANS) {
      const plan = getReadingPlanById(expectedId);
      expect(plan, `missing plan ${expectedId}`).toBeDefined();
      expect(plan!.durationDays).toBe(expectedDays);
      expect(plan!.days).toHaveLength(expectedDays);
      expect(isPlanCategory(plan!.category)).toBe(true);
      expect(plan!.estimatedMinutesPerDay).toBeGreaterThan(0);

      assertCleanLocalized(plan!.name, `plan[${expectedId}].name`, 4);
      assertCleanLocalized(plan!.tagline, `plan[${expectedId}].tagline`, 8);
      assertCleanLocalized(plan!.description, `plan[${expectedId}].description`, 20);

      plan!.days.forEach((day, idx) => {
        expect(day.day, `${expectedId} day index ${idx}`).toBe(idx + 1);
        assertCleanLocalized(day.title, `${expectedId} day ${day.day} title`, 3);
        assertCleanLocalized(day.intro, `${expectedId} day ${day.day} intro`, 20);
        expect(day.chapters.length, `${expectedId} day ${day.day} chapters`).toBeGreaterThan(0);
        for (const ref of day.chapters) {
          assertValidChapter(ref.code, ref.chapter, `${expectedId} day ${day.day}`);
        }
      });
    }
  });

  it("covers all 1,189 unique chapters in both 365-day plans without gaps or duplicates", () => {
    const canonical = getReadingPlanById("bible-canonical-365")!;
    const chronological = getReadingPlanById("bible-chronological-365")!;

    const canonicalKeys = readingPlanUniqueChapterKeys(canonical);
    const chronologicalKeys = readingPlanUniqueChapterKeys(chronological);

    expect(readingPlanTotalChapters(canonical)).toBe(1189);
    expect(canonicalKeys.size).toBe(1189);
    expect(readingPlanTotalChapters(chronological)).toBe(1189);
    expect(chronologicalKeys.size).toBe(1189);

    for (const key of ALL_CHAPTER_KEYS) {
      expect(canonicalKeys.has(key), `canonical-365 missing ${key}`).toBe(true);
      expect(chronologicalKeys.has(key), `chronological-365 missing ${key}`).toBe(true);
    }

    // Chronological order must genuinely differ from canonical order (e.g. Job placed in patriarchal era).
    const canonicalSeq = canonical.days.flatMap((d) => d.chapters.map((c) => `${c.code}:${c.chapter}`));
    const chronoSeq = chronological.days.flatMap((d) =>
      d.chapters.map((c) => `${c.code}:${c.chapter}`),
    );
    expect(chronoSeq).not.toEqual(canonicalSeq);
  });

  it("covers all 260 NT chapters in new-testament-90 and complete canonical ranges in focused plans", () => {
    const checks: ReadonlyArray<readonly [string, Set<string>]> = [
      ["new-testament-90", NT_CHAPTER_KEYS],
      ["gospels-30", BOOK_GROUP_CHAPTER_KEYS.gospels],
      ["proverbs-31", BOOK_GROUP_CHAPTER_KEYS.proverbs],
      ["early-church-28", BOOK_GROUP_CHAPTER_KEYS.acts],
      ["paul-letters-45", BOOK_GROUP_CHAPTER_KEYS.paul],
      ["wisdom-books-60", BOOK_GROUP_CHAPTER_KEYS.wisdom],
      ["torah-60", BOOK_GROUP_CHAPTER_KEYS.torah],
      ["prophets-90", BOOK_GROUP_CHAPTER_KEYS.prophets],
    ];

    for (const [planId, expectedSet] of checks) {
      const plan = getReadingPlanById(planId)!;
      const keys = readingPlanUniqueChapterKeys(plan);
      expect(keys.size, `${planId} unique chapter count`).toBe(expectedSet.size);
      expect(readingPlanTotalChapters(plan), `${planId} has duplicate chapters`).toBe(
        expectedSet.size,
      );
      for (const key of expectedSet) {
        expect(keys.has(key), `${planId} missing ${key}`).toBe(true);
      }
    }
  });

  it("exposes working query, routing, and formatting helpers", () => {
    expect(getReadingPlans()).toHaveLength(15);
    expect(getReadingPlansByCategory("whole-bible").map((p) => p.id)).toEqual([
      "bible-canonical-365",
      "bible-chronological-365",
    ]);
    const day1 = getReadingPlanDay("proverbs-31", 1);
    expect(day1?.chapters).toEqual([{ code: "PRO", chapter: 1 }]);
    expect(getReadingPlanDay("proverbs-31", 99)).toBeUndefined();

    expect(formatPlanChapterLabel({ code: "GEN", chapter: 1 }, "vi")).toBe("Sáng-thế Ký 1");
    expect(formatPlanChapterLabel({ code: "GEN", chapter: 1 }, "en")).toBe("Genesis 1");
    expect(planChapterHref({ code: "JOH", chapter: 3 }, "vi")).toBe("/giang/3");
    expect(planChapterHref({ code: "JOH", chapter: 3 }, "en")).toBe("/en/john/3");
    expect(planChapterHref({ code: "NOPE", chapter: 1 }, "vi")).toBeNull();

    const advent = getReadingPlanById("advent-christmas-25")!;
    expect(matchesReadingPlan(advent, normalizeSearch("giang sinh"))).toBe(true);
    expect(matchesReadingPlan(advent, normalizeSearch("christmas"))).toBe(true);
    expect(matchesReadingPlan(advent, normalizeSearch("ngu kinh"))).toBe(false);
  });
});

describe("Item #15a — 100 Biblical Biographies", () => {
  it("loads exactly 100 unique bilingual characters with verified keyChapters and clean VI naming", () => {
    const dataset = loadCharacters();
    expect(dataset.characters).toHaveLength(100);

    const seenIds = new Set<string>();
    let otCount = 0;
    let ntCount = 0;

    for (const c of dataset.characters) {
      expect(/^[a-z0-9-]+$/.test(c.id), `invalid id ${c.id}`).toBe(true);
      expect(seenIds.has(c.id), `duplicate character id ${c.id}`).toBe(false);
      seenIds.add(c.id);

      expect(isCharacterTestament(c.testament), `invalid testament for ${c.id}`).toBe(true);
      if (c.testament === "ot" || c.testament === "both") otCount++;
      if (c.testament === "nt" || c.testament === "both") ntCount++;

      assertCleanLocalized(c.name, `character[${c.id}].name`, 2);
      assertCleanLocalized(c.era, `character[${c.id}].era`, 3);
      assertCleanLocalized(c.role, `character[${c.id}].role`, 4);
      assertCleanLocalized(c.summary, `character[${c.id}].summary`, 30);
      assertCleanLocalized(c.strengths, `character[${c.id}].strengths`, 15);
      assertCleanLocalized(c.struggles, `character[${c.id}].struggles`, 15);
      assertCleanLocalized(c.lesson, `character[${c.id}].lesson`, 15);

      expect(c.keyChapters.length, `character[${c.id}] keyChapters`).toBeGreaterThanOrEqual(2);
      for (const ref of c.keyChapters) {
        assertValidChapter(ref.code, ref.chapter, `character[${c.id}]`);
        assertCleanLocalized(ref.note, `character[${c.id}] ${ref.code}:${ref.chapter}`, 10);
      }
    }

    expect(otCount).toBeGreaterThanOrEqual(40);
    expect(ntCount).toBeGreaterThanOrEqual(30);
  });

  it("supports testament filtering, era listing, chapter cross-linking, and accent-insensitive search", () => {
    expect(getCharacters()).toHaveLength(100);
    const abraham = getCharacterById("abraham");
    expect(abraham?.name.en).toBe("Abraham");
    expect(abraham?.name.vi).toBe("Áp-ra-ham");

    expect(filterCharactersByTestament("all")).toHaveLength(100);
    const ot = filterCharactersByTestament("ot");
    const nt = filterCharactersByTestament("nt");
    const both = filterCharactersByTestament("both");
    expect(ot.length + nt.length - both.length).toBe(100);

    expect(getCharacterEras("vi").length).toBeGreaterThanOrEqual(7);
    expect(getCharacterEras("en").length).toBe(getCharacterEras("vi").length);

    expect(getCharactersByBook("GEN").some((c) => c.id === "abraham")).toBe(true);
    expect(getCharactersByChapter("GEN", 12).some((c) => c.id === "abraham")).toBe(true);
    expect(characterChapterHref({ code: "GEN", chapter: 12 }, "vi")).toBe("/sang-the-ky/12");
    expect(characterChapterHref({ code: "GEN", chapter: 12 }, "en")).toBe("/en/genesis/12");

    expect(matchesCharacter(abraham!, normalizeSearch("ap-ra-ham"))).toBe(true);
    expect(matchesCharacter(abraham!, normalizeSearch("father of faith"))).toBe(true);
    expect(matchesCharacter(abraham!, normalizeSearch("phao-lo"))).toBe(false);
  });
});

describe("Item #15b — 4 Thematic OT↔NT Threads", () => {
  it("loads all 4 threads with complete item counts and verified bilingual scripture refs", () => {
    const dataset = loadThreads();
    expect(dataset.threads).toHaveLength(4);
    expect(dataset.threads.map((t) => t.id)).toEqual([
      "messianic-prophecies",
      "parables-of-jesus",
      "miracles-of-jesus",
      "major-covenants",
    ]);

    for (const thread of dataset.threads) {
      expect(isThreadId(thread.id)).toBe(true);
      assertCleanLocalized(thread.title, `thread[${thread.id}].title`, 5);
      assertCleanLocalized(thread.subtitle, `thread[${thread.id}].subtitle`, 10);
      assertCleanLocalized(thread.intro, `thread[${thread.id}].intro`, 30);

      const seenItemIds = new Set<string>();
      thread.items.forEach((item, idx) => {
        expect(item.number, `${thread.id} item index ${idx}`).toBe(idx + 1);
        expect(seenItemIds.has(item.id), `${thread.id} duplicate id ${item.id}`).toBe(false);
        seenItemIds.add(item.id);
        assertCleanLocalized(item.title, `${thread.id}[${item.id}].title`, 4);
      });

      const allRefs = getAllThreadScriptureRefs(thread);
      expect(allRefs.length).toBeGreaterThan(0);
      for (const ref of allRefs) {
        assertValidScriptureRef(ref, `${thread.id}`);
      }
    }

    const prophecies = getPropheciesThread();
    expect(prophecies.items).toHaveLength(50);
    for (const item of prophecies.items) {
      assertCleanLocalized(item.category, `prophecy[${item.id}].category`, 3);
      assertCleanLocalized(item.explanation, `prophecy[${item.id}].explanation`, 20);
      expect(item.otRefs.length).toBeGreaterThan(0);
      expect(item.ntRefs.length).toBeGreaterThan(0);
      for (const ref of item.otRefs) {
        const book = bookByCode(ref.code, "vi")!;
        expect(testamentOf(book), `prophecy[${item.id}] otRef must be OT: ${ref.code}`).toBe(
          "cu-uoc",
        );
      }
      for (const ref of item.ntRefs) {
        const book = bookByCode(ref.code, "vi")!;
        expect(testamentOf(book), `prophecy[${item.id}] ntRef must be NT: ${ref.code}`).toBe(
          "tan-uoc",
        );
      }
    }

    const parables = getParablesThread();
    expect(parables.items.length).toBeGreaterThanOrEqual(35);
    for (const item of parables.items) {
      assertCleanLocalized(item.category, `parable[${item.id}].category`, 3);
      assertCleanLocalized(item.theme, `parable[${item.id}].theme`, 15);
      assertCleanLocalized(item.takeaway, `parable[${item.id}].takeaway`, 15);
      expect(item.refs.length).toBeGreaterThan(0);
    }

    const miracles = getMiraclesThread();
    expect(miracles.items.length).toBeGreaterThanOrEqual(35);
    for (const item of miracles.items) {
      assertCleanLocalized(item.category, `miracle[${item.id}].category`, 3);
      assertCleanLocalized(item.location, `miracle[${item.id}].location`, 3);
      assertCleanLocalized(item.significance, `miracle[${item.id}].significance`, 15);
      expect(item.refs.length).toBeGreaterThan(0);
    }

    const covenants = getCovenantsThread();
    expect(covenants.items.length).toBeGreaterThanOrEqual(5);
    for (const item of covenants.items) {
      assertCleanLocalized(item.mediator, `covenant[${item.id}].mediator`, 2);
      assertCleanLocalized(item.sign, `covenant[${item.id}].sign`, 3);
      assertCleanLocalized(item.promise, `covenant[${item.id}].promise`, 20);
      assertCleanLocalized(item.christFulfillment, `covenant[${item.id}].christFulfillment`, 20);
      expect(item.otRefs.length).toBeGreaterThan(0);
      expect(item.ntRefs.length).toBeGreaterThan(0);
    }
  });

  it("supports thread lookup, chapter cross-linking, and bilingual search", () => {
    expect(getThreads()).toHaveLength(4);
    expect(getThreadById("messianic-prophecies")?.kind).toBe("prophecy");
    expect(getThreadById("unknown")).toBeUndefined();

    // Isaiah 53 should link to messianic prophecies; John 2 should link to water-into-wine miracle.
    expect(
      findThreadsForChapter("ISA", 53).some((m) => m.threadId === "messianic-prophecies"),
    ).toBe(true);
    expect(
      findThreadsForChapter("JOH", 2).some((m) => m.threadId === "miracles-of-jesus"),
    ).toBe(true);

    const firstProphecy = getPropheciesThread().items[0];
    expect(matchesThreadItem(firstProphecy, normalizeSearch(firstProphecy.title.en))).toBe(true);
    expect(matchesThreadItem(firstProphecy, normalizeSearch("zzznomatch999"))).toBe(false);

    // Ensure all 66 canonical books exist in both VI and EN tables
    expect(BOOKS_VI).toHaveLength(66);
    expect(BOOKS_EN).toHaveLength(66);
  });
});
