import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bookByCode } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import { chapterHref } from "@moingaymotdoan/core/i18n";
import { normalizeSearch } from "@moingaymotdoan/core/moods";
import { isLocalizedText, isRecord, type LocalizedText } from "./reading-plans";

export type { LocalizedText } from "./reading-plans";

export type ScriptureRef = {
  code: string;
  chapter: number;
  verseStart: number;
  verseEnd?: number;
  label: LocalizedText;
};

export type MessianicProphecyItem = {
  id: string;
  number: number;
  category: LocalizedText;
  title: LocalizedText;
  otRefs: ScriptureRef[];
  ntRefs: ScriptureRef[];
  explanation: LocalizedText;
};

export type ParableItem = {
  id: string;
  number: number;
  category: LocalizedText;
  title: LocalizedText;
  refs: ScriptureRef[];
  theme: LocalizedText;
  takeaway: LocalizedText;
};

export type MiracleItem = {
  id: string;
  number: number;
  category: LocalizedText;
  title: LocalizedText;
  location: LocalizedText;
  refs: ScriptureRef[];
  significance: LocalizedText;
};

export type CovenantItem = {
  id: string;
  number: number;
  title: LocalizedText;
  mediator: LocalizedText;
  sign: LocalizedText;
  promise: LocalizedText;
  otRefs: ScriptureRef[];
  ntRefs: ScriptureRef[];
  christFulfillment: LocalizedText;
};

type ThreadBase = {
  title: LocalizedText;
  subtitle: LocalizedText;
  intro: LocalizedText;
};

export type MessianicPropheciesThread = ThreadBase & {
  id: "messianic-prophecies";
  kind: "prophecy";
  items: MessianicProphecyItem[];
};

export type ParablesThread = ThreadBase & {
  id: "parables-of-jesus";
  kind: "parable";
  items: ParableItem[];
};

export type MiraclesThread = ThreadBase & {
  id: "miracles-of-jesus";
  kind: "miracle";
  items: MiracleItem[];
};

export type MajorCovenantsThread = ThreadBase & {
  id: "major-covenants";
  kind: "covenant";
  items: CovenantItem[];
};

export type ThematicThread =
  | MessianicPropheciesThread
  | ParablesThread
  | MiraclesThread
  | MajorCovenantsThread;

export type ThreadId = ThematicThread["id"];

export const THREAD_IDS: readonly ThreadId[] = [
  "messianic-prophecies",
  "parables-of-jesus",
  "miracles-of-jesus",
  "major-covenants",
] as const;

const VALID_THREAD_IDS = new Set<string>(THREAD_IDS);

export function isThreadId(value: unknown): value is ThreadId {
  return typeof value === "string" && VALID_THREAD_IDS.has(value);
}

export type ThreadsDataset = {
  threads: ThematicThread[];
};

function isPositiveInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1;
}

function isScriptureRef(value: unknown): value is ScriptureRef {
  return (
    isRecord(value) &&
    typeof value.code === "string" &&
    isPositiveInt(value.chapter) &&
    isPositiveInt(value.verseStart) &&
    (value.verseEnd === undefined || isPositiveInt(value.verseEnd)) &&
    isLocalizedText(value.label)
  );
}

function isScriptureRefArray(value: unknown): value is ScriptureRef[] {
  return Array.isArray(value) && value.every(isScriptureRef);
}

function isProphecyItem(value: unknown): value is MessianicProphecyItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isPositiveInt(value.number) &&
    isLocalizedText(value.category) &&
    isLocalizedText(value.title) &&
    isScriptureRefArray(value.otRefs) &&
    isScriptureRefArray(value.ntRefs) &&
    isLocalizedText(value.explanation)
  );
}

function isParableItem(value: unknown): value is ParableItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isPositiveInt(value.number) &&
    isLocalizedText(value.category) &&
    isLocalizedText(value.title) &&
    isScriptureRefArray(value.refs) &&
    isLocalizedText(value.theme) &&
    isLocalizedText(value.takeaway)
  );
}

function isMiracleItem(value: unknown): value is MiracleItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isPositiveInt(value.number) &&
    isLocalizedText(value.category) &&
    isLocalizedText(value.title) &&
    isLocalizedText(value.location) &&
    isScriptureRefArray(value.refs) &&
    isLocalizedText(value.significance)
  );
}

function isCovenantItem(value: unknown): value is CovenantItem {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isPositiveInt(value.number) &&
    isLocalizedText(value.title) &&
    isLocalizedText(value.mediator) &&
    isLocalizedText(value.sign) &&
    isLocalizedText(value.promise) &&
    isScriptureRefArray(value.otRefs) &&
    isScriptureRefArray(value.ntRefs) &&
    isLocalizedText(value.christFulfillment)
  );
}

function isThematicThread(value: unknown): value is ThematicThread {
  if (
    !isRecord(value) ||
    !isLocalizedText(value.title) ||
    !isLocalizedText(value.subtitle) ||
    !isLocalizedText(value.intro) ||
    !Array.isArray(value.items)
  ) {
    return false;
  }
  if (value.id === "messianic-prophecies" && value.kind === "prophecy") {
    return value.items.every(isProphecyItem);
  }
  if (value.id === "parables-of-jesus" && value.kind === "parable") {
    return value.items.every(isParableItem);
  }
  if (value.id === "miracles-of-jesus" && value.kind === "miracle") {
    return value.items.every(isMiracleItem);
  }
  if (value.id === "major-covenants" && value.kind === "covenant") {
    return value.items.every(isCovenantItem);
  }
  return false;
}

function isThreadsDataset(value: unknown): value is ThreadsDataset {
  return isRecord(value) && Array.isArray(value.threads) && value.threads.every(isThematicThread);
}

const STUDY_DIR = join(process.cwd(), "data", "study");

let threadsCache: ThreadsDataset | undefined;

export function loadThreads(): ThreadsDataset {
  if (!threadsCache) {
    const file = join(STUDY_DIR, "threads.json");
    const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
    if (!isThreadsDataset(parsed)) {
      throw new Error(`Invalid thematic threads dataset format: ${file}`);
    }
    threadsCache = parsed;
  }
  return threadsCache;
}

export function getThreads(): readonly ThematicThread[] {
  return loadThreads().threads;
}

export function getThreadById(id: string): ThematicThread | undefined {
  return loadThreads().threads.find((thread) => thread.id === id);
}

export function getPropheciesThread(): MessianicPropheciesThread {
  const thread = loadThreads().threads.find(
    (item): item is MessianicPropheciesThread => item.kind === "prophecy",
  );
  if (!thread) throw new Error("Missing messianic-prophecies thread in data/study/threads.json");
  return thread;
}

export function getParablesThread(): ParablesThread {
  const thread = loadThreads().threads.find(
    (item): item is ParablesThread => item.kind === "parable",
  );
  if (!thread) throw new Error("Missing parables-of-jesus thread in data/study/threads.json");
  return thread;
}

export function getMiraclesThread(): MiraclesThread {
  const thread = loadThreads().threads.find(
    (item): item is MiraclesThread => item.kind === "miracle",
  );
  if (!thread) throw new Error("Missing miracles-of-jesus thread in data/study/threads.json");
  return thread;
}

export function getCovenantsThread(): MajorCovenantsThread {
  const thread = loadThreads().threads.find(
    (item): item is MajorCovenantsThread => item.kind === "covenant",
  );
  if (!thread) throw new Error("Missing major-covenants thread in data/study/threads.json");
  return thread;
}

export function scriptureRefHref(ref: ScriptureRef, locale: Locale = "vi"): string | null {
  const book = bookByCode(ref.code, locale);
  if (!book) return null;
  return chapterHref({ slug: book.slug, number: ref.chapter, locale });
}

export function getAllThreadScriptureRefs(thread: ThematicThread): ScriptureRef[] {
  switch (thread.kind) {
    case "prophecy":
      return thread.items.flatMap((item) => [...item.otRefs, ...item.ntRefs]);
    case "parable":
      return thread.items.flatMap((item) => item.refs);
    case "miracle":
      return thread.items.flatMap((item) => item.refs);
    case "covenant":
      return thread.items.flatMap((item) => [...item.otRefs, ...item.ntRefs]);
    default: {
      const _exhaustive: never = thread;
      return _exhaustive;
    }
  }
}

export type ChapterThreadMatch = {
  threadId: ThreadId;
  itemId: string;
  title: LocalizedText;
};

export function findThreadsForChapter(code: string, chapter: number): ChapterThreadMatch[] {
  const matches: ChapterThreadMatch[] = [];
  for (const thread of loadThreads().threads) {
    for (const item of thread.items) {
      const refs = "refs" in item ? item.refs : [...item.otRefs, ...item.ntRefs];
      if (refs.some((ref) => ref.code === code && ref.chapter === chapter)) {
        matches.push({ threadId: thread.id, itemId: item.id, title: item.title });
      }
    }
  }
  return matches;
}

export function matchesThreadItem(
  item: MessianicProphecyItem | ParableItem | MiracleItem | CovenantItem,
  normalizedQuery: string,
): boolean {
  if (!normalizedQuery) return true;
  const extra =
    "explanation" in item
      ? `${item.category.vi} ${item.category.en} ${item.explanation.vi} ${item.explanation.en}`
      : "takeaway" in item
        ? `${item.category.vi} ${item.category.en} ${item.theme.vi} ${item.theme.en} ${item.takeaway.vi} ${item.takeaway.en}`
        : "significance" in item
          ? `${item.category.vi} ${item.category.en} ${item.location.vi} ${item.location.en} ${item.significance.vi} ${item.significance.en}`
          : `${item.mediator.vi} ${item.mediator.en} ${item.sign.vi} ${item.sign.en} ${item.promise.vi} ${item.promise.en} ${item.christFulfillment.vi} ${item.christFulfillment.en}`;
  const haystack = normalizeSearch(`${item.id} ${item.title.vi} ${item.title.en} ${extra}`);
  return normalizedQuery.split(" ").every((term) => haystack.includes(term));
}
