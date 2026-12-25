import type { Locale } from "@moingaymotdoan/core/i18n";
import { createMoodCatalog, type MoodCatalog } from "@moingaymotdoan/core/moods";
import { getContent } from "../content";

export * from "@moingaymotdoan/core/moods";

const cached: Partial<Record<Locale, MoodCatalog>> = {};

export function getMoodCatalog(locale: Locale = "vi"): MoodCatalog {
  if (process.env.NODE_ENV !== "production") {
    return createMoodCatalog({ content: getContent(locale), locale });
  }
  cached[locale] ??= createMoodCatalog({ content: getContent(locale), locale });
  return cached[locale];
}
