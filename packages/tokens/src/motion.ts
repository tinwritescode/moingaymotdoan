/**
 * Quiet ("Tĩnh Lặng") motion, corner radius, and layout spacing tokens
 * shared across Web (`apps/web/src/app.css`) and Mobile (`apps/mobile`).
 */

export const easeQuietBezier = [0.22, 1, 0.36, 1] as const;

/** Milliseconds — mirrors `--dur-micro`, `--dur-surface`, `--dur-sheet` in `app.css`. */
export const durMicro = 160;
export const durSurface = 240;
export const durSheet = 340;

export const MOTION = {
  durMicro,
  durSurface,
  durSheet,
  durReveal: 380,
  durBarGrow: 520,
  easeQuietBezier,
  easeQuietCss: `cubic-bezier(${easeQuietBezier.join(", ")})`,
} as const;

/** Pixel corner radii matching Tailwind classes used across cards, sheets, and pills. */
export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 9999,
} as const;

/** Pixel layout & spacing rhythm constants. */
export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  pageGutter: 20,
  /** Matches Web reader column `max-w-[38rem]` (608px at 16px root). */
  readerMaxWidth: 608,
  /** Minimum accessible touch target (`min-h-11` / iOS HIG & Material). */
  touchMin: 44,
} as const;
