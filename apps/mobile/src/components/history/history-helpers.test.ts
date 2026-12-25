import type { TocBook } from "@moingaymotdoan/core/content";
import { groupLogsByDate, type ReadingLog, type ReadingProgress } from "@moingaymotdoan/core/history";
import type { MoodIndex } from "@moingaymotdoan/core/moods";
import { describe, expect, it } from "vitest";
import {
  buildMoodMetaMap,
  countHistoryTabs,
  filterHistoryLogs,
  formatPendingOutboxNotice,
  parseChapterHref,
  resolveContinueReadingModel,
  resolveGenesisStartRoute,
  resolveHistoryLogDisplay,
} from "./history-helpers";

const TOC_VI: TocBook[] = [
  {
    book: { order: 1, code: "GEN", slug: "sang-the-ky", name: "Sáng-thế Ký" },
    chapters: [
      { number: 1, title: "Sáng tạo trời đất" },
      { number: 2, title: "Vườn Ê-đen" },
    ],
  },
  {
    book: { order: 2, code: "EXO", slug: "xuat-e-dip-to-ky", name: "Xuất Ê-díp-tô Ký" },
    chapters: [{ number: 1, title: "Dân Y-sơ-ra-ên tại Ê-díp-tô" }],
  },
];

const TOC_EN: TocBook[] = [
  {
    book: { order: 1, code: "GEN", slug: "genesis", name: "Genesis" },
    chapters: [
      { number: 1, title: "The Creation" },
      { number: 2, title: "The Garden of Eden" },
    ],
  },
  {
    book: { order: 2, code: "EXO", slug: "exodus", name: "Exodus" },
    chapters: [{ number: 1, title: "Israel Multiplies in Egypt" }],
  },
];

const MOOD_INDEX_EN: MoodIndex = {
  groups: [{ id: "joy", name: "Joy & Gratitude", shortName: "Joy", description: "Joyful" }],
  moods: [
    {
      slug: "peace",
      title: "Peace",
      groupId: "joy",
      prompt: "When your heart feels calm.",
      keywords: ["calm"],
      books: ["Psalms"],
      passageCount: 5,
    },
  ],
};

const SAMPLE_LOGS: readonly ReadingLog[] = [
  {
    id: "1",
    kind: "chapter",
    itemKey: "sang-the-ky/1",
    bookSlug: "sang-the-ky",
    chapter: 1,
    title: "Sáng tạo trời đất",
    subtitle: "Sáng-thế Ký 1",
    readDate: "2026-12-25",
    readAt: "2026-12-25T08:15:00.000Z",
  },
  {
    id: "2",
    kind: "mood",
    itemKey: "binh-an",
    bookSlug: null,
    chapter: null,
    title: "Bình an",
    subtitle: "Niềm vui & biết ơn",
    readDate: "2026-12-24",
    readAt: "2026-12-24T21:30:00.000Z",
  },
];

const SAMPLE_PROGRESS: readonly ReadingProgress[] = [
  {
    kind: "chapter",
    itemKey: "sang-the-ky/1",
    bookSlug: "sang-the-ky",
    chapter: 1,
    title: "Sáng tạo trời đất",
    subtitle: "Sáng-thế Ký 1",
    firstReadAt: "2026-12-25T08:15:00.000Z",
    lastReadAt: "2026-12-25T08:15:00.000Z",
    readCount: 1,
    completed: true,
    completedAt: "2026-12-25T08:20:00.000Z",
  },
  {
    kind: "mood",
    itemKey: "binh-an",
    bookSlug: null,
    chapter: null,
    title: "Bình an",
    subtitle: "Niềm vui & biết ơn",
    firstReadAt: "2026-12-24T21:30:00.000Z",
    lastReadAt: "2026-12-24T21:30:00.000Z",
    readCount: 1,
    completed: false,
    completedAt: null,
  },
];

describe("history-helpers", () => {
  it("parses VI and EN web chapter hrefs into Expo Router params", () => {
    expect(parseChapterHref("/sang-the-ky/1")).toEqual({ book: "sang-the-ky", chapter: "1" });
    expect(parseChapterHref("/en/genesis/2")).toEqual({ book: "genesis", chapter: "2" });
    expect(parseChapterHref("/cam-xuc/binh-an")).toBeNull();
  });

  it("resolves canonical VI history logs into localized EN titles, subtitles, and native routes", () => {
    const moodMap = buildMoodMetaMap(MOOD_INDEX_EN);

    const chapterDisplay = resolveHistoryLogDisplay({
      log: SAMPLE_LOGS[0],
      tocBooks: TOC_EN,
      moodMetaBySlug: moodMap,
      locale: "en",
    });
    expect(chapterDisplay).toEqual({
      route: { kind: "chapter", book: "genesis", chapter: "1" },
      title: "The Creation",
      subtitle: "Genesis 1",
    });

    const moodDisplay = resolveHistoryLogDisplay({
      log: SAMPLE_LOGS[1],
      tocBooks: TOC_EN,
      moodMetaBySlug: moodMap,
      locale: "en",
    });
    expect(moodDisplay).toEqual({
      route: { kind: "mood", slug: "peace" },
      title: "Peace",
      subtitle: "Joy & Gratitude",
    });
  });

  it("computes continue reading model with book %, current route, and cross-book next chapter", () => {
    const midBook = resolveContinueReadingModel({
      latest: SAMPLE_PROGRESS[0],
      tocBooks: TOC_VI,
      bookReadCount: 1,
      locale: "vi",
    });
    expect(midBook?.bookPercent).toBe(50);
    expect(midBook?.currentRoute).toEqual({ book: "sang-the-ky", chapter: "1" });
    expect(midBook?.next?.label).toBe("Sáng-thế Ký 2");
    expect(midBook?.next?.route).toEqual({ book: "sang-the-ky", chapter: "2" });

    const endOfBook = resolveContinueReadingModel({
      latest: { ...SAMPLE_PROGRESS[0], itemKey: "sang-the-ky/2", chapter: 2 },
      tocBooks: TOC_EN,
      bookReadCount: 2,
      locale: "en",
    });
    expect(endOfBook?.bookPercent).toBe(100);
    expect(endOfBook?.next?.label).toBe("Exodus 1");
    expect(endOfBook?.next?.route).toEqual({ book: "exodus", chapter: "1" });
  });

  it("filters history logs across all 4 tabs and counts items accurately", () => {
    const completedSet = new Set(["chapter:sang-the-ky/1"]);
    const isCompleted = (kind: "chapter" | "mood", itemKey: string) =>
      completedSet.has(`${kind}:${itemKey}`);

    expect(filterHistoryLogs({ logs: SAMPLE_LOGS, tab: "tat-ca", isCompleted })).toHaveLength(2);
    expect(filterHistoryLogs({ logs: SAMPLE_LOGS, tab: "chapter", isCompleted }).map((l) => l.id)).toEqual(["1"]);
    expect(filterHistoryLogs({ logs: SAMPLE_LOGS, tab: "mood", isCompleted }).map((l) => l.id)).toEqual(["2"]);
    expect(filterHistoryLogs({ logs: SAMPLE_LOGS, tab: "completed", isCompleted }).map((l) => l.id)).toEqual(["1"]);

    expect(countHistoryTabs(SAMPLE_LOGS, SAMPLE_PROGRESS)).toEqual({
      "tat-ca": 2,
      chapter: 1,
      mood: 1,
      completed: 1,
    });
  });

  it("groups filtered logs by date descending and formats localized Genesis start + outbox notice", () => {
    const groups = groupLogsByDate([...SAMPLE_LOGS], new Date(2026, 11, 25), "vi");
    expect(groups.map((g) => g.dateKey)).toEqual(["2026-12-25", "2026-12-24"]);
    expect(groups[0]?.label).toContain("Hôm nay");
    expect(groups[1]?.label).toContain("Hôm qua");

    expect(resolveGenesisStartRoute("vi")).toEqual({ book: "sang-the-ky", chapter: "1" });
    expect(resolveGenesisStartRoute("en")).toEqual({ book: "genesis", chapter: "1" });
    expect(formatPendingOutboxNotice(1, "en")).toContain("1 change");
    expect(formatPendingOutboxNotice(3, "en")).toContain("3 changes");
    expect(formatPendingOutboxNotice(2, "vi")).toContain("2 thay đổi");
  });

  it("falls back gracefully when TOC or MoodIndex has not loaded yet and caps bookPercent", () => {
    const fallbackChapter = resolveHistoryLogDisplay({
      log: SAMPLE_LOGS[0],
      tocBooks: [],
      moodMetaBySlug: new Map(),
      locale: "en",
    });
    expect(fallbackChapter).toEqual({
      route: { kind: "chapter", book: "genesis", chapter: "1" },
      title: "Sáng tạo trời đất",
      subtitle: "Genesis 1",
    });

    const fallbackMood = resolveHistoryLogDisplay({
      log: SAMPLE_LOGS[1],
      tocBooks: [],
      moodMetaBySlug: new Map(),
      locale: "en",
    });
    expect(fallbackMood).toEqual({
      route: { kind: "mood", slug: "peace" },
      title: "Bình an",
      subtitle: "Niềm vui & biết ơn",
    });

    expect(
      resolveContinueReadingModel({
        latest: null,
        tocBooks: TOC_VI,
        bookReadCount: 1,
        locale: "vi",
      }),
    ).toBeNull();

    const emptyTocContinue = resolveContinueReadingModel({
      latest: SAMPLE_PROGRESS[0],
      tocBooks: [],
      bookReadCount: 5,
      locale: "vi",
    });
    expect(emptyTocContinue?.bookPercent).toBe(0);
    expect(emptyTocContinue?.next).toBeNull();

    const lastInCanon = resolveContinueReadingModel({
      latest: {
        ...SAMPLE_PROGRESS[0],
        itemKey: "xuat-e-dip-to-ky/1",
        bookSlug: "xuat-e-dip-to-ky",
        chapter: 1,
      },
      tocBooks: TOC_VI,
      bookReadCount: 99,
      locale: "vi",
    });
    expect(lastInCanon?.bookPercent).toBe(100);
    expect(lastInCanon?.next).toBeNull();
  });
});
