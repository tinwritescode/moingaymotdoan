import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BOOKS_EN, BOOKS_VI } from "@moingaymotdoan/core/content";
import { normalizeSearch } from "@moingaymotdoan/core/moods";
import {
  buildCreedSlides,
  buildHymnSlides,
  buildKtddSlides,
  buildPptx,
  formatKtddCopyText,
  formatSongCopyText,
  hasProgramItem,
  isWorshipTab,
  loadHymnStories,
  loadKtdd,
  loadThanhCa,
  loadTinDieu,
  loadTvchh,
  matchesHymn,
  matchesKtdd,
  moveProgramItem,
  parseProgramStorage,
  pptxFilename,
  programItemId,
  removeProgramItem,
  resolveScriptureChapterHref,
  thanhCaBeatUrl,
  toggleProgramItem,
} from "./index";

const VNI_MOJIBAKE_RE = /[\u00f8\u00d8\u00fb\u00db\u00ef\u00cf\u00e5\u00c5\u00e4\u00c4\u00fc\u00dc\u00eb\u00cb\u00f6\u00d6\u00f1\u00d1\u00e6\u00c6\u00ee\u00ce]/;

const VI_BOOK_CODE = new Map(BOOKS_VI.map((b) => [b.name, b.code]));
const EN_BOOK_CODE = new Map(BOOKS_EN.map((b) => [b.name, b.code]));
EN_BOOK_CODE.set("Psalm", "PSA");
EN_BOOK_CODE.set("Song of Songs", "SOL");

const bibleChaptersCache = new Map<string, string[][]>();

function getBibleChapters(code: string, lang: "vi" | "en"): string[][] {
  const key = `${lang}:${code}`;
  let chapters = bibleChaptersCache.get(key);
  if (!chapters) {
    const dir = lang === "en" ? "bible-en" : "bible";
    const parsed = JSON.parse(
      readFileSync(join(process.cwd(), "data", dir, `${code}.json`), "utf8"),
    ) as { chapters: string[][] };
    chapters = parsed.chapters;
    bibleChaptersCache.set(key, chapters);
  }
  return chapters;
}

function validateCanonicalScriptureRef(ref: string | undefined, lang: "vi" | "en"): string | null {
  if (!ref || !ref.trim()) return "empty scriptureRef";
  const trimmed = ref.trim();
  const m = /^(.+?)\s+(\d+):(.+)$/u.exec(trimmed);
  if (!m) return `invalid format (expected "Book Ch:V"): "${trimmed}"`;
  const [, bookName, chapterStr, versePart] = m;
  const code = (lang === "en" ? EN_BOOK_CODE : VI_BOOK_CODE).get(bookName);
  if (!code) return `non-canonical ${lang} book name "${bookName}" in "${trimmed}"`;

  const chapter = Number(chapterStr);
  const chapters = getBibleChapters(code, lang);
  if (!Number.isInteger(chapter) || chapter < 1 || chapter > chapters.length) {
    return `chapter ${chapter} out of range 1..${chapters.length} for ${code} in "${trimmed}"`;
  }

  const maxVerse = chapters[chapter - 1].length;
  for (const seg of versePart.split(/\s*,\s*/)) {
    const rm = /^(\d+)(?:[-–](\d+))?$/.exec(seg);
    if (!rm) return `invalid verse range "${seg}" in "${trimmed}"`;
    const v1 = Number(rm[1]);
    const v2 = rm[2] ? Number(rm[2]) : v1;
    if (v1 < 1 || v1 > maxVerse || v2 < 1 || v2 > maxVerse || v2 < v1) {
      return `verse "${seg}" out of range 1..${maxVerse} for ${code} ${chapter} in "${trimmed}"`;
    }
  }

  if (lang === "vi") {
    if (!resolveScriptureChapterHref(trimmed, "vi")) return `resolveScriptureChapterHref(vi) returned null for "${trimmed}"`;
    if (!resolveScriptureChapterHref(trimmed, "en")) return `resolveScriptureChapterHref(en) returned null for "${trimmed}"`;
  }
  return null;
}

describe("worship datasets integrity", () => {
  it("loads complete 903 Thánh Ca with categories and lyrics", () => {
    const tc = loadThanhCa();
    expect(tc.categories).toHaveLength(13);
    expect(tc.songs).toHaveLength(903);
    expect(tc.songs.every((s) => s.stanzas.length > 0)).toBe(true);
    expect(tc.songs[0].title).toBe("Cúi Xin Vua Thánh Ngự Lai");
  });

  it("loads complete 387 TVCHH with decoded Unicode lyrics and no VNI mojibake", () => {
    const tv = loadTvchh();
    expect(tv.songs).toHaveLength(387);
    expect(tv.songs.every((s) => s.stanzas.length > 0)).toBe(true);
    const bad = tv.songs.filter((s) => s.stanzas.some((st) => VNI_MOJIBAKE_RE.test(st.text)));
    expect(bad).toEqual([]);
  });

  it("loads complete 100 Kinh Thánh Đối Đáp with turns", () => {
    const kt = loadKtdd();
    expect(kt.readings).toHaveLength(100);
    expect(kt.readings.every((r) => r.turns.length > 0)).toBe(true);
    expect(kt.categories.length).toBeGreaterThan(0);
  });

  it("loads Bài Tín Điều Các Sứ Đồ with 12 clauses and liturgy prayers", () => {
    const td = loadTinDieu();
    expect(td.creed.clauses).toHaveLength(12);
    expect(td.creed.verbatimText).toContain("Tôi tin Đức Chúa Trời");
    expect(td.liturgy.lordsPrayer.verbatimText).toContain("Lạy Cha chúng con");
    expect(td.liturgy.benediction.verbatimText.length).toBeGreaterThan(20);
  });

  it("assigns valid canonical Scripture refs to all 903 Thánh Ca songs", () => {
    const tc = loadThanhCa();
    const errors: string[] = [];
    const existingPreserved: Record<number, string> = {
      1: "Khải-huyền 4:8",
      3: "Thi-thiên 145:3",
      41: "Thi-thiên 46:1",
      43: "Ca-thương 3:22-23",
      414: "Ê-xê-chi-ên 34:26",
    };
    for (const song of tc.songs) {
      const err = validateCanonicalScriptureRef(song.scriptureRef, "vi");
      if (err) errors.push(`TC ${song.number}: ${err}`);
      if (existingPreserved[song.number]) {
        expect(song.scriptureRef).toBe(existingPreserved[song.number]);
      }
    }
    expect(errors).toEqual([]);
    const uniqueRefs = new Set(tc.songs.map((s) => s.scriptureRef));
    expect(uniqueRefs.size).toBeGreaterThan(300);
  });

  it("assigns non-empty categories and valid canonical Scripture refs to all 387 TVCHH songs", () => {
    const tv = loadTvchh();
    const errors: string[] = [];
    const categories = new Set<string>();
    for (const song of tv.songs) {
      if (!song.category?.trim()) errors.push(`TVCHH ${song.number}: missing category`);
      else categories.add(song.category.trim());
      const err = validateCanonicalScriptureRef(song.scriptureRef, "vi");
      if (err) errors.push(`TVCHH ${song.number}: ${err}`);
    }
    expect(errors).toEqual([]);
    expect(categories.size).toBeGreaterThanOrEqual(10);
  });

  it("loads 100 bilingual Hymn Stories linked to real Thánh Ca songs with valid Scripture refs", () => {
    const tc = loadThanhCa();
    const tcNumbers = new Set(tc.songs.map((s) => s.number));
    const dataset = loadHymnStories();
    expect(dataset.stories).toHaveLength(100);

    const seen = new Set<number>();
    const errors: string[] = [];
    for (const st of dataset.stories) {
      if (seen.has(st.tcNumber)) errors.push(`duplicate tcNumber ${st.tcNumber}`);
      seen.add(st.tcNumber);
      if (!tcNumbers.has(st.tcNumber)) errors.push(`unknown tcNumber ${st.tcNumber}`);
      if (!st.originalTitle.trim()) errors.push(`TC ${st.tcNumber}: empty originalTitle`);
      if (!st.author.trim()) errors.push(`TC ${st.tcNumber}: empty author`);
      if (!st.year.trim()) errors.push(`TC ${st.tcNumber}: empty year`);
      if (!st.summary.vi.trim() || !st.summary.en.trim()) errors.push(`TC ${st.tcNumber}: empty summary`);
      const viWords = st.story.vi.trim().split(/\s+/).filter(Boolean).length;
      const enWords = st.story.en.trim().split(/\s+/).filter(Boolean).length;
      if (viWords < 150 || viWords > 250) errors.push(`TC ${st.tcNumber}: VI story word count ${viWords} outside 150-250`);
      if (enWords < 150 || enWords > 250) errors.push(`TC ${st.tcNumber}: EN story word count ${enWords} outside 150-250`);
      const refErr = validateCanonicalScriptureRef(st.scriptureRef, "vi");
      if (refErr) errors.push(`TC ${st.tcNumber}: ${refErr}`);
    }
    expect(errors).toEqual([]);
  });

  it("includes English Apostles' Creed (12 clauses) and 5 bilingual historic confessions with verified Scripture refs", () => {
    const td = loadTinDieu();
    expect(td.creedEn).toBeDefined();
    expect(td.creedEn?.clauses).toHaveLength(12);
    expect(td.creedEn?.verbatimText).toContain("I believe in God, the Father Almighty");

    const refErrors: string[] = [];
    for (const clause of td.creedEn?.clauses ?? []) {
      expect(clause.clause.trim().length).toBeGreaterThan(0);
      expect(clause.doctrineTitle.trim().length).toBeGreaterThan(0);
      expect(clause.explanation.trim().length).toBeGreaterThan(20);
      expect(clause.scriptureRefs.length).toBeGreaterThan(0);
      for (const ref of clause.scriptureRefs) {
        const err = validateCanonicalScriptureRef(ref, "en");
        if (err) refErrors.push(`creedEn ${clause.id}: ${err}`);
      }
    }

    const confessions = td.additionalConfessions ?? [];
    expect(confessions.map((c) => c.id)).toEqual([
      "nicene-creed",
      "lords-prayer-study",
      "ten-commandments",
      "beatitudes",
      "core-catechism",
    ]);

    for (const conf of confessions) {
      expect(conf.title.vi.trim().length).toBeGreaterThan(0);
      expect(conf.title.en.trim().length).toBeGreaterThan(0);
      expect(conf.verbatimText.vi.trim().length).toBeGreaterThan(20);
      expect(conf.verbatimText.en.trim().length).toBeGreaterThan(20);
      expect(conf.sections.length).toBeGreaterThanOrEqual(8);
      for (const sec of conf.sections) {
        expect(sec.heading.vi.trim().length).toBeGreaterThan(0);
        expect(sec.heading.en.trim().length).toBeGreaterThan(0);
        expect(sec.text.vi.trim().length).toBeGreaterThan(0);
        expect(sec.text.en.trim().length).toBeGreaterThan(0);
        expect(sec.explanation.vi.trim().length).toBeGreaterThan(20);
        expect(sec.explanation.en.trim().length).toBeGreaterThan(20);
        expect(sec.scriptureRefs.length).toBeGreaterThan(0);
        expect(sec.scriptureRefsEn.length).toBeGreaterThan(0);
        for (const ref of sec.scriptureRefs) {
          const err = validateCanonicalScriptureRef(ref, "vi");
          if (err) refErrors.push(`${conf.id}/${sec.id} vi: ${err}`);
        }
        for (const ref of sec.scriptureRefsEn) {
          const err = validateCanonicalScriptureRef(ref, "en");
          if (err) refErrors.push(`${conf.id}/${sec.id} en: ${err}`);
        }
      }
    }

    const catechism = confessions.find((c) => c.id === "core-catechism");
    expect(catechism?.sections).toHaveLength(20);
    expect(refErrors).toEqual([]);
  });
});

describe("worship search, citation links, copy formatting, and slides", () => {
  it("validates tab identifiers", () => {
    expect(isWorshipTab("thanh-ca")).toBe(true);
    expect(isWorshipTab("tvchh")).toBe(true);
    expect(isWorshipTab("doi-dap")).toBe(true);
    expect(isWorshipTab("tin-dieu")).toBe(true);
    expect(isWorshipTab("other")).toBe(false);
    expect(isWorshipTab(null)).toBe(false);
  });

  it("matches hymns by number, accent-insensitive title, or opening line", () => {
    const tc = loadThanhCa();
    const first = tc.songs[0];
    expect(matchesHymn(first, normalizeSearch("#1"))).toBe(true);
    expect(matchesHymn(first, normalizeSearch("001"))).toBe(true);
    expect(matchesHymn(first, normalizeSearch("cui xin vua"))).toBe(true);
    expect(matchesHymn(first, normalizeSearch("cung chuc danh ngai"))).toBe(false);
    expect(matchesHymn(first, normalizeSearch("ngu lai"))).toBe(true);
  });

  it("matches KTĐĐ by number, title, or scripture ref", () => {
    const kt = loadKtdd();
    const first = kt.readings[0];
    expect(matchesKtdd(first, normalizeSearch("1"))).toBe(true);
    expect(matchesKtdd(first, normalizeSearch("tao hoa"))).toBe(true);
    expect(matchesKtdd(first, normalizeSearch("e-sai 40"))).toBe(true);
  });

  it("resolves Vietnamese scripture citations (including Roman numerals) to chapter URLs", () => {
    expect(resolveScriptureChapterHref("Khải-huyền 4:8", "vi")).toBe("/khai-huyen/4");
    expect(resolveScriptureChapterHref("Khải-huyền 4:8", "en")).toBe("/en/revelation/4");
    expect(resolveScriptureChapterHref("I Cô-rinh-tô 8:6", "vi")).toBe("/1-co-rinh-to/8");
    expect(resolveScriptureChapterHref("Sáng-thế Ký 1:1-6", "vi")).toBe("/sang-the-ky/1");
    expect(resolveScriptureChapterHref("Unknown 1:1", "vi")).toBeNull();
  });

  it("formats copy text and builds presentation slide decks", () => {
    const tc = loadThanhCa().songs[0];
    expect(formatSongCopyText(tc)).toContain("TC 001 — Cúi Xin Vua Thánh Ngự Lai");
    expect(buildHymnSlides(tc).length).toBe(tc.stanzas.length + 1);

    const kt = loadKtdd().readings[0];
    const ktCopy = formatKtddCopyText(kt, { leader: "Hướng dẫn", congregation: "Hội chúng" });
    expect(ktCopy).toContain("Hướng dẫn:");
    expect(ktCopy).toContain("Hội chúng:");
    expect(buildKtddSlides(kt, { leader: "Hướng dẫn", congregation: "Hội chúng" }).length).toBe(kt.turns.length + 1);

    const td = loadTinDieu();
    expect(buildCreedSlides(td).length).toBe(15);
    expect(thanhCaBeatUrl(1)).toBe("https://audio.httlvn.org/TC/thanh-ca/beat/1.mp3");
  });

  it("generates a valid stored ZIP PPTX archive with escaped Vietnamese XML slides", () => {
    const tc = loadThanhCa().songs[0];
    const slides = [
      ...buildHymnSlides(tc),
      { badge: "Test & <Check>", body: 'Lời "trích" & kiểm tra <tag>', emphasis: true, footer: "Ghi chú" },
    ];
    const bytes = buildPptx(slides);
    // ZIP local file header magic PK\x03\x04 and End of Central Directory PK\x05\x06
    expect(bytes[0]).toBe(0x50);
    expect(bytes[1]).toBe(0x4b);
    expect(bytes[2]).toBe(0x03);
    expect(bytes[3]).toBe(0x04);
    const text = new TextDecoder().decode(bytes);
    expect(text).toContain("[Content_Types].xml");
    expect(text).toContain("ppt/presentation.xml");
    expect(text).toContain(`ppt/slides/slide${slides.length}.xml`);
    expect(text).toContain("Cúi Xin Vua Thánh Ngự Lai");
    expect(text).toContain("Test &amp; &lt;Check&gt;");
    expect(text).toContain("Lời &quot;trích&quot; &amp; kiểm tra &lt;tag&gt;");
    expect(pptxFilename("thanh-ca-1", tc.title)).toBe("thanh-ca-1-cui-xin-vua-thanh-ngu-lai.pptx");
  });

  it("manages worship program add/remove/reorder and validates storage JSON", () => {
    const a = { kind: "thanh-ca" as const, number: 1, code: "TC 001", title: "Cúi Xin Vua Thánh Ngự Lai" };
    const b = { kind: "tin-dieu" as const, code: "Tín điều CSĐ", title: "Bài Tín Điều Các Sứ Đồ" };
    let list = toggleProgramItem([], a);
    list = toggleProgramItem(list, b);
    expect(list).toHaveLength(2);
    expect(hasProgramItem(list, programItemId(a))).toBe(true);

    list = moveProgramItem(list, 1, -1);
    expect(list.map(programItemId)).toEqual(["tin-dieu", "thanh-ca:1"]);

    list = removeProgramItem(list, "tin-dieu");
    expect(list.map(programItemId)).toEqual(["thanh-ca:1"]);

    // Boundary validation on corrupted / duplicate storage input
    const parsed = parseProgramStorage(
      JSON.stringify([a, a, { kind: "thanh-ca", number: -5, code: "bad", title: "bad" }, { kind: "other" }, b]),
    );
    expect(parsed.map(programItemId)).toEqual(["thanh-ca:1", "tin-dieu"]);
    expect(parseProgramStorage("{invalid-json")).toEqual([]);
  });
});
