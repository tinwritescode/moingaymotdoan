import type { Locale } from "@moingaymotdoan/core/i18n";
import {
  buildCreedSlides,
  buildHymnSlides,
  buildKtddSlides,
  resolveScriptureChapterHref,
  type Hymn,
  type KtddDataset,
  type ProgramItem,
  type ThanhCaDataset,
  type TinDieuDataset,
  type TvchhDataset,
  type WorshipSlide,
  type WorshipTab,
} from "@moingaymotdoan/core/worship";

export const WORSHIP_TAB_DEFAULT_COUNTS: Record<Exclude<WorshipTab, "chuong-trinh">, number> = {
  "thanh-ca": 903,
  tvchh: 387,
  "doi-dap": 100,
  "tin-dieu": 12,
};

export const LYRIC_FONT_SIZES = [
  { fontSize: 16, lineHeight: 28 },
  { fontSize: 19, lineHeight: 33 },
  { fontSize: 22, lineHeight: 39 },
  { fontSize: 26, lineHeight: 45 },
] as const;

export const DEFAULT_LYRIC_FONT_INDEX = 1;

export type WorshipDatasets = {
  thanhCa?: ThanhCaDataset;
  tvchh?: TvchhDataset;
  ktdd?: KtddDataset;
  tinDieu?: TinDieuDataset;
};

export type ChapterRouteParams = {
  book: string;
  chapter: string;
};

/**
 * Assembles a unified slide deck for a Worship Program (`Chương trình`) in exact item order,
 * reusing `buildHymnSlides`, `buildKtddSlides`, and `buildCreedSlides` from `@moingaymotdoan/core/worship`.
 */
export function assembleProgramSlides(
  items: readonly ProgramItem[],
  datasets: WorshipDatasets,
  labels: { leader: string; congregation: string },
): WorshipSlide[] {
  const deck: WorshipSlide[] = [];
  for (const item of items) {
    if (item.kind === "thanh-ca") {
      const song = datasets.thanhCa?.songs.find((s) => s.number === item.number);
      if (song) deck.push(...buildHymnSlides(song));
    } else if (item.kind === "tvchh") {
      const song = datasets.tvchh?.songs.find((s) => s.number === item.number);
      if (song) deck.push(...buildHymnSlides(song));
    } else if (item.kind === "doi-dap") {
      const reading = datasets.ktdd?.readings.find((r) => r.number === item.number);
      if (reading) deck.push(...buildKtddSlides(reading, labels));
    } else if (item.kind === "tin-dieu" && datasets.tinDieu) {
      deck.push(...buildCreedSlides(datasets.tinDieu));
    }
  }
  return deck;
}

/**
 * Parses a web chapter href returned by `resolveScriptureChapterHref` (e.g. `/khai-huyen/4` or `/en/revelation/4`)
 * into Expo Router `/chapter/[book]/[chapter]` params.
 */
export function parseScriptureHrefToChapterParams(href: string | null): ChapterRouteParams | null {
  if (!href) return null;
  const trimmed = href.trim().replace(/\/+$/u, "");
  const stripped = trimmed.startsWith("/en/") ? trimmed.slice(3) : trimmed;
  const match = /^\/([a-z0-9-]+)\/(\d+)$/u.exec(stripped);
  if (!match) return null;
  return { book: match[1], chapter: match[2] };
}

/** Resolves a Vietnamese scripture citation directly to Expo Router chapter params for the active locale. */
export function resolveScriptureChapterParams(
  citation: string,
  locale: Locale = "vi",
): ChapterRouteParams | null {
  return parseScriptureHrefToChapterParams(resolveScriptureChapterHref(citation, locale));
}

/** Computes responsive projection typography for a worship slide body (mirrors web `slideBodyClass`). */
export function slideBodyTypography(body: string): { fontSize: number; lineHeight: number } {
  const lines = body.split("\n").length;
  if (body.length > 320 || lines > 9) {
    return { fontSize: 19, lineHeight: 32 };
  }
  if (body.length > 160 || lines > 5) {
    return { fontSize: 23, lineHeight: 37 };
  }
  return { fontSize: 28, lineHeight: 43 };
}

/** Formats audio playback seconds as `m:ss`. */
export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = whole % 60;
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

/** Returns true when a hymn stanza label marks a chorus ("Điệp khúc"). */
export function isChorusStanza(label: string): boolean {
  return /điệp khúc/iu.test(label);
}

/** Counts Thánh Ca hymns per category Roman numeral. */
export function countThanhCaByCategory(songs: readonly Hymn[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const song of songs) {
    map.set(song.categoryRoman, (map.get(song.categoryRoman) ?? 0) + 1);
  }
  return map;
}
