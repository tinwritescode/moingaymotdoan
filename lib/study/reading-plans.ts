import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bookByCode } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import { chapterHref } from "@moingaymotdoan/core/i18n";
import { normalizeSearch } from "@moingaymotdoan/core/moods";

export type LocalizedText = {
  vi: string;
  en: string;
};

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isLocalizedText(value: unknown): value is LocalizedText {
  return isRecord(value) && typeof value.vi === "string" && typeof value.en === "string";
}

export type PlanCategory =
  | "beginner"
  | "gospels"
  | "devotional"
  | "seasonal"
  | "new-testament"
  | "old-testament"
  | "whole-bible";

export const PLAN_CATEGORIES: readonly PlanCategory[] = [
  "beginner",
  "gospels",
  "devotional",
  "seasonal",
  "new-testament",
  "old-testament",
  "whole-bible",
] as const;

const VALID_PLAN_CATEGORIES = new Set<string>(PLAN_CATEGORIES);

export function isPlanCategory(value: unknown): value is PlanCategory {
  return typeof value === "string" && VALID_PLAN_CATEGORIES.has(value);
}

export type PlanChapterRef = {
  code: string;
  chapter: number;
};

export type ReadingPlanDay = {
  day: number;
  title: LocalizedText;
  intro: LocalizedText;
  chapters: PlanChapterRef[];
};

export type ReadingPlan = {
  id: string;
  name: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  category: PlanCategory;
  durationDays: number;
  estimatedMinutesPerDay: number;
  days: ReadingPlanDay[];
};

export type ReadingPlansDataset = {
  plans: ReadingPlan[];
};

function isPlanChapterRef(value: unknown): value is PlanChapterRef {
  return (
    isRecord(value) &&
    typeof value.code === "string" &&
    typeof value.chapter === "number" &&
    Number.isInteger(value.chapter) &&
    value.chapter >= 1
  );
}

function isReadingPlanDay(value: unknown): value is ReadingPlanDay {
  return (
    isRecord(value) &&
    typeof value.day === "number" &&
    Number.isInteger(value.day) &&
    value.day >= 1 &&
    isLocalizedText(value.title) &&
    isLocalizedText(value.intro) &&
    Array.isArray(value.chapters) &&
    value.chapters.every(isPlanChapterRef)
  );
}

function isReadingPlan(value: unknown): value is ReadingPlan {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    isLocalizedText(value.name) &&
    isLocalizedText(value.tagline) &&
    isLocalizedText(value.description) &&
    isPlanCategory(value.category) &&
    typeof value.durationDays === "number" &&
    Number.isInteger(value.durationDays) &&
    value.durationDays >= 1 &&
    typeof value.estimatedMinutesPerDay === "number" &&
    value.estimatedMinutesPerDay > 0 &&
    Array.isArray(value.days) &&
    value.days.every(isReadingPlanDay)
  );
}

function isReadingPlansDataset(value: unknown): value is ReadingPlansDataset {
  return isRecord(value) && Array.isArray(value.plans) && value.plans.every(isReadingPlan);
}

const STUDY_DIR = join(process.cwd(), "data", "study");

let readingPlansCache: ReadingPlansDataset | undefined;

export function loadReadingPlans(): ReadingPlansDataset {
  if (!readingPlansCache) {
    const file = join(STUDY_DIR, "reading-plans.json");
    const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
    if (!isReadingPlansDataset(parsed)) {
      throw new Error(`Invalid reading plans dataset format: ${file}`);
    }
    readingPlansCache = parsed;
  }
  return readingPlansCache;
}

export function getReadingPlans(): readonly ReadingPlan[] {
  return loadReadingPlans().plans;
}

export function getReadingPlanById(id: string): ReadingPlan | undefined {
  return loadReadingPlans().plans.find((plan) => plan.id === id);
}

export function getReadingPlansByCategory(category: PlanCategory): ReadingPlan[] {
  return loadReadingPlans().plans.filter((plan) => plan.category === category);
}

export function getReadingPlanDay(planId: string, day: number): ReadingPlanDay | undefined {
  const plan = getReadingPlanById(planId);
  if (!plan || !Number.isInteger(day) || day < 1) return undefined;
  return plan.days.find((entry) => entry.day === day);
}

export function readingPlanTotalChapters(plan: ReadingPlan): number {
  return plan.days.reduce((sum, day) => sum + day.chapters.length, 0);
}

export function readingPlanUniqueChapterKeys(plan: ReadingPlan): Set<string> {
  const keys = new Set<string>();
  for (const day of plan.days) {
    for (const ref of day.chapters) {
      keys.add(`${ref.code}:${ref.chapter}`);
    }
  }
  return keys;
}

export function formatPlanChapterLabel(ref: PlanChapterRef, locale: Locale = "vi"): string {
  const book = bookByCode(ref.code, locale);
  return book ? `${book.name} ${ref.chapter}` : `${ref.code} ${ref.chapter}`;
}

export function planChapterHref(ref: PlanChapterRef, locale: Locale = "vi"): string | null {
  const book = bookByCode(ref.code, locale);
  if (!book) return null;
  return chapterHref({ slug: book.slug, number: ref.chapter, locale });
}

export function matchesReadingPlan(plan: ReadingPlan, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  const haystack = normalizeSearch(
    `${plan.id} ${plan.name.vi} ${plan.name.en} ${plan.tagline.vi} ${plan.tagline.en} ${plan.description.vi} ${plan.description.en}`,
  );
  return normalizedQuery.split(" ").every((term) => haystack.includes(term));
}
