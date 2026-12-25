import { describe, expect, it } from "vitest";
import { BOOKS_EN, BOOKS_VI } from "../content/books";
import type { Section } from "../content/note";
import type { TocBook } from "../content/types";
import {
  AUTO_COMPLETE_MS,
  estimateMinutes,
  findNextChapter,
  firstSentence,
  resolveChapterDisplay,
  SHORT_READINGS,
  timeGreeting,
  VISIT_SETTLE_MS,
} from "./helpers";

const GEN_VI = BOOKS_VI[0];
const EXO_VI = BOOKS_VI[1];
const GEN_EN = BOOKS_EN[0];
const EXO_EN = BOOKS_EN[1];

const TOC_VI: TocBook[] = [
  {
    book: GEN_VI,
    chapters: [
      { number: 1, title: "Chúa dựng nên trời đất" },
      { number: 2, title: "Vườn Ê-đen" },
    ],
  },
  {
    book: EXO_VI,
    chapters: [{ number: 1, title: "Dân Y-sơ-ra-ên tại Ai-cập" }],
  },
];

const TOC_EN: TocBook[] = [
  {
    book: GEN_EN,
    chapters: [
      { number: 1, title: "God Creates the Heavens and the Earth" },
      { number: 2, title: "The Garden of Eden" },
    ],
  },
  {
    book: EXO_EN,
    chapters: [{ number: 1, title: "Israel in Egypt" }],
  },
];

describe("reader helpers", () => {
  it("exports stable timing and short-reading constants", () => {
    expect(VISIT_SETTLE_MS).toBe(500);
    expect(AUTO_COMPLETE_MS).toBe(30_000);
    expect(SHORT_READINGS).toEqual([
      { chapter: 117, verses: 2, minutes: 1 },
      { chapter: 23, verses: 6, minutes: 2 },
    ]);
  });

  it("finds the next chapter within a book and across book boundaries in VI and EN", () => {
    expect(findNextChapter(TOC_VI, "sang-the-ky", 1, "vi")).toEqual({
      href: "/sang-the-ky/2",
      label: "Sáng-thế Ký 2",
      title: "Vườn Ê-đen",
    });
    // Crosses from Genesis 2 into Exodus 1, even when given an English slug against a VI TOC.
    expect(findNextChapter(TOC_VI, "genesis", 2, "vi")).toEqual({
      href: "/xuat-e-dip-to-ky/1",
      label: "Xuất Ê-díp-tô Ký 1",
      title: "Dân Y-sơ-ra-ên tại Ai-cập",
    });
    expect(findNextChapter(TOC_EN, "sang-the-ky", 2, "en")).toEqual({
      href: "/en/exodus/1",
      label: "Exodus 1",
      title: "Israel in Egypt",
    });
    expect(findNextChapter(TOC_VI, "xuat-e-dip-to-ky", 1, "vi")).toBeNull();
    expect(findNextChapter(TOC_VI, null, 1, "vi")).toBeNull();
  });

  it("resolves localized chapter display metadata from canonical slugs", () => {
    expect(resolveChapterDisplay(TOC_EN, "sang-the-ky", 1, "Sáng-thế Ký 1", "Fallback", "en")).toEqual({
      href: "/en/genesis/1",
      subtitle: "Genesis 1",
      title: "God Creates the Heavens and the Earth",
      totalChapters: 2,
    });
    expect(resolveChapterDisplay(TOC_VI, "unknown-book", 3, "Custom 3", "Fallback title", "vi")).toEqual({
      href: "/unknown-book/3",
      subtitle: "Custom 3",
      title: "Fallback title",
      totalChapters: 0,
    });
  });

  it("estimates reading minutes cleanly", () => {
    expect(estimateMinutes(undefined)).toBe(2);
    const shortSection: Section = {
      key: "story",
      heading: "Câu chuyện",
      paragraphs: [[{ kind: "text", text: "Một câu ngắn." }]],
    };
    expect(estimateMinutes(shortSection)).toBe(1);

    const longText = Array.from({ length: 540 }, () => "từ").join(" ");
    const longSection: Section = {
      key: "story",
      heading: "Câu chuyện",
      paragraphs: [[{ kind: "text", text: longText }]],
    };
    expect(estimateMinutes(longSection)).toBe(3);
  });

  it("extracts the first sentence without inline parenthetical citations", () => {
    expect(firstSentence("Ban đầu Chúa dựng nên trời đất (1:1). Rồi Ngài tạo ánh sáng (1:3).")).toBe(
      "Ban đầu Chúa dựng nên trời đất.",
    );
    expect(firstSentence("Không có dấu chấm kết thúc")).toBe("Không có dấu chấm kết thúc");
  });

  it("produces localized morning, afternoon, and evening greetings", () => {
    const morning = timeGreeting(new Date(2026, 10, 25, 8, 0), "vi");
    const afternoon = timeGreeting(new Date(2026, 10, 25, 14, 0), "en");
    const evening = timeGreeting(new Date(2026, 10, 25, 20, 0), "en");

    expect(morning.dateLine.length).toBeGreaterThan(0);
    expect(morning.headline).toBeTruthy();
    expect(afternoon.headline).not.toBe(evening.headline);
  });
});
