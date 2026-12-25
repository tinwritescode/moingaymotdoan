import { translateBookSlug, type TocBook } from "@moingaymotdoan/core/content";
import type { HistoryKind, ReadingLog, ReadingProgress } from "@moingaymotdoan/core/history";
import { moodSlugFor, type Locale } from "@moingaymotdoan/core/i18n";
import type { MoodIndex } from "@moingaymotdoan/core/moods";
import {
  findNextChapter,
  resolveChapterDisplay,
  type ChapterDisplayInfo,
  type NextChapter,
} from "@moingaymotdoan/core/reader";

export type HistoryFilterTab = "tat-ca" | "chapter" | "mood" | "completed";

export type ChapterRouteParams = {
  book: string;
  chapter: string;
};

export type MobileHistoryRoute =
  | { kind: "chapter"; book: string; chapter: string }
  | { kind: "mood"; slug: string };

export type MoodMetaEntry = {
  title: string;
  groupName: string;
};

export type ResolvedHistoryLogDisplay = {
  route: MobileHistoryRoute;
  title: string;
  subtitle: string;
};

export type ContinueReadingModel = {
  display: ChapterDisplayInfo;
  currentRoute: ChapterRouteParams;
  next: (NextChapter & { route: ChapterRouteParams }) | null;
  bookPercent: number;
};

const CHAPTER_HREF_RE = /^\/(?:en\/)?([a-z0-9-]+)\/(\d+)$/u;

/** Parses a web chapter href (`/sang-the-ky/1` or `/en/genesis/1`) into Expo Router params. */
export function parseChapterHref(href: string): ChapterRouteParams | null {
  const match = CHAPTER_HREF_RE.exec(href.trim());
  if (!match) return null;
  return { book: match[1], chapter: match[2] };
}

/** Builds a lookup map from localized mood slug -> `{ title, groupName }`. */
export function buildMoodMetaMap(moodIndex: MoodIndex | undefined): Map<string, MoodMetaEntry> {
  const map = new Map<string, MoodMetaEntry>();
  if (!moodIndex) return map;
  const groupById = new Map(moodIndex.groups.map((g) => [g.id, g.name]));
  for (const mood of moodIndex.moods) {
    map.set(mood.slug, {
      title: mood.title,
      groupName: groupById.get(mood.groupId) ?? "",
    });
  }
  return map;
}

/** Resolves localized display text and native route params for any reading history log item. */
export function resolveHistoryLogDisplay(args: {
  log: ReadingLog;
  tocBooks: TocBook[];
  moodMetaBySlug: ReadonlyMap<string, MoodMetaEntry>;
  locale: Locale;
}): ResolvedHistoryLogDisplay {
  const { log, tocBooks, moodMetaBySlug, locale } = args;
  if (log.kind === "chapter") {
    const info = resolveChapterDisplay(
      tocBooks,
      log.bookSlug,
      log.chapter,
      log.subtitle,
      log.title,
      locale,
    );
    const parsed = parseChapterHref(info.href);
    const fallbackBook =
      (log.bookSlug ? translateBookSlug(log.bookSlug, locale) ?? log.bookSlug : "") ||
      "sang-the-ky";
    return {
      route: {
        kind: "chapter",
        book: parsed?.book ?? fallbackBook,
        chapter: parsed?.chapter ?? String(log.chapter ?? 1),
      },
      title: info.title,
      subtitle: info.subtitle,
    };
  }

  const localizedSlug = moodSlugFor(log.itemKey, locale) ?? log.itemKey;
  const found = moodMetaBySlug.get(localizedSlug);
  return {
    route: {
      kind: "mood",
      slug: localizedSlug,
    },
    title: found?.title ?? log.title,
    subtitle: found?.groupName || log.subtitle,
  };
}

/** Builds the localized Continue Reading view model (book %, current & next native routes). */
export function resolveContinueReadingModel(args: {
  latest: ReadingProgress | null;
  tocBooks: TocBook[];
  bookReadCount: number | undefined;
  locale: Locale;
}): ContinueReadingModel | null {
  const { latest, tocBooks, bookReadCount, locale } = args;
  if (!latest) return null;

  const display = resolveChapterDisplay(
    tocBooks,
    latest.bookSlug,
    latest.chapter,
    latest.subtitle,
    latest.title,
    locale,
  );
  const parsedCurrent = parseChapterHref(display.href);
  const fallbackBook =
    (latest.bookSlug ? translateBookSlug(latest.bookSlug, locale) ?? latest.bookSlug : "") ||
    "sang-the-ky";
  const currentRoute: ChapterRouteParams = parsedCurrent ?? {
    book: fallbackBook,
    chapter: String(latest.chapter ?? 1),
  };

  const nextInfo = findNextChapter(tocBooks, latest.bookSlug, latest.chapter, locale);
  const parsedNext = nextInfo ? parseChapterHref(nextInfo.href) : null;
  const next = nextInfo && parsedNext ? { ...nextInfo, route: parsedNext } : null;

  const bookPercent =
    !latest.bookSlug || display.totalChapters === 0
      ? 0
      : Math.min(100, Math.round(((bookReadCount ?? 1) / display.totalChapters) * 100));

  return { display, currentRoute, next, bookPercent };
}

/** Filters logs for the active History filter tab (matching Web `HistoryPageView`). */
export function filterHistoryLogs(args: {
  logs: readonly ReadingLog[];
  tab: HistoryFilterTab;
  isCompleted: (kind: HistoryKind, itemKey: string) => boolean;
}): ReadingLog[] {
  const { logs, tab, isCompleted } = args;
  switch (tab) {
    case "tat-ca":
      return [...logs];
    case "chapter":
      return logs.filter((log) => log.kind === "chapter");
    case "mood":
      return logs.filter((log) => log.kind === "mood");
    case "completed":
      return logs.filter((log) => isCompleted(log.kind, log.itemKey));
    default: {
      const _exhaustive: never = tab;
      return _exhaustive;
    }
  }
}

/** Computes counts displayed on the 4 History filter tabs (matching Web `HistoryPageView`). */
export function countHistoryTabs(
  logs: readonly ReadingLog[],
  progress: readonly ReadingProgress[],
): Record<HistoryFilterTab, number> {
  let chapter = 0;
  let mood = 0;
  for (const log of logs) {
    if (log.kind === "chapter") chapter += 1;
    else mood += 1;
  }
  let completed = 0;
  for (const item of progress) {
    if (item.completed) completed += 1;
  }
  return {
    "tat-ca": logs.length,
    chapter,
    mood,
    completed,
  };
}

/** Resolves the Genesis 1 / Sáng-thế Ký 1 native chapter route for the active locale. */
export function resolveGenesisStartRoute(locale: Locale): ChapterRouteParams {
  return {
    book: translateBookSlug("sang-the-ky", locale) ?? "sang-the-ky",
    chapter: "1",
  };
}

/** Localized indicator message when offline history mutations are queued for cloud sync. */
export function formatPendingOutboxNotice(pendingCount: number, locale: Locale): string {
  if (locale === "en") {
    return `${pendingCount} ${pendingCount === 1 ? "change" : "changes"} waiting to sync when online.`;
  }
  return `Đang chờ đồng bộ ${pendingCount} thay đổi lên đám mây khi có mạng.`;
}
