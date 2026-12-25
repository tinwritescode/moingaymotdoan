import type { Toc } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import { getContent } from "../../../lib/content";
import { getMoodCatalog } from "../../../lib/moods";
import { loadKtdd, loadThanhCa, loadTinDieu, loadTvchh } from "../../../lib/worship";

// Server only: reads content/ + data/bible/ (vi) or content-en/ + data/bible-en/ (en) from disk.
export const loadToc = (locale: Locale = "vi"): Toc => ({ books: getContent(locale).toc() });
export const loadChapter = (args: { slug: string; number: number; locale?: Locale }) =>
  getContent(args.locale ?? "vi").chapter({ slug: args.slug, number: args.number });
export const loadMoodIndex = (locale: Locale = "vi") => getMoodCatalog(locale).index();
export const loadMood = (slug: string, locale: Locale = "vi") => getMoodCatalog(locale).mood(slug);
export { loadKtdd, loadThanhCa, loadTinDieu, loadTvchh };
