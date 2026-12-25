import type { TocBook } from "@moingaymotdoan/core/content";
import { messagesFor } from "@moingaymotdoan/core/i18n";
import { findNextChapter, resolveChapterDisplay } from "@moingaymotdoan/core/reader";
import { describe, expect, it } from "vitest";
import {
  chunkRows,
  computeBookPercent,
  computeContinueActions,
  computeFlameMode,
  normalizeSearchText,
  parseChapterHref,
  searchToc,
  timeLeftUntilMidnight,
  withHexAlpha,
} from "./home-helpers";

const SAMPLE_TOC: TocBook[] = [
  {
    book: { code: "GEN", name: "Sáng-thế Ký", slug: "sang-the-ky", order: 1 },
    chapters: [
      { number: 1, title: "Đức Chúa Trời dựng nên trời đất" },
      { number: 2, title: "Vườn Ê-đen" },
    ],
  },
  {
    book: { code: "PSA", name: "Thi-thiên", slug: "thi-thien", order: 19 },
    chapters: [
      { number: 23, title: "Đức Giê-hô-va là Đấng chăn giữ tôi" },
      { number: 117, title: "Hỡi các nước, hãy ngợi khen Đức Giê-hô-va" },
    ],
  },
  {
    book: { code: "JOH", name: "Giăng", slug: "giang", order: 43 },
    chapters: [
      { number: 1, title: "Ngôi Lời trở nên xác thịt" },
      { number: 3, title: "Gặp gỡ Ni-cô-đem" },
    ],
  },
];

describe("home-helpers", () => {
  it("computes translucent rgba strings from palette hexes safely", () => {
    expect(withHexAlpha("#4d7059", 0.35)).toBe("rgba(77, 112, 89, 0.35)");
    expect(withHexAlpha("#ffffff", 1.5)).toBe("rgba(255, 255, 255, 1)");
    expect(withHexAlpha("#000000", -0.2)).toBe("rgba(0, 0, 0, 0)");
    expect(withHexAlpha("transparent", 0.5)).toBe("transparent");
  });

  it("parses VI and EN chapter hrefs into Expo Router params", () => {
    expect(parseChapterHref("/sang-the-ky/1")).toEqual({ book: "sang-the-ky", chapter: 1 });
    expect(parseChapterHref("/en/genesis/2")).toEqual({ book: "genesis", chapter: 2 });
    expect(parseChapterHref("/en/1-corinthians/13?from=home")).toEqual({
      book: "1-corinthians",
      chapter: 13,
    });
    expect(parseChapterHref("/")).toBeNull();
    expect(parseChapterHref("/sang-the-ky/0")).toBeNull();
  });

  it("maps all 4 streak states to the exact flame display mode", () => {
    expect(
      computeFlameMode(
        { kind: "rescue", days: 5, record: 5, needed: 2, missed: "2026-12-24", restAvailable: true },
        false,
      ),
    ).toBe("out");
    expect(computeFlameMode({ kind: "today", days: 5, record: 5 }, true)).toBe("dim");
    expect(computeFlameMode({ kind: "today", days: 5, record: 5 }, false)).toBe("lit");
    expect(computeFlameMode({ kind: "today", days: 0, record: 3 }, false)).toBe("out");
    expect(computeFlameMode({ kind: "done", days: 6, record: 6 }, false)).toBe("lit");
  });

  it("computes time left until midnight and book progress percentage", () => {
    expect(timeLeftUntilMidnight(new Date(2026, 11, 25, 21, 15))).toEqual({
      hours: 2,
      minutes: 45,
    });
    expect(timeLeftUntilMidnight(new Date(2026, 11, 25, 0, 0))).toEqual({
      hours: 24,
      minutes: 0,
    });

    expect(computeBookPercent(0, 0)).toBe(0);
    expect(computeBookPercent(1, 50)).toBe(2);
    expect(computeBookPercent(60, 50)).toBe(100);
  });

  it("builds primary and secondary Continue Reading actions matching web", () => {
    const t = messagesFor("vi");
    const display = resolveChapterDisplay(SAMPLE_TOC, "sang-the-ky", 1, "Sáng-thế Ký 1", "Tựa", "vi");
    const next = findNextChapter(SAMPLE_TOC, "sang-the-ky", 1, "vi");

    const unfinished = computeContinueActions({
      latestBookSlug: "sang-the-ky",
      latestChapter: 1,
      completed: false,
      display,
      next,
      t,
    });
    expect(unfinished?.primary).toEqual({
      target: { book: "sang-the-ky", chapter: 1 },
      label: t.continueReading.continueBtn,
    });
    expect(unfinished?.secondary).toEqual({
      target: { book: "sang-the-ky", chapter: 2 },
      label: t.continueReading.nextChapter("Sáng-thế Ký 2"),
    });

    const finished = computeContinueActions({
      latestBookSlug: "sang-the-ky",
      latestChapter: 1,
      completed: true,
      display,
      next,
      t,
    });
    expect(finished?.primary).toEqual({
      target: { book: "sang-the-ky", chapter: 2 },
      label: t.streak.readNext("Sáng-thế Ký 2"),
    });
    expect(finished?.secondary).toEqual({
      target: { book: "sang-the-ky", chapter: 1 },
      label: t.continueReading.readAgain,
    });
  });

  it("searches books, direct Book+Chapter jumps, and chapter titles accent-insensitively", () => {
    expect(normalizeSearchText("Đức Giê-hô-va")).toBe("duc gie ho va");

    const jumpRes = searchToc(SAMPLE_TOC, "thi thien 23");
    expect(jumpRes.jumps).toEqual([
      {
        bookSlug: "thi-thien",
        bookName: "Thi-thiên",
        chapter: 23,
        title: "Đức Giê-hô-va là Đấng chăn giữ tôi",
      },
    ]);

    const bookRes = searchToc(SAMPLE_TOC, "giang");
    expect(bookRes.books.map((b) => b.bookSlug)).toEqual(["giang"]);

    const titleRes = searchToc(SAMPLE_TOC, "chan giu");
    expect(titleRes.chapters).toEqual([
      {
        bookSlug: "thi-thien",
        bookName: "Thi-thiên",
        chapter: 23,
        title: "Đức Giê-hô-va là Đấng chăn giữ tôi",
      },
    ]);

    expect(searchToc(SAMPLE_TOC, "   ")).toEqual({ jumps: [], books: [], chapters: [] });
  });

  it("chunks arrays cleanly into fixed-size rows", () => {
    expect(chunkRows([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunkRows([], 7)).toEqual([]);
  });
});
