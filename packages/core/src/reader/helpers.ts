import { bookFromAnySlug, translateBookSlug } from "../content/books";
import { plainText, type Section } from "../content/note";
import type { TocBook } from "../content/types";
import { messagesFor, type Locale } from "../i18n";
import { chapterHref } from "../i18n/routes";

export const VISIT_SETTLE_MS = 500;

/** A reader who reaches the end of a đoạn and has stayed this long has read it: it counts as done without a tap. */
export const AUTO_COMPLETE_MS = 30_000;

/** Short psalms for a day with only a few minutes; each counts like any đoạn. */
export const SHORT_READINGS = [
  { chapter: 117, verses: 2, minutes: 1 },
  { chapter: 23, verses: 6, minutes: 2 },
] as const;

export type NextChapter = {
  href: string;
  label: string;
  title: string;
};

export type ChapterDisplayInfo = {
  href: string;
  subtitle: string;
  title: string;
  totalChapters: number;
};

/** Finds the chapter immediately following (bookSlug, chapter) in the localized TOC. */
export function findNextChapter(
  toc: TocBook[],
  bookSlug: string | null,
  chapter: number | null,
  locale: Locale = "vi",
): NextChapter | null {
  if (!bookSlug || !chapter) return null;
  const localizedSlug = translateBookSlug(bookSlug, locale) ?? bookSlug;
  const bookIndex = toc.findIndex((b) => b.book.slug === localizedSlug);
  if (bookIndex < 0) return null;
  const book = toc[bookIndex];
  const chIndex = book.chapters.findIndex((c) => c.number === chapter);
  if (chIndex < 0) return null;

  const sameBookNext = book.chapters[chIndex + 1];
  if (sameBookNext) {
    return {
      href: chapterHref({ slug: book.book.slug, number: sameBookNext.number, locale }),
      label: `${book.book.name} ${sameBookNext.number}`,
      title: sameBookNext.title,
    };
  }

  const nextBook = toc[bookIndex + 1];
  const firstNext = nextBook?.chapters[0];
  if (nextBook && firstNext) {
    return {
      href: chapterHref({ slug: nextBook.book.slug, number: firstNext.number, locale }),
      label: `${nextBook.book.name} ${firstNext.number}`,
      title: firstNext.title,
    };
  }
  return null;
}

/** Resolves localized display info (href, subtitle, title) for a history chapter entry. */
export function resolveChapterDisplay(
  toc: TocBook[],
  bookSlug: string | null,
  chapter: number | null,
  fallbackSubtitle: string,
  fallbackTitle: string,
  locale: Locale,
): ChapterDisplayInfo {
  const localizedBook = bookSlug ? bookFromAnySlug(bookSlug, locale) : undefined;
  const tocBook = localizedBook ? toc.find((b) => b.book.code === localizedBook.code) : undefined;
  const tocChapter = chapter ? tocBook?.chapters.find((c) => c.number === chapter) : undefined;
  const slug = localizedBook?.slug ?? bookSlug ?? "";
  return {
    href: chapterHref({ slug, number: chapter ?? 1, locale }),
    subtitle: localizedBook && chapter ? `${localizedBook.name} ${chapter}` : fallbackSubtitle,
    title: tocChapter?.title ?? fallbackTitle,
    totalChapters: tocBook?.chapters.length ?? 0,
  };
}

/** Estimated reading time (minutes) for a chapter story section. */
export function estimateMinutes(section: Section | undefined): number {
  if (!section) return 2;
  const words = section.paragraphs.reduce((sum, p) => sum + plainText(p).split(/\s+/u).length, 0);
  return Math.max(1, Math.round(words / 180));
}

/** The first sentence of a story paragraph, without its citations. */
export function firstSentence(text: string): string {
  const plain = text.replace(/\s*\([^)]*\)/g, "");
  return /^.*?[.!?](?=\s|$)/.exec(plain)?.[0] ?? plain;
}

/** Localized time-of-day greeting and date line for the Home screen. */
export function timeGreeting(now: Date, locale: Locale): { dateLine: string; headline: string } {
  const m = messagesFor(locale).home;
  const dateLine = m.formatDateLine(now);
  const h = now.getHours();
  const headline = h < 12 ? m.morning : h < 18 ? m.afternoon : m.evening;
  return { dateLine, headline };
}
