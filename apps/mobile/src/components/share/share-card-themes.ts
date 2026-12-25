import { bookByCode } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import {
  CARD_VERSES,
  cardVerse,
  SHARE_TEMPLATES,
  type ShareTemplate,
} from "@moingaymotdoan/core/streak";

export type ShareSize = "post" | "story";

export const SITE_HOST = "moingaymotdoan.xyz";

export const SHARE_DIMENSIONS: Readonly<
  Record<ShareSize, { width: number; height: number; baseWidth: number; baseHeight: number }>
> = {
  post: { width: 1080, height: 1350, baseWidth: 360, baseHeight: 450 },
  story: { width: 1080, height: 1920, baseWidth: 360, baseHeight: 640 },
};

export type ShareCardLayoutKind =
  | "paper"
  | "night"
  | "moss"
  | "manuscript"
  | "dawn"
  | "editorial"
  | "postcard"
  | "celestial"
  | "terracotta"
  | "journal"
  | "monochrome";

export type ShareTemplateArtSpec = {
  readonly id: ShareTemplate;
  readonly layout: ShareCardLayoutKind;
  readonly isDark: boolean;
  readonly bg: string;
  readonly bgMid?: string;
  readonly bgEnd?: string;
  readonly surface: string;
  readonly ink: string;
  readonly muted: string;
  readonly accent: string;
  readonly secondaryAccent: string;
  readonly rule: string;
  readonly medallionBg: string;
  readonly dotOff: string;
  readonly ringGap: string;
  readonly avatarFill: string;
  readonly footerDate: string;
  readonly footerHost: string;
};

/**
 * Exhaustive visual art palette for all 11 share-card templates matching `apps/web/src/lib/share-card.ts`.
 * `Record<ShareTemplate, ...>` ensures TypeScript fails compilation if a template is ever omitted.
 */
export const SHARE_TEMPLATE_SPECS = {
  paper: {
    id: "paper",
    layout: "paper",
    isDark: false,
    bg: "#f4f3ee",
    surface: "#fbfaf6",
    ink: "#2b2e2a",
    muted: "#636a62",
    accent: "#4d7059",
    secondaryAccent: "#4d7059",
    rule: "#e2e1d9",
    medallionBg: "#eee5c8",
    dotOff: "#e2e1d9",
    ringGap: "#f4f3ee",
    avatarFill: "#e3ebe2",
    footerDate: "#636a62",
    footerHost: "#4d7059",
  },
  night: {
    id: "night",
    layout: "night",
    isDark: true,
    bg: "#171d19",
    bgMid: "#121714",
    bgEnd: "#0d110f",
    surface: "#232c26",
    ink: "#f4efe4",
    muted: "#c7ccc4",
    accent: "#e0b553",
    secondaryAccent: "#e6bd5c",
    rule: "rgba(224, 181, 83, 0.28)",
    medallionBg: "#f6ecd4",
    dotOff: "rgba(240, 236, 226, 0.16)",
    ringGap: "#141916",
    avatarFill: "#232c26",
    footerDate: "#8f998f",
    footerHost: "#e0b553",
  },
  moss: {
    id: "moss",
    layout: "moss",
    isDark: true,
    bg: "#355341",
    bgMid: "#284133",
    bgEnd: "#1e3227",
    surface: "rgba(244, 242, 235, 0.09)",
    ink: "#f7f4ec",
    muted: "#dce6dd",
    accent: "#e6c87a",
    secondaryAccent: "#e6c87a",
    rule: "rgba(230, 200, 122, 0.28)",
    medallionBg: "#f4efe2",
    dotOff: "rgba(244, 242, 235, 0.2)",
    ringGap: "#2c4637",
    avatarFill: "#3d5e4b",
    footerDate: "#b4c6b7",
    footerHost: "#e6c87a",
  },
  manuscript: {
    id: "manuscript",
    layout: "manuscript",
    isDark: false,
    bg: "#f6f0e2",
    surface: "#ede3ca",
    ink: "#2b2e2a",
    muted: "#4d554d",
    accent: "#8b6f26",
    secondaryAccent: "#4d7059",
    rule: "#d9ceb6",
    medallionBg: "#ede3ca",
    dotOff: "#efe7d4",
    ringGap: "#f6f0e2",
    avatarFill: "#e9e0ca",
    footerDate: "#636a62",
    footerHost: "#4d7059",
  },
  dawn: {
    id: "dawn",
    layout: "dawn",
    isDark: false,
    bg: "#f5e2c6",
    bgMid: "#f4efe2",
    bgEnd: "#dde8df",
    surface: "#fbfaf6",
    ink: "#2b2e2a",
    muted: "#536056",
    accent: "#355240",
    secondaryAccent: "#c9962f",
    rule: "#e3decb",
    medallionBg: "#f8e9c8",
    dotOff: "#e5e3da",
    ringGap: "#f5e7d2",
    avatarFill: "#fbfaf6",
    footerDate: "#536056",
    footerHost: "#355240",
  },
  editorial: {
    id: "editorial",
    layout: "editorial",
    isDark: false,
    bg: "#fbfaf6",
    bgEnd: "#e8ece4",
    surface: "#e8ece4",
    ink: "#1f241f",
    muted: "#636a62",
    accent: "#4d7059",
    secondaryAccent: "#4d7059",
    rule: "#d5dcd0",
    medallionBg: "#eee5c8",
    dotOff: "#e2e4db",
    ringGap: "#fbfaf6",
    avatarFill: "#e3ebe2",
    footerDate: "#636a62",
    footerHost: "#4d7059",
  },
  postcard: {
    id: "postcard",
    layout: "postcard",
    isDark: false,
    bg: "#e6e0d4",
    surface: "#ffffff",
    ink: "#2b2e2a",
    muted: "#8a8275",
    accent: "#8e4a31",
    secondaryAccent: "#8e4a31",
    rule: "#ded7c8",
    medallionBg: "#f5ecd8",
    dotOff: "#faf7f1",
    ringGap: "#ffffff",
    avatarFill: "#f5ece6",
    footerDate: "#8a8275",
    footerHost: "#6c655a",
  },
  celestial: {
    id: "celestial",
    layout: "celestial",
    isDark: true,
    bg: "#101a2e",
    bgMid: "#192947",
    bgEnd: "#0d1526",
    surface: "#223457",
    ink: "#f7f4eb",
    muted: "#c3d2e8",
    accent: "#ebd082",
    secondaryAccent: "#ebd082",
    rule: "rgba(235, 208, 130, 0.3)",
    medallionBg: "#f5ecd6",
    dotOff: "rgba(195, 210, 232, 0.25)",
    ringGap: "#142038",
    avatarFill: "#223457",
    footerDate: "#91a6c7",
    footerHost: "#ebd082",
  },
  terracotta: {
    id: "terracotta",
    layout: "terracotta",
    isDark: true,
    bg: "#b66749",
    bgEnd: "#8e472f",
    surface: "#f7f1e6",
    ink: "#39221a",
    muted: "#7d4530",
    accent: "#a6583d",
    secondaryAccent: "#f4d594",
    rule: "#e5d9c7",
    medallionBg: "#f0dfc1",
    dotOff: "#e5d9c7",
    ringGap: "#f7f1e6",
    avatarFill: "#efe2cf",
    footerDate: "#ebd2c4",
    footerHost: "#f4d594",
  },
  journal: {
    id: "journal",
    layout: "journal",
    isDark: false,
    bg: "#faf7ef",
    surface: "#edf2ea",
    ink: "#242824",
    muted: "#5c635b",
    accent: "#4d7059",
    secondaryAccent: "#f2e3b0",
    rule: "#d3dfd0",
    medallionBg: "#ffffff",
    dotOff: "#ffffff",
    ringGap: "#faf7ef",
    avatarFill: "#e3ebe2",
    footerDate: "#5c635b",
    footerHost: "#4d7059",
  },
  monochrome: {
    id: "monochrome",
    layout: "monochrome",
    isDark: false,
    bg: "#f7f7f4",
    surface: "#161716",
    ink: "#161716",
    muted: "#5c5f5a",
    accent: "#161716",
    secondaryAccent: "#161716",
    rule: "#161716",
    medallionBg: "#f7f7f4",
    dotOff: "#dcdcd5",
    ringGap: "#f7f7f4",
    avatarFill: "#e6e6e0",
    footerDate: "#161716",
    footerHost: "#161716",
  },
} as const satisfies Readonly<Record<ShareTemplate, ShareTemplateArtSpec>>;

/** Exhaustive lookup helper enforcing compile-time coverage of all `ShareTemplate` variants. */
export function getShareTemplateSpec(template: ShareTemplate): ShareTemplateArtSpec {
  switch (template) {
    case "paper":
      return SHARE_TEMPLATE_SPECS.paper;
    case "night":
      return SHARE_TEMPLATE_SPECS.night;
    case "moss":
      return SHARE_TEMPLATE_SPECS.moss;
    case "manuscript":
      return SHARE_TEMPLATE_SPECS.manuscript;
    case "dawn":
      return SHARE_TEMPLATE_SPECS.dawn;
    case "editorial":
      return SHARE_TEMPLATE_SPECS.editorial;
    case "postcard":
      return SHARE_TEMPLATE_SPECS.postcard;
    case "celestial":
      return SHARE_TEMPLATE_SPECS.celestial;
    case "terracotta":
      return SHARE_TEMPLATE_SPECS.terracotta;
    case "journal":
      return SHARE_TEMPLATE_SPECS.journal;
    case "monochrome":
      return SHARE_TEMPLATE_SPECS.monochrome;
    default: {
      const _exhaustive: never = template;
      return _exhaustive;
    }
  }
}

/** Deterministic celestial starfield coordinates matching `apps/web/src/lib/share-card.ts`. */
export const CELESTIAL_STARS: readonly (readonly [number, number, number, number, boolean])[] = [
  [0.11, 0.08, 2.2, 0.65, false],
  [0.24, 0.05, 5.5, 0.55, true],
  [0.37, 0.11, 1.8, 0.45, false],
  [0.64, 0.07, 2.4, 0.6, false],
  [0.78, 0.06, 6.0, 0.6, true],
  [0.89, 0.12, 2.0, 0.5, false],
  [0.08, 0.21, 5.0, 0.48, true],
  [0.17, 0.28, 2.0, 0.4, false],
  [0.84, 0.22, 2.4, 0.55, false],
  [0.92, 0.31, 5.2, 0.5, true],
  [0.12, 0.44, 2.0, 0.38, false],
  [0.88, 0.47, 2.2, 0.42, false],
  [0.07, 0.62, 1.8, 0.35, false],
  [0.93, 0.66, 2.0, 0.35, false],
  [0.14, 0.81, 4.8, 0.4, true],
  [0.86, 0.83, 2.2, 0.42, false],
  [0.21, 0.91, 1.8, 0.35, false],
  [0.79, 0.9, 5.0, 0.45, true],
];

/** Formats YYYY-MM-DD as DD.MM.YYYY for the share card footer. */
export function formatShareDate(dateKey: string): string {
  const parts = dateKey.split("-");
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}.${parts[1]}.${parts[0]}`;
}

/** Builds a clean PNG filename for `captureRef` / share sheet. */
export function shareCardFileName(days: number, template: ShareTemplate, size: ShareSize): string {
  const safeDays = Math.max(0, Math.floor(days));
  return `moingaymotdoan-${safeDays}-ngay-${template}-${size}`;
}

/** Wraps an index into `[0, CARD_VERSES.length - 1]`. */
export function stepCardVerseIndex(current: number, delta: number): number {
  const total = CARD_VERSES.length;
  return (((current + delta) % total) + total) % total;
}

/** Resolves any `CARD_VERSES` entry by index with localized book name matching `cardVerse`. */
export function getCardVerseByIndex(
  locale: Locale,
  index: number,
): { index: number; text: string; ref: string } {
  const safeIndex = stepCardVerseIndex(index, 0);
  const v = CARD_VERSES[safeIndex];
  const book =
    locale === "en" && v.code === "PSA" ? "Psalm" : (bookByCode(v.code, locale)?.name ?? v.code);
  return {
    index: safeIndex,
    text: v[locale],
    ref: `${book} ${v.chapter}:${v.verse}`,
  };
}

/** Finds the deterministic default verse index matching `cardVerse(locale, userId, dateKey)`. */
export function getDefaultCardVerseIndex(
  locale: Locale,
  userId: string | null,
  dateKey: string,
): number {
  const expected = cardVerse(locale, userId, dateKey);
  const idx = CARD_VERSES.findIndex((v) => v[locale] === expected.text);
  return idx >= 0 ? idx : 0;
}

/** Builds SVG polygon points for a 4-point star centered at `(cx, cy)`. */
export function fourPointStarPoints(cx: number, cy: number, outerR: number): string {
  const innerR = outerR * 0.34;
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    pts.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
  }
  return pts.join(" ");
}

/** Builds an SVG path for a cathedral arch box with semicircle crown and rounded bottom corners. */
export function archSvgPath(x: number, y: number, w: number, h: number, bottomR: number): string {
  const r = w / 2;
  const br = Math.min(bottomR, w / 2, Math.max(0, h - r));
  return [
    `M ${x} ${y + r}`,
    `A ${r} ${r} 0 0 1 ${x + w} ${y + r}`,
    `L ${x + w} ${y + h - br}`,
    `Q ${x + w} ${y + h} ${x + w - br} ${y + h}`,
    `L ${x + br} ${y + h}`,
    `Q ${x} ${y + h} ${x} ${y + h - br}`,
    "Z",
  ].join(" ");
}

/** All share template IDs in canonical display order from `@moingaymotdoan/core/streak`. */
export const ALL_SHARE_TEMPLATE_IDS: readonly ShareTemplate[] = SHARE_TEMPLATES.map((t) => t.id);
