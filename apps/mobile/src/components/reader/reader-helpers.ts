import {
  bookByCode,
  bookFromAnySlug,
  booksFor,
  canonicalBookSlug,
  testamentOf,
  verseLabel,
  type Book,
  type ChapterView,
  type Inline,
  type Ref,
  type TocBook,
  type Verse,
} from "@moingaymotdoan/core/content";
import { localDateKey, type ReadingProgress } from "@moingaymotdoan/core/history";
import type { Locale } from "@moingaymotdoan/core/i18n";
import { normalizeSearch } from "@moingaymotdoan/core/moods";

/** Scroll percentage threshold that counts as reaching the end of a đoạn. */
export const AUTO_COMPLETE_SCROLL_THRESHOLD = 92;

/** Short-content tolerance (px): content within this margin of viewport height counts as reaching the end. */
const SHORT_CONTENT_EPSILON_PX = 8;

export type NormalizedChapterRoute = {
  readonly slug: string;
  readonly number: number;
  readonly canonicalSlug: string;
  readonly book: Book | undefined;
};

function firstParam(value: string | readonly string[] | undefined): string {
  if (Array.isArray(value)) return (value[0] ?? "").trim();
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Normalizes dynamic Expo Router params (`/chapter/[book]/[chapter]`) for the active locale.
 * Supports Vietnamese slugs, English slugs, and 3-letter canonical book codes (e.g. `GEN`, `PSA`).
 * Returns `null` when either book slug is empty or chapter is not a positive integer.
 */
export function normalizeChapterRoute(args: {
  book: string | readonly string[] | undefined;
  chapter: string | readonly string[] | undefined;
  locale: Locale;
}): NormalizedChapterRoute | null {
  const rawBook = firstParam(args.book);
  const rawChapter = firstParam(args.chapter);
  if (!rawBook || !/^\d+$/u.test(rawChapter)) return null;

  const number = Number(rawChapter);
  if (!Number.isSafeInteger(number) || number < 1) return null;

  const lowered = rawBook.toLowerCase();
  const matchedBook =
    bookFromAnySlug(lowered, args.locale) ?? bookByCode(rawBook.toUpperCase(), args.locale);

  if (matchedBook) {
    return {
      slug: matchedBook.slug,
      number,
      canonicalSlug: canonicalBookSlug(matchedBook.code) ?? matchedBook.slug,
      book: matchedBook,
    };
  }

  return {
    slug: lowered,
    number,
    canonicalSlug: lowered,
    book: undefined,
  };
}

export type VerseRange = {
  readonly from: number;
  readonly to: number;
};

export type CitationTarget = {
  readonly key: string;
  readonly bookCode: string;
  readonly bookSlug: string;
  readonly bookName: string;
  readonly chapter: number;
  readonly range: VerseRange;
  readonly label: string;
  readonly isSameChapter: boolean;
  readonly embeddedVerses: readonly Verse[];
};

const LABEL_RANGE_RE = /(\d+):(\d+)(?:\s*[–-]\s*(\d+))?/u;

export function citationKey(bookCode: string, chapter: number, range: VerseRange): string {
  return `${bookCode}:${chapter}:${range.from}-${range.to}`;
}

/** Extracts an inclusive verse range `{ from, to }` from a `Ref`, falling back to parsing `ref.label`. */
export function extractVerseRange(ref: Pick<Ref, "label" | "verses">): VerseRange | null {
  if (ref.verses.length > 0) {
    let min = ref.verses[0].number;
    let max = ref.verses[0].number;
    for (let i = 1; i < ref.verses.length; i += 1) {
      const n = ref.verses[i].number;
      if (n < min) min = n;
      if (n > max) max = n;
    }
    return { from: min, to: max };
  }

  const match = LABEL_RANGE_RE.exec(ref.label);
  if (!match) return null;
  const from = Number(match[2]);
  const to = match[3] ? Number(match[3]) : from;
  if (!Number.isFinite(from) || !Number.isFinite(to) || from < 1 || to < from) return null;
  return { from, to };
}

/** Extracts all verses falling within an inclusive `[from, to]` range. */
export function extractVersesInRange(verses: readonly Verse[], range: VerseRange): Verse[] {
  return verses.filter((v) => v.number >= range.from && v.number <= range.to);
}

/** Builds a normalized citation target distinguishing same-chapter vs cross-chapter/cross-book refs. */
export function resolveCitationTarget(args: {
  ref: Ref;
  currentView: Pick<ChapterView, "book" | "number">;
  locale: Locale;
}): CitationTarget | null {
  const range = extractVerseRange(args.ref);
  if (!range) return null;

  const localizedBook = bookByCode(args.ref.book.code, args.locale) ?? args.ref.book;
  const isSameChapter =
    args.ref.book.code === args.currentView.book.code && args.ref.chapter === args.currentView.number;

  return {
    key: citationKey(localizedBook.code, args.ref.chapter, range),
    bookCode: localizedBook.code,
    bookSlug: localizedBook.slug,
    bookName: localizedBook.name,
    chapter: args.ref.chapter,
    range,
    label: args.ref.label,
    isSameChapter,
    embeddedVerses: args.ref.verses,
  };
}

/**
 * Resolves the exact verses to display for a citation target:
 * - Same-chapter refs resolve instantly from `currentChapterVerses`.
 * - Cross-chapter / cross-book refs prefer freshly fetched chapter verses when loaded,
 *   falling back to `target.embeddedVerses`.
 */
export function resolveCitationVerses(args: {
  target: CitationTarget;
  currentChapterVerses: readonly Verse[];
  fetchedChapter?: Pick<ChapterView, "verses"> | null;
}): Verse[] {
  const { target, currentChapterVerses, fetchedChapter } = args;
  if (target.isSameChapter) {
    const matched = extractVersesInRange(currentChapterVerses, target.range);
    return matched.length > 0 ? matched : [...target.embeddedVerses];
  }
  if (fetchedChapter) {
    const matched = extractVersesInRange(fetchedChapter.verses, target.range);
    if (matched.length > 0) return matched;
  }
  return [...target.embeddedVerses];
}

/** Toggles an active citation: tapping the same citation closes it; tapping another switches to it. */
export function toggleCitation(
  current: CitationTarget | null,
  next: CitationTarget | null,
): CitationTarget | null {
  if (!next) return null;
  if (current && current.key === next.key) return null;
  return next;
}

/** Safe wrapper over `@moingaymotdoan/core/content` `verseLabel` that handles empty verse lists. */
export function safeVerseLabel(chapter: number, verses: readonly Verse[], fallbackRange?: VerseRange): string {
  if (verses.length > 0) {
    return verseLabel({ chapter, verses: [...verses] });
  }
  if (fallbackRange) {
    return fallbackRange.to > fallbackRange.from
      ? `${chapter}:${fallbackRange.from}–${fallbackRange.to}`
      : `${chapter}:${fallbackRange.from}`;
  }
  return String(chapter);
}

/** Formats a list of verses into clipboard text matching Web's `CopyVerseButton`. */
export function formatVersesForCopy(args: {
  label: string;
  verses: readonly Verse[];
  formatPassage: (label: string, body: string) => string;
}): string {
  const body = args.verses
    .map((v) => v.text.trim())
    .filter((text) => text.length > 0)
    .join(" ");
  return args.formatPassage(args.label, body);
}

// ---------------------------------------------------------------------------
// Scroll & Auto-Complete State Machine
// ---------------------------------------------------------------------------

export type ScrollMetrics = {
  readonly percent: number;
  readonly reachedEnd: boolean;
};

export type AutoCompleteState = {
  readonly itemKey: string;
  readonly reachedEnd: boolean;
  readonly stayedLongEnough: boolean;
  readonly settled: boolean;
};

export type AutoCompleteContext = {
  readonly hydrated: boolean;
  readonly alreadyCompleted: boolean;
};

export type AutoCompleteTransition = {
  readonly state: AutoCompleteState;
  readonly shouldAutoComplete: boolean;
};

export function createAutoCompleteState(itemKey: string): AutoCompleteState {
  return {
    itemKey,
    reachedEnd: false,
    stayedLongEnough: false,
    settled: false,
  };
}

/** Computes scroll percentage (`0..100`) and whether the reader reached the bottom of the đoạn. */
export function computeScrollMetrics(args: {
  offsetY: number;
  contentHeight: number;
  viewportHeight: number;
}): ScrollMetrics {
  const { offsetY, contentHeight, viewportHeight } = args;
  if (viewportHeight <= 0 || contentHeight <= 0) {
    return { percent: 0, reachedEnd: false };
  }
  const scrollable = contentHeight - viewportHeight;
  if (scrollable <= SHORT_CONTENT_EPSILON_PX) {
    return { percent: 100, reachedEnd: true };
  }
  const clampedOffset = Math.max(0, Math.min(scrollable, offsetY));
  const percent = Math.max(0, Math.min(100, Math.round((clampedOffset / scrollable) * 100)));
  return {
    percent,
    reachedEnd: percent >= AUTO_COMPLETE_SCROLL_THRESHOLD,
  };
}

/** Evaluates whether the current visit satisfies all auto-completion preconditions. */
export function evaluateAutoComplete(
  state: AutoCompleteState,
  context: AutoCompleteContext,
): AutoCompleteTransition {
  if (state.settled || !state.reachedEnd || !state.stayedLongEnough || !context.hydrated) {
    return { state, shouldAutoComplete: false };
  }
  return {
    state: { ...state, settled: true },
    shouldAutoComplete: !context.alreadyCompleted,
  };
}

export function onScrollPosition(
  state: AutoCompleteState,
  metrics: ScrollMetrics,
  context: AutoCompleteContext,
): AutoCompleteTransition {
  const next: AutoCompleteState =
    metrics.reachedEnd && !state.reachedEnd ? { ...state, reachedEnd: true } : state;
  return evaluateAutoComplete(next, context);
}

export function onDwellElapsed(
  state: AutoCompleteState,
  context: AutoCompleteContext,
): AutoCompleteTransition {
  const next: AutoCompleteState = state.stayedLongEnough
    ? state
    : { ...state, stayedLongEnough: true };
  return evaluateAutoComplete(next, context);
}

/** Manual completion toggle permanently settles this visit so an undo is never overridden. */
export function onManualToggle(state: AutoCompleteState): AutoCompleteState {
  return state.settled ? state : { ...state, settled: true };
}

/** Resets auto-complete state whenever the user navigates to a different chapter. */
export function onChapterChanged(state: AutoCompleteState, nextItemKey: string): AutoCompleteState {
  return state.itemKey === nextItemKey ? state : createAutoCompleteState(nextItemKey);
}

/** True when the reader has not yet completed any chapter today (matches Web's `firstCompletionToday`). */
export function isFirstCompletionToday(
  progress: readonly Pick<ReadingProgress, "completed" | "completedAt">[],
  now: Date = new Date(),
): boolean {
  const today = localDateKey(now);
  return !progress.some(
    (p) => p.completed && p.completedAt !== null && localDateKey(new Date(p.completedAt)) === today,
  );
}

// ---------------------------------------------------------------------------
// Drop-Cap Extraction (Vietnamese NFC-safe)
// ---------------------------------------------------------------------------

export type DropCapSplit = {
  readonly lead: string;
  readonly rest: readonly Inline[];
};

/**
 * Extracts the opening character from the first paragraph for drop-cap rendering.
 * Normalizes to NFC first so stacked Vietnamese diacritics (e.g. `Ở`, `Ấ`, `Đ`) stay intact.
 */
export function splitDropCap(nodes: readonly Inline[]): DropCapSplit | null {
  const first = nodes[0];
  if (!first || first.kind !== "text") return null;
  const trimmedLeading = first.text.replace(/^\s+/u, "");
  if (trimmedLeading.length === 0) return null;

  const chars = Array.from(trimmedLeading.normalize("NFC"));
  const lead = chars[0];
  if (!lead) return null;

  const remainingText = chars.slice(1).join("");
  const rest: Inline[] = [];
  if (remainingText.length > 0) {
    rest.push({ kind: "text", text: remainingText });
  }
  for (let i = 1; i < nodes.length; i += 1) {
    rest.push(nodes[i]);
  }
  return { lead, rest };
}

// ---------------------------------------------------------------------------
// Book & Chapter Picker Helpers
// ---------------------------------------------------------------------------

export type PickerBook = {
  readonly code: string;
  readonly slug: string;
  readonly canonicalSlug: string;
  readonly name: string;
  readonly testament: "cu-uoc" | "tan-uoc";
  readonly chapters: readonly { readonly number: number; readonly title: string }[];
};

/** Builds all 66 books in canon order with available chapters from TOC (matching Web's `pickerBooks`). */
export function buildPickerBooks(toc: readonly TocBook[], locale: Locale = "vi"): PickerBook[] {
  const written = new Map(toc.map((entry) => [entry.book.code, entry.chapters]));
  return booksFor(locale).map((b) => ({
    code: b.code,
    slug: b.slug,
    canonicalSlug: canonicalBookSlug(b.code) ?? b.slug,
    name: b.name,
    testament: testamentOf(b),
    chapters: (written.get(b.code) ?? []).map((ch) => ({ number: ch.number, title: ch.title })),
  }));
}

export type TestamentFilter = "all" | "cu-uoc" | "tan-uoc";

/** Accent-insensitive filter across all 66 books by name, slug, or testament. */
export function filterPickerBooks(
  books: readonly PickerBook[],
  args: { query: string; testament: TestamentFilter },
): PickerBook[] {
  const normalized = normalizeSearch(args.query);
  const terms = normalized ? normalized.split(" ") : [];

  return books.filter((book) => {
    if (args.testament !== "all" && book.testament !== args.testament) return false;
    if (terms.length === 0) return true;
    const haystack = normalizeSearch(`${book.name} ${book.slug} ${book.code}`);
    return terms.every((term) => haystack.includes(term));
  });
}
