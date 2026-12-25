import { bookByCode, type ChapterView, type Inline, type Ref, type TocBook } from "@moingaymotdoan/core/content";
import { messagesFor } from "@moingaymotdoan/core/i18n";
import { describe, expect, it } from "vitest";
import {
  AUTO_COMPLETE_SCROLL_THRESHOLD,
  buildPickerBooks,
  computeScrollMetrics,
  createAutoCompleteState,
  extractVerseRange,
  extractVersesInRange,
  filterPickerBooks,
  formatVersesForCopy,
  isFirstCompletionToday,
  normalizeChapterRoute,
  onChapterChanged,
  onDwellElapsed,
  onManualToggle,
  onScrollPosition,
  resolveCitationTarget,
  resolveCitationVerses,
  safeVerseLabel,
  splitDropCap,
  toggleCitation,
} from "./reader-helpers";

const PSALMS_VI = bookByCode("PSA", "vi")!;
const PSALMS_EN = bookByCode("PSA", "en")!;
const JOHN_VI = bookByCode("JOH", "vi")!;

const SAMPLE_VIEW: ChapterView = {
  book: PSALMS_VI,
  number: 23,
  title: "Đức Giê-hô-va là Đấng chăn giữ tôi",
  verses: [
    { number: 1, text: "Đức Giê-hô-va là Đấng chăn giữ tôi: tôi sẽ chẳng thiếu thốn gì." },
    { number: 2, text: "Ngài khiến tôi an nghỉ nơi đồng cỏ xanh tươi." },
    { number: 3, text: "Ngài bổ lại linh hồn tôi." },
    { number: 4, text: "Dầu khi tôi đi trong trũng bóng chết, tôi sẽ chẳng sợ tai họa nào." },
  ],
  sections: [],
  opinions: [],
  prev: null,
  next: null,
};

describe("normalizeChapterRoute", () => {
  it("normalizes Vietnamese and English slugs into the active locale", () => {
    const viFromEn = normalizeChapterRoute({ book: "psalms", chapter: "23", locale: "vi" });
    expect(viFromEn).toEqual({
      slug: "thi-thien",
      number: 23,
      canonicalSlug: "thi-thien",
      book: PSALMS_VI,
    });

    const enFromVi = normalizeChapterRoute({ book: "thi-thien", chapter: "23", locale: "en" });
    expect(enFromVi).toEqual({
      slug: "psalms",
      number: 23,
      canonicalSlug: "thi-thien",
      book: PSALMS_EN,
    });
  });

  it("accepts canonical 3-letter book codes and array params", () => {
    const fromCode = normalizeChapterRoute({ book: ["PSA"], chapter: ["117"], locale: "vi" });
    expect(fromCode?.slug).toBe("thi-thien");
    expect(fromCode?.number).toBe(117);
  });

  it("rejects invalid chapter numbers and empty slugs", () => {
    expect(normalizeChapterRoute({ book: "thi-thien", chapter: "0", locale: "vi" })).toBeNull();
    expect(normalizeChapterRoute({ book: "thi-thien", chapter: "-3", locale: "vi" })).toBeNull();
    expect(normalizeChapterRoute({ book: "thi-thien", chapter: "abc", locale: "vi" })).toBeNull();
    expect(normalizeChapterRoute({ book: "thi-thien", chapter: "1.5", locale: "vi" })).toBeNull();
    expect(normalizeChapterRoute({ book: "", chapter: "1", locale: "vi" })).toBeNull();
  });

  it("passes unknown book slugs through with undefined book so loader renders NotFound", () => {
    const unknown = normalizeChapterRoute({ book: "sach-la", chapter: "2", locale: "vi" });
    expect(unknown).toEqual({
      slug: "sach-la",
      number: 2,
      canonicalSlug: "sach-la",
      book: undefined,
    });
  });
});

describe("verse range extraction & citation resolution", () => {
  it("extracts single-verse and multi-verse ranges from ref.verses", () => {
    expect(
      extractVerseRange({
        label: "23:1",
        verses: [{ number: 1, text: "v1" }],
      }),
    ).toEqual({ from: 1, to: 1 });

    expect(
      extractVerseRange({
        label: "23:2–4",
        verses: [
          { number: 4, text: "v4" },
          { number: 2, text: "v2" },
          { number: 3, text: "v3" },
        ],
      }),
    ).toEqual({ from: 2, to: 4 });
  });

  it("falls back to parsing ref.label when verses array is empty", () => {
    expect(extractVerseRange({ label: "Giăng 10:11–14", verses: [] })).toEqual({ from: 11, to: 14 });
    expect(extractVerseRange({ label: "10:11-15", verses: [] })).toEqual({ from: 11, to: 15 });
    expect(extractVerseRange({ label: "23:1", verses: [] })).toEqual({ from: 1, to: 1 });
    expect(extractVerseRange({ label: "invalid", verses: [] })).toBeNull();
  });

  it("extracts exact inclusive verse slice", () => {
    const slice = extractVersesInRange(SAMPLE_VIEW.verses, { from: 2, to: 3 });
    expect(slice.map((v) => v.number)).toEqual([2, 3]);
  });

  it("resolves same-chapter refs directly from current chapter verses", () => {
    const sameRef: Ref = {
      label: "23:1–2",
      book: PSALMS_VI,
      chapter: 23,
      verses: [],
    };
    const target = resolveCitationTarget({ ref: sameRef, currentView: SAMPLE_VIEW, locale: "vi" });
    expect(target).not.toBeNull();
    expect(target?.isSameChapter).toBe(true);
    expect(target?.key).toBe("PSA:23:1-2");

    const verses = resolveCitationVerses({
      target: target!,
      currentChapterVerses: SAMPLE_VIEW.verses,
    });
    expect(verses.map((v) => v.number)).toEqual([1, 2]);
  });

  it("resolves cross-book refs with fetched chapter verses and falls back to embedded verses", () => {
    const crossRef: Ref = {
      label: "Giăng 10:11",
      book: JOHN_VI,
      chapter: 10,
      verses: [{ number: 11, text: "Embedded fallback verse." }],
    };
    const target = resolveCitationTarget({ ref: crossRef, currentView: SAMPLE_VIEW, locale: "en" });
    expect(target?.isSameChapter).toBe(false);
    expect(target?.bookSlug).toBe("john");
    expect(target?.bookName).toBe("John");

    // Before fetch completes -> uses embedded fallback
    const beforeFetch = resolveCitationVerses({
      target: target!,
      currentChapterVerses: SAMPLE_VIEW.verses,
      fetchedChapter: null,
    });
    expect(beforeFetch).toEqual([{ number: 11, text: "Embedded fallback verse." }]);

    // After fetch completes -> prefers fetched chapter verses
    const afterFetch = resolveCitationVerses({
      target: target!,
      currentChapterVerses: SAMPLE_VIEW.verses,
      fetchedChapter: {
        verses: [
          { number: 10, text: "v10" },
          { number: 11, text: "I am the good shepherd." },
        ],
      },
    });
    expect(afterFetch).toEqual([{ number: 11, text: "I am the good shepherd." }]);
  });

  it("toggles active citation cleanly when tapping same vs different ref", () => {
    const refA = resolveCitationTarget({
      ref: { label: "23:1", book: PSALMS_VI, chapter: 23, verses: [SAMPLE_VIEW.verses[0]] },
      currentView: SAMPLE_VIEW,
      locale: "vi",
    })!;
    const refB = resolveCitationTarget({
      ref: { label: "23:4", book: PSALMS_VI, chapter: 23, verses: [SAMPLE_VIEW.verses[3]] },
      currentView: SAMPLE_VIEW,
      locale: "vi",
    })!;

    expect(toggleCitation(null, refA)?.key).toBe(refA.key);
    expect(toggleCitation(refA, refA)).toBeNull();
    expect(toggleCitation(refA, refB)?.key).toBe(refB.key);
  });

  it("formats safe verse labels and copyable passages matching Web", () => {
    expect(safeVerseLabel(23, SAMPLE_VIEW.verses.slice(0, 2))).toBe("23:1–2");
    expect(safeVerseLabel(23, [], { from: 1, to: 3 })).toBe("23:1–3");
    expect(safeVerseLabel(23, [])).toBe("23");

    const msg = messagesFor("vi");
    const copied = formatVersesForCopy({
      label: "Thi-thiên 23:1–2",
      verses: SAMPLE_VIEW.verses.slice(0, 2),
      formatPassage: msg.copyVerse.formatPassage,
    });
    expect(copied).toBe(
      "“Đức Giê-hô-va là Đấng chăn giữ tôi: tôi sẽ chẳng thiếu thốn gì. Ngài khiến tôi an nghỉ nơi đồng cỏ xanh tươi.” — Thi-thiên 23:1–2 (Kinh Thánh Bản Truyền Thống)",
    );
  });
});

describe("scroll metrics & auto-complete state machine", () => {
  it("computes scroll percentages and bottom threshold accurately", () => {
    expect(computeScrollMetrics({ offsetY: 0, contentHeight: 2000, viewportHeight: 1000 })).toEqual({
      percent: 0,
      reachedEnd: false,
    });
    expect(
      computeScrollMetrics({ offsetY: 910, contentHeight: 2000, viewportHeight: 1000 }),
    ).toEqual({
      percent: 91,
      reachedEnd: false,
    });
    expect(
      computeScrollMetrics({
        offsetY: AUTO_COMPLETE_SCROLL_THRESHOLD * 10,
        contentHeight: 2000,
        viewportHeight: 1000,
      }),
    ).toEqual({
      percent: 92,
      reachedEnd: true,
    });
  });

  it("marks short content (shorter than viewport) as 100% reachedEnd immediately", () => {
    expect(computeScrollMetrics({ offsetY: 0, contentHeight: 500, viewportHeight: 800 })).toEqual({
      percent: 100,
      reachedEnd: true,
    });
    expect(computeScrollMetrics({ offsetY: 0, contentHeight: 804, viewportHeight: 800 })).toEqual({
      percent: 100,
      reachedEnd: true,
    });
  });

  it("auto-completes once only when BOTH reachedEnd AND 30s dwell are satisfied (either order)", () => {
    const ctx = { hydrated: true, alreadyCompleted: false };

    // Order A: scroll to bottom first, then 30s timer fires
    let s = createAutoCompleteState("thi-thien:23");
    let t = onScrollPosition(s, { percent: 95, reachedEnd: true }, ctx);
    expect(t.shouldAutoComplete).toBe(false);
    expect(t.state.reachedEnd).toBe(true);
    expect(t.state.settled).toBe(false);

    t = onDwellElapsed(t.state, ctx);
    expect(t.shouldAutoComplete).toBe(true);
    expect(t.state.settled).toBe(true);

    // Subsequent scroll events never re-trigger
    t = onScrollPosition(t.state, { percent: 100, reachedEnd: true }, ctx);
    expect(t.shouldAutoComplete).toBe(false);

    // Order B: 30s timer fires first, then user reaches bottom
    s = createAutoCompleteState("thi-thien:23");
    t = onDwellElapsed(s, ctx);
    expect(t.shouldAutoComplete).toBe(false);
    expect(t.state.stayedLongEnough).toBe(true);

    t = onScrollPosition(t.state, { percent: 92, reachedEnd: true }, ctx);
    expect(t.shouldAutoComplete).toBe(true);
    expect(t.state.settled).toBe(true);
  });

  it("waits for hydration and skips firing when chapter is already completed", () => {
    let s = createAutoCompleteState("thi-thien:23");
    let t = onScrollPosition(s, { percent: 100, reachedEnd: true }, { hydrated: false, alreadyCompleted: false });
    t = onDwellElapsed(t.state, { hydrated: false, alreadyCompleted: false });
    expect(t.shouldAutoComplete).toBe(false);
    expect(t.state.settled).toBe(false);

    // Once hydrated and already completed, settles without firing again
    t = onScrollPosition(t.state, { percent: 100, reachedEnd: true }, { hydrated: true, alreadyCompleted: true });
    expect(t.shouldAutoComplete).toBe(false);
    expect(t.state.settled).toBe(true);
  });

  it("settles the visit on manual toggle so an undo is never overridden", () => {
    const ctx = { hydrated: true, alreadyCompleted: false };
    let s = createAutoCompleteState("thi-thien:23");
    s = onManualToggle(s);
    expect(s.settled).toBe(true);

    const afterScroll = onScrollPosition(s, { percent: 100, reachedEnd: true }, ctx);
    expect(afterScroll.shouldAutoComplete).toBe(false);

    const afterDwell = onDwellElapsed(afterScroll.state, ctx);
    expect(afterDwell.shouldAutoComplete).toBe(false);
  });

  it("resets cleanly when navigating to another chapter", () => {
    const settled = onManualToggle(createAutoCompleteState("thi-thien:23"));
    expect(onChapterChanged(settled, "thi-thien:23")).toBe(settled);

    const next = onChapterChanged(settled, "thi-thien:24");
    expect(next).toEqual({
      itemKey: "thi-thien:24",
      reachedEnd: false,
      stayedLongEnough: false,
      settled: false,
    });
  });
});

describe("isFirstCompletionToday", () => {
  const now = new Date("2026-06-15T14:30:00");

  it("returns true when no chapter was completed today", () => {
    expect(isFirstCompletionToday([], now)).toBe(true);
    expect(
      isFirstCompletionToday(
        [
          { completed: false, completedAt: "2026-06-15T09:00:00" },
          { completed: true, completedAt: "2026-06-14T22:00:00" },
        ],
        now,
      ),
    ).toBe(true);
  });

  it("returns false when any chapter was already completed today", () => {
    expect(
      isFirstCompletionToday(
        [{ completed: true, completedAt: "2026-06-15T08:15:00" }],
        now,
      ),
    ).toBe(false);
  });
});

describe("splitDropCap", () => {
  it("preserves NFC Vietnamese stacked diacritics on the opening character", () => {
    // Decomposed NFD input for "Ở đây"
    const nfd = "Ở đây có bình an.".normalize("NFD");
    const nodes: Inline[] = [{ kind: "text", text: nfd }];
    const split = splitDropCap(nodes);
    expect(split).not.toBeNull();
    expect(split?.lead).toBe("Ở");
    expect(split?.rest).toEqual([{ kind: "text", text: " đây có bình an." }]);
  });

  it("returns null when paragraph does not begin with text", () => {
    expect(splitDropCap([])).toBeNull();
    expect(splitDropCap([{ kind: "strong", children: [{ kind: "text", text: "Bold" }] }])).toBeNull();
  });
});

describe("book picker helpers", () => {
  const toc: TocBook[] = [
    { book: PSALMS_VI, chapters: [{ number: 23, title: "Đấng chăn giữ" }] },
    { book: JOHN_VI, chapters: [{ number: 1, title: "Ngôi Lời" }] },
  ];

  it("builds all 66 books in canon order with available chapter counts", () => {
    const books = buildPickerBooks(toc, "vi");
    expect(books).toHaveLength(66);
    expect(books.filter((b) => b.testament === "cu-uoc")).toHaveLength(39);
    expect(books.filter((b) => b.testament === "tan-uoc")).toHaveLength(27);

    const psalms = books.find((b) => b.code === "PSA");
    expect(psalms?.chapters).toHaveLength(1);
    const genesis = books.find((b) => b.code === "GEN");
    expect(genesis?.chapters).toHaveLength(0);
  });

  it("filters accent-insensitively by query and testament", () => {
    const books = buildPickerBooks(toc, "vi");
    const matches = filterPickerBooks(books, { query: "thi thien", testament: "all" });
    expect(matches.map((b) => b.code)).toEqual(["PSA"]);

    const ntOnly = filterPickerBooks(books, { query: "giang", testament: "tan-uoc" });
    expect(ntOnly.map((b) => b.code)).toEqual(["JOH", "1JO", "2JO", "3JO"]);

    const otMismatch = filterPickerBooks(books, { query: "giang", testament: "cu-uoc" });
    expect(otMismatch).toHaveLength(0);
  });
});
