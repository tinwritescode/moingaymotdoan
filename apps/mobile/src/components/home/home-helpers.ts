import type { TocBook } from "@moingaymotdoan/core/content";
import type { Messages } from "@moingaymotdoan/core/i18n";
import type { ChapterDisplayInfo, NextChapter } from "@moingaymotdoan/core/reader";
import { zonePlace, type StreakState } from "@moingaymotdoan/core/streak";

export const CALENDAR_VIEW_STORAGE_KEY = "kt:calendar-view:v1";

export type ChapterRouteParams = {
  book: string;
  chapter: number;
};

export type FlameDisplayMode = "lit" | "dim" | "out";

/**
 * Derives a translucent `rgba(...)` string from any `#rrggbb` theme palette token
 * without hardcoding palette hex values in screen components.
 */
export function withHexAlpha(hex: string, alpha: number): string {
  const clamped = Math.max(0, Math.min(1, alpha));
  const clean = hex.trim();
  const match = /^#([0-9a-fA-F]{6})$/u.exec(clean);
  if (!match) return hex;
  const int = Number.parseInt(match[1], 16);
  const r = (int >> 16) & 255;
  const g = (int >> 8) & 255;
  const b = int & 255;
  return `rgba(${r}, ${g}, ${b}, ${Number(clamped.toFixed(3))})`;
}

/**
 * Converts a web-style chapter href returned by `@moingaymotdoan/core/reader`
 * (`"/sang-the-ky/2"` or `"/en/genesis/2"`) into Expo Router params.
 */
export function parseChapterHref(href: string): ChapterRouteParams | null {
  const clean = href.split(/[?#]/u, 1)[0]?.replace(/\/+$/u, "") ?? "";
  const match = /^(?:\/en)?\/([a-z0-9-]+)\/(\d+)$/u.exec(clean);
  if (!match) return null;
  const chapter = Number.parseInt(match[2], 10);
  if (!Number.isFinite(chapter) || chapter <= 0) return null;
  return { book: match[1], chapter };
}

/** Matches web's `StreakCard` flame state logic across all 4 streak states. */
export function computeFlameMode(state: StreakState, atRisk: boolean): FlameDisplayMode {
  if (state.kind === "rescue") return "out";
  if (atRisk) return "dim";
  if (state.kind === "done") return "lit";
  return state.days > 0 ? "lit" : "out";
}

/** Hours & minutes left until local midnight for the At Risk countdown. */
export function timeLeftUntilMidnight(now: Date): { hours: number; minutes: number } {
  const remaining = Math.max(0, 24 * 60 - (now.getHours() * 60 + now.getMinutes()));
  return {
    hours: Math.floor(remaining / 60),
    minutes: remaining % 60,
  };
}

/** Rounded integer percentage in `[0, 100]` for a book's read progress. */
export function computeBookPercent(read: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((read / total) * 100)));
}

export type ContinueAction = {
  target: ChapterRouteParams;
  label: string;
};

export type ContinueActions = {
  primary: ContinueAction;
  secondary: ContinueAction | null;
};

/**
 * Computes primary and secondary Continue Reading CTAs matching `apps/web/src/components/continue-reading.tsx`.
 */
export function computeContinueActions(args: {
  latestBookSlug: string | null;
  latestChapter: number | null;
  completed: boolean;
  display: ChapterDisplayInfo | null;
  next: NextChapter | null;
  t: Messages;
}): ContinueActions | null {
  const { latestBookSlug, latestChapter, completed, display, next, t } = args;
  const againTarget =
    (display ? parseChapterHref(display.href) : null) ??
    (latestBookSlug && latestChapter ? { book: latestBookSlug, chapter: latestChapter } : null);
  if (!againTarget) return null;

  const again: ContinueAction = {
    target: againTarget,
    label: completed ? t.continueReading.readAgain : t.continueReading.continueBtn,
  };

  const nextTarget = next ? parseChapterHref(next.href) : null;
  if (!next || !nextTarget) {
    return { primary: again, secondary: null };
  }

  if (completed) {
    return {
      primary: { target: nextTarget, label: t.streak.readNext(next.label) },
      secondary: again,
    };
  }

  return {
    primary: again,
    secondary: { target: nextTarget, label: t.continueReading.nextChapter(next.label) },
  };
}

/** Diacritic-insensitive normalization for Vietnamese and English book/chapter search. */
export function normalizeSearchText(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/gu, "")
    .replace(/[đĐ]/gu, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, " ")
    .trim();
}

export type TocJumpHit = {
  bookSlug: string;
  bookName: string;
  chapter: number;
  title: string;
};

export type TocBookHit = {
  bookSlug: string;
  bookName: string;
  chaptersCount: number;
  firstChapter: number;
};

export type TocSearchResults = {
  jumps: TocJumpHit[];
  books: TocBookHit[];
  chapters: TocJumpHit[];
};

/**
 * Searches all 66 books and chapter titles from the localized TOC:
 * - Recognizes `"Book Chapter"` queries (e.g. `"thi thien 23"`, `"psalm 23"`, `"giang 3"`) as instant jumps.
 * - Matches book names, slugs, and 3-letter codes.
 * - Matches chapter titles across the canon.
 */
export function searchToc(
  toc: readonly TocBook[],
  rawQuery: string,
  limits: { maxJumps?: number; maxBooks?: number; maxChapters?: number } = {},
): TocSearchResults {
  const maxJumps = limits.maxJumps ?? 6;
  const maxBooks = limits.maxBooks ?? 8;
  const maxChapters = limits.maxChapters ?? 16;

  const normalized = normalizeSearchText(rawQuery);
  if (!normalized) {
    return { jumps: [], books: [], chapters: [] };
  }

  const jumps: TocJumpHit[] = [];
  const jumpKeys = new Set<string>();

  // Check for "<book part> <chapter number>" pattern (e.g., "thi thien 23", "1 co rinh to 13").
  const refMatch = /^(.+?)\s+(\d+)$/u.exec(normalized);
  if (refMatch) {
    const bookQuery = refMatch[1].trim();
    const chapterNum = Number.parseInt(refMatch[2], 10);
    if (bookQuery.length > 0 && chapterNum > 0) {
      for (const entry of toc) {
        if (jumps.length >= maxJumps) break;
        const nameNorm = normalizeSearchText(entry.book.name);
        const slugNorm = normalizeSearchText(entry.book.slug);
        const codeNorm = entry.book.code.toLowerCase();
        if (
          nameNorm.includes(bookQuery) ||
          slugNorm.includes(bookQuery) ||
          codeNorm === bookQuery
        ) {
          const ch = entry.chapters.find((c) => c.number === chapterNum);
          if (ch) {
            const key = `${entry.book.slug}/${ch.number}`;
            jumpKeys.add(key);
            jumps.push({
              bookSlug: entry.book.slug,
              bookName: entry.book.name,
              chapter: ch.number,
              title: ch.title,
            });
          }
        }
      }
    }
  }

  const books: TocBookHit[] = [];
  const chapters: TocJumpHit[] = [];
  const tokens = normalized.split(" ").filter((t) => t.length > 0);

  for (const entry of toc) {
    const nameNorm = normalizeSearchText(entry.book.name);
    const slugNorm = normalizeSearchText(entry.book.slug);
    const codeNorm = entry.book.code.toLowerCase();
    const bookHaystack = `${nameNorm} ${slugNorm} ${codeNorm}`;

    if (books.length < maxBooks && tokens.every((tk) => bookHaystack.includes(tk))) {
      books.push({
        bookSlug: entry.book.slug,
        bookName: entry.book.name,
        chaptersCount: entry.chapters.length,
        firstChapter: entry.chapters[0]?.number ?? 1,
      });
    }

    if (chapters.length < maxChapters) {
      for (const ch of entry.chapters) {
        if (chapters.length >= maxChapters) break;
        const key = `${entry.book.slug}/${ch.number}`;
        if (jumpKeys.has(key)) continue;
        const titleNorm = normalizeSearchText(ch.title);
        if (tokens.every((tk) => titleNorm.includes(tk))) {
          chapters.push({
            bookSlug: entry.book.slug,
            bookName: entry.book.name,
            chapter: ch.number,
            title: ch.title,
          });
        }
      }
    }
  }

  return { jumps, books, chapters };
}

/** Splits an array into fixed-size rows (used for clean 2-col book grids and 7-col calendar grids). */
export function chunkRows<T>(items: readonly T[], size: number): T[][] {
  if (size <= 0) return [];
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

/** Safe device timezone place suffix matching web's `zonePlace(deviceTimeZone())`. */
export function deviceReminderPlace(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz ? zonePlace(tz) : null;
  } catch {
    return null;
  }
}
