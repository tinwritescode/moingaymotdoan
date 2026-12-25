/**
 * Single source of truth for all 7 Quiet ("Tĩnh Lặng") themes shared across Web and Mobile.
 * Every concrete palette mirrors the CSS custom properties declared in `apps/web/src/app.css`
 * (enforced by the CSS parity test in `tokens.test.ts`).
 */

export type ResolvedTheme = "light" | "dark";
export type StatusBarStyle = "dark" | "light";
export type ConcreteThemeId = "light" | "dark" | "sepia" | "mist" | "lotus" | "white";

export const SEMANTIC_COLOR_KEYS = [
  "paper",
  "ink",
  "muted",
  "accent",
  "rule",
  "card",
  "side",
  "mark",
  "cao",
  "vua",
  "thap",
] as const;

export type SemanticColorKey = (typeof SEMANTIC_COLOR_KEYS)[number];
export type ThemeColors = Readonly<Record<SemanticColorKey, string>>;

export type ThemePalette = ThemeColors & {
  readonly id: ConcreteThemeId;
  readonly scheme: ResolvedTheme;
  readonly statusBarStyle: StatusBarStyle;
};

export const THEME_PALETTES = {
  light: {
    id: "light",
    scheme: "light",
    statusBarStyle: "dark",
    paper: "#f4f3ee",
    ink: "#2b2e2a",
    muted: "#636a62",
    accent: "#4d7059",
    rule: "#e2e1d9",
    card: "#fbfaf6",
    side: "#e3ebe2",
    mark: "#eee5c8",
    cao: "#3d6d4d",
    vua: "#8b6f26",
    thap: "#a3443a",
  },
  dark: {
    id: "dark",
    scheme: "dark",
    statusBarStyle: "light",
    paper: "#111312",
    ink: "#d8ddd6",
    muted: "#8a938b",
    accent: "#8fbf9f",
    rule: "#262b27",
    card: "#191c1a",
    side: "#1f2b23",
    mark: "#443c1f",
    cao: "#8fbf9f",
    vua: "#e2c572",
    thap: "#eb8c81",
  },
  sepia: {
    id: "sepia",
    scheme: "light",
    statusBarStyle: "dark",
    paper: "#f3ead8",
    ink: "#3b2f22",
    muted: "#75664f",
    accent: "#8a5a2b",
    rule: "#e3d6bb",
    card: "#f9f2e3",
    side: "#eadcc0",
    mark: "#f0d995",
    cao: "#4f6b3a",
    vua: "#8b6416",
    thap: "#a23f2f",
  },
  mist: {
    id: "mist",
    scheme: "light",
    statusBarStyle: "dark",
    paper: "#eef1f4",
    ink: "#232a31",
    muted: "#5d6873",
    accent: "#3f6584",
    rule: "#dbe1e7",
    card: "#f7f9fb",
    side: "#dde7ef",
    mark: "#f1e6bd",
    cao: "#3e6b52",
    vua: "#87691f",
    thap: "#a5433b",
  },
  lotus: {
    id: "lotus",
    scheme: "light",
    statusBarStyle: "dark",
    paper: "#f8efee",
    ink: "#3a2a2c",
    muted: "#735e61",
    accent: "#a2475a",
    rule: "#ecdcdc",
    card: "#fdf7f6",
    side: "#f3e0e2",
    mark: "#f2e2b4",
    cao: "#4a6b4f",
    vua: "#87661c",
    thap: "#a8402f",
  },
  white: {
    id: "white",
    scheme: "light",
    statusBarStyle: "dark",
    paper: "#ffffff",
    ink: "#1c1d1c",
    muted: "#5b605b",
    accent: "#1f6a6a",
    rule: "#e6e6e3",
    card: "#fafaf8",
    side: "#e3f0ef",
    mark: "#fbeeb0",
    cao: "#2f6b48",
    vua: "#85661a",
    thap: "#a33a2f",
  },
} as const satisfies Readonly<Record<ConcreteThemeId, ThemePalette>>;

export const THEME_COLOR_LIGHT = THEME_PALETTES.light.paper;
export const THEME_COLOR_DARK = THEME_PALETTES.dark.paper;

export const THEME_STORAGE_KEY = "kt:theme:v1";

/**
 * Hệ thống theo máy; các bảng còn lại khai `scheme` (sáng/tối) và `color` (thẻ `theme-color`,
 * trùng `--paper` của bảng trong app.css).
 */
export const THEME_OPTIONS = [
  { id: "system", scheme: null, color: null },
  { id: "light", scheme: THEME_PALETTES.light.scheme, color: THEME_PALETTES.light.paper },
  { id: "dark", scheme: THEME_PALETTES.dark.scheme, color: THEME_PALETTES.dark.paper },
  { id: "sepia", scheme: THEME_PALETTES.sepia.scheme, color: THEME_PALETTES.sepia.paper },
  { id: "mist", scheme: THEME_PALETTES.mist.scheme, color: THEME_PALETTES.mist.paper },
  { id: "lotus", scheme: THEME_PALETTES.lotus.scheme, color: THEME_PALETTES.lotus.paper },
  { id: "white", scheme: THEME_PALETTES.white.scheme, color: THEME_PALETTES.white.paper },
] as const satisfies readonly { id: string; scheme: ResolvedTheme | null; color: string | null }[];

export type ThemeMode = (typeof THEME_OPTIONS)[number]["id"];
export type ThemeOption = (typeof THEME_OPTIONS)[number];

export const DEFAULT_THEME: ThemeMode = "system";

const THEME_BY_ID = new Map<string, ThemeOption>(THEME_OPTIONS.map((o) => [o.id, o]));

export function parseThemeMode(raw: string | null | undefined): ThemeMode {
  return (raw && THEME_BY_ID.get(raw)?.id) || DEFAULT_THEME;
}

export function resolveThemeId(mode: ThemeMode, systemDark: boolean): ConcreteThemeId {
  if (mode === "system") return systemDark ? "dark" : "light";
  return mode;
}

export function resolveTheme(mode: ThemeMode, systemDark: boolean): ResolvedTheme {
  return THEME_PALETTES[resolveThemeId(mode, systemDark)].scheme;
}

export function resolveThemePalette(mode: ThemeMode, systemDark: boolean): ThemePalette {
  return THEME_PALETTES[resolveThemeId(mode, systemDark)];
}
