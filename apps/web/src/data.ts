import { query } from "@solidjs/router";
import { createContentClient, dataUrl, type ChapterView, type Toc } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import type { MoodIndex, MoodView } from "@moingaymotdoan/core/moods";
import type { KtddDataset, ThanhCaDataset, TinDieuDataset, TvchhDataset } from "@moingaymotdoan/core/worship";

export { dataUrl, type Toc };

const browserClient = createContentClient();

export const getToc = query(async (locale: Locale = "vi"): Promise<Toc> => {
  if (import.meta.env.SSR) {
    return (await import("./content.server")).loadToc(locale);
  }
  return browserClient.getToc(locale);
}, "toc");

/** null: no such chapter, or not yet written in this locale. */
export const getChapter = query(
  async (slug: string, number: number, locale: Locale = "vi"): Promise<ChapterView | null> => {
    if (import.meta.env.SSR) {
      return (await import("./content.server")).loadChapter({ slug, number, locale });
    }
    return browserClient.getChapter({ slug, number, locale });
  },
  "chapter",
);

export const getMoodIndex = query(async (locale: Locale = "vi"): Promise<MoodIndex> => {
  if (import.meta.env.SSR) {
    return (await import("./content.server")).loadMoodIndex(locale);
  }
  return browserClient.getMoodIndex(locale);
}, "mood-index");

/** null: no mood guide with this slug. */
export const getMood = query(async (slug: string, locale: Locale = "vi"): Promise<MoodView | null> => {
  if (import.meta.env.SSR) {
    return (await import("./content.server")).loadMood(slug, locale);
  }
  return browserClient.getMood(slug, locale);
}, "mood");

export const getThanhCa = query(async (): Promise<ThanhCaDataset> => {
  if (import.meta.env.SSR) return (await import("./content.server")).loadThanhCa();
  return browserClient.getThanhCa();
}, "worship-thanh-ca");

export const getTvchh = query(async (): Promise<TvchhDataset> => {
  if (import.meta.env.SSR) return (await import("./content.server")).loadTvchh();
  return browserClient.getTvchh();
}, "worship-tvchh");

export const getKtdd = query(async (): Promise<KtddDataset> => {
  if (import.meta.env.SSR) return (await import("./content.server")).loadKtdd();
  return browserClient.getKtdd();
}, "worship-ktdd");

export const getTinDieu = query(async (): Promise<TinDieuDataset> => {
  if (import.meta.env.SSR) return (await import("./content.server")).loadTinDieu();
  return browserClient.getTinDieu();
}, "worship-tin-dieu");
