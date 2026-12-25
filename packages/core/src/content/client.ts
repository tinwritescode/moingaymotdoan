import type { Locale } from "../i18n/locale";
import type { MoodIndex, MoodView } from "../moods/types";
import type { KtddDataset, ThanhCaDataset, TinDieuDataset, TvchhDataset } from "../worship/types";
import type { ChapterView, Toc } from "./types";

export type WorshipDatasetName = "thanh-ca" | "tvchh" | "ktdd" | "tin-dieu";

/** The static JSON paths written at build time and served from the web origin (or CDN). */
export const dataUrl = {
  toc: (locale: Locale = "vi") => (locale === "en" ? "/data/en/toc.json" : "/data/toc.json"),
  chapter: (args: { slug: string; number: number; locale?: Locale }) =>
    args.locale === "en" ? `/data/en/${args.slug}/${args.number}.json` : `/data/${args.slug}/${args.number}.json`,
  moodIndex: (locale: Locale = "vi") => (locale === "en" ? "/data/en/moods.json" : "/data/cam-xuc.json"),
  mood: (slug: string, locale: Locale = "vi") =>
    locale === "en" ? `/data/en/moods/${slug}.json` : `/data/cam-xuc/${slug}.json`,
  worship: (name: WorshipDatasetName) => `/data/worship/${name}.json`,
};

export type ContentClientOptions = {
  /** Base origin (empty string for same-origin web requests, e.g. "https://moingaymotdoan.xyz" on mobile). */
  baseUrl?: string;
  fetchImpl?: typeof fetch;
};

export type ContentClient = {
  getToc(locale?: Locale): Promise<Toc>;
  getChapter(args: { slug: string; number: number; locale?: Locale }): Promise<ChapterView | null>;
  getMoodIndex(locale?: Locale): Promise<MoodIndex>;
  getMood(slug: string, locale?: Locale): Promise<MoodView | null>;
  getThanhCa(): Promise<ThanhCaDataset>;
  getTvchh(): Promise<TvchhDataset>;
  getKtdd(): Promise<KtddDataset>;
  getTinDieu(): Promise<TinDieuDataset>;
};

/** Platform-agnostic HTTP client for static content JSON endpoints (web browser, mobile online fallback, tests). */
export function createContentClient(options: ContentClientOptions = {}): ContentClient {
  const base = (options.baseUrl ?? "").trim().replace(/\/+$/u, "");
  const fetchFn = options.fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));

  async function fetchJson<T>(path: string): Promise<T | null> {
    const res = await fetchFn(`${base}${path}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  }

  return {
    async getToc(locale: Locale = "vi"): Promise<Toc> {
      const toc = await fetchJson<Toc>(dataUrl.toc(locale));
      if (!toc) throw new Error(locale === "en" ? "Could not load table of contents" : "Không tải được mục lục");
      return toc;
    },
    getChapter: (args) => fetchJson<ChapterView>(dataUrl.chapter(args)),
    async getMoodIndex(locale: Locale = "vi"): Promise<MoodIndex> {
      const index = await fetchJson<MoodIndex>(dataUrl.moodIndex(locale));
      if (!index) {
        throw new Error(
          locale === "en" ? "Could not load mood guides" : "Không tải được danh sách chuyên mục cảm xúc",
        );
      }
      return index;
    },
    getMood: (slug, locale = "vi") => fetchJson<MoodView>(dataUrl.mood(slug, locale)),
    async getThanhCa(): Promise<ThanhCaDataset> {
      const d = await fetchJson<ThanhCaDataset>(dataUrl.worship("thanh-ca"));
      if (!d) throw new Error("Không tải được dữ liệu Thánh ca");
      return d;
    },
    async getTvchh(): Promise<TvchhDataset> {
      const d = await fetchJson<TvchhDataset>(dataUrl.worship("tvchh"));
      if (!d) throw new Error("Không tải được dữ liệu Biệt thánh ca (TVCHH)");
      return d;
    },
    async getKtdd(): Promise<KtddDataset> {
      const d = await fetchJson<KtddDataset>(dataUrl.worship("ktdd"));
      if (!d) throw new Error("Không tải được dữ liệu Kinh Thánh đối đáp");
      return d;
    },
    async getTinDieu(): Promise<TinDieuDataset> {
      const d = await fetchJson<TinDieuDataset>(dataUrl.worship("tin-dieu"));
      if (!d) throw new Error("Không tải được dữ liệu Tín điều Các Sứ Đồ");
      return d;
    },
  };
}
