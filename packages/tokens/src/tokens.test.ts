import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, test } from "vitest";
import {
  DEFAULT_FONT,
  DEFAULT_SCALE,
  DEFAULT_THEME,
  durMicro,
  durSheet,
  durSurface,
  easeQuietBezier,
  getReadingFont,
  getReadingScale,
  MOTION,
  parseReadingFont,
  parseReadingScale,
  parseThemeMode,
  RADII,
  READING_FONTS,
  READING_SCALES,
  resolveTheme,
  resolveThemePalette,
  SCALE_OPTIONS,
  SEMANTIC_COLOR_KEYS,
  SPACING,
  THEME_COLOR_DARK,
  THEME_COLOR_LIGHT,
  THEME_OPTIONS,
  THEME_PALETTES,
  type ConcreteThemeId,
} from "./index";

const HEX_COLOR_RE = /^#[0-9a-f]{6}$/u;

function resolveWebAppCssPath(): string {
  const repoRoot = resolve(import.meta.dirname, "..", "..", "..");
  const candidates = [join(repoRoot, "apps", "web", "src", "app.css"), join(repoRoot, "src", "app.css")];
  const found = candidates.find((p) => existsSync(p));
  if (!found) {
    throw new Error(`Could not locate web app.css in any of: ${candidates.join(", ")}`);
  }
  return found;
}

/** Extracts `--var: value;` declarations from a CSS rule body. */
function parseCssVars(body: string): Record<string, string> {
  const vars: Record<string, string> = {};
  for (const match of body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/giu)) {
    vars[match[1].trim()] = match[2].trim();
  }
  return vars;
}

/** Strips block comments so selector matching is unaffected by prose comments. */
function stripCssComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//gu, "");
}

/** Finds the declaration body of a CSS block whose selector header matches `selectorPattern`. */
function extractCssBlockVars(css: string, selectorPattern: RegExp): Record<string, string> {
  const cleaned = stripCssComments(css);
  const match = selectorPattern.exec(cleaned);
  if (!match) {
    throw new Error(`Missing CSS block matching ${selectorPattern}`);
  }
  const openBrace = cleaned.indexOf("{", match.index + match[0].length - 1);
  if (openBrace < 0) throw new Error(`Malformed CSS block matching ${selectorPattern}`);

  let depth = 0;
  let endBrace = -1;
  for (let i = openBrace; i < cleaned.length; i++) {
    if (cleaned[i] === "{") depth++;
    else if (cleaned[i] === "}") {
      depth--;
      if (depth === 0) {
        endBrace = i;
        break;
      }
    }
  }
  if (endBrace < 0) throw new Error(`Unclosed CSS block matching ${selectorPattern}`);
  return parseCssVars(cleaned.slice(openBrace + 1, endBrace));
}

describe("@moingaymotdoan/tokens themes", () => {
  test("every theme resolves validly in both light and dark OS preference", () => {
    expect(THEME_OPTIONS.map((t) => t.id)).toEqual([
      "system",
      "light",
      "dark",
      "sepia",
      "mist",
      "lotus",
      "white",
    ]);
    expect(THEME_COLOR_LIGHT).toBe(THEME_PALETTES.light.paper);
    expect(THEME_COLOR_DARK).toBe(THEME_PALETTES.dark.paper);

    for (const option of THEME_OPTIONS) {
      for (const systemDark of [false, true]) {
        const palette = resolveThemePalette(option.id, systemDark);
        expect(palette.scheme).toBe(resolveTheme(option.id, systemDark));
        expect(palette.statusBarStyle).toBe(palette.scheme === "dark" ? "light" : "dark");
        for (const key of SEMANTIC_COLOR_KEYS) {
          expect(palette[key], `${option.id}.${key}`).toMatch(HEX_COLOR_RE);
        }
      }
    }

    expect(resolveThemePalette("system", false)).toBe(THEME_PALETTES.light);
    expect(resolveThemePalette("system", true)).toBe(THEME_PALETTES.dark);
    expect(resolveThemePalette("sepia", true)).toBe(THEME_PALETTES.sepia);
    expect(resolveThemePalette("dark", false)).toBe(THEME_PALETTES.dark);
  });

  test("parseThemeMode validates known modes and falls back to DEFAULT_THEME", () => {
    for (const opt of THEME_OPTIONS) {
      expect(parseThemeMode(opt.id)).toBe(opt.id);
    }
    expect(parseThemeMode("unknown")).toBe(DEFAULT_THEME);
    expect(parseThemeMode(null)).toBe(DEFAULT_THEME);
    expect(parseThemeMode(undefined)).toBe(DEFAULT_THEME);
  });

  test("CSS parity: every semantic color in web app.css matches themes.ts hex-for-hex", () => {
    const css = readFileSync(resolveWebAppCssPath(), "utf8");

    const themeBlocks: readonly { id: ConcreteThemeId; label: string; pattern: RegExp }[] = [
      { id: "light", label: ":root, [data-swatch='light']", pattern: /:root\s*,\s*\[data-swatch="light"\]\s*\{/u },
      {
        id: "dark",
        label: ":root[data-theme='dark'], [data-swatch='dark']",
        pattern: /:root\[data-theme="dark"\]\s*,\s*\[data-swatch="dark"\]\s*\{/u,
      },
      {
        id: "dark",
        label: "@media (prefers-color-scheme: dark) :root:not([data-theme])",
        pattern: /:root:not\(\[data-theme\]\)\s*\{/u,
      },
      {
        id: "sepia",
        label: ":root[data-theme='sepia'], [data-swatch='sepia']",
        pattern: /:root\[data-theme="sepia"\]\s*,\s*\[data-swatch="sepia"\]\s*\{/u,
      },
      {
        id: "mist",
        label: ":root[data-theme='mist'], [data-swatch='mist']",
        pattern: /:root\[data-theme="mist"\]\s*,\s*\[data-swatch="mist"\]\s*\{/u,
      },
      {
        id: "lotus",
        label: ":root[data-theme='lotus'], [data-swatch='lotus']",
        pattern: /:root\[data-theme="lotus"\]\s*,\s*\[data-swatch="lotus"\]\s*\{/u,
      },
      {
        id: "white",
        label: ":root[data-theme='white'], [data-swatch='white']",
        pattern: /:root\[data-theme="white"\]\s*,\s*\[data-swatch="white"\]\s*\{/u,
      },
    ];

    for (const block of themeBlocks) {
      const vars = extractCssBlockVars(css, block.pattern);
      const palette = THEME_PALETTES[block.id];
      for (const key of SEMANTIC_COLOR_KEYS) {
        expect(vars[`--${key}`], `${block.label} --${key}`).toBe(palette[key]);
      }
    }

    // Also verify motion & default reading font tokens in `:root` match `motion.ts` and `typography.ts`.
    const rootVars = extractCssBlockVars(css, /:root\s*\{/u);
    expect(rootVars["--dur-micro"]).toBe(`${durMicro}ms`);
    expect(rootVars["--dur-surface"]).toBe(`${durSurface}ms`);
    expect(rootVars["--dur-sheet"]).toBe(`${durSheet}ms`);
    expect(rootVars["--ease-quiet"]).toBe(MOTION.easeQuietCss);
    expect(rootVars["--reading-font"]).toBe(getReadingFont(DEFAULT_FONT).cssFamily);

    // Verify every non-default reading font selector in app.css matches typography.ts.
    for (const font of READING_FONTS) {
      if (font.id === DEFAULT_FONT) continue;
      const fontVars = extractCssBlockVars(css, new RegExp(`:root\\[data-font="${font.id}"\\]\\s*\\{`, "u"));
      expect(fontVars["--reading-font"], `[data-font="${font.id}"]`).toBe(font.cssFamily);
    }
  });
});

describe("@moingaymotdoan/tokens typography & motion", () => {
  test("reading fonts cover all 6 Vietnamese fonts with valid native mappings and URLs", () => {
    expect(READING_FONTS.map((f) => f.id)).toEqual([
      "source-serif",
      "literata",
      "lora",
      "newsreader",
      "be-vietnam",
      "lexend",
    ]);
    for (const font of READING_FONTS) {
      expect(getReadingFont(font.id)).toBe(font);
      expect(parseReadingFont(font.id)).toBe(font.id);
      expect(font.nativeFamily.regular.length).toBeGreaterThan(0);
      expect(font.nativeFamily.italic.length).toBeGreaterThan(0);
      expect(font.nativeFamily.semibold.length).toBeGreaterThan(0);
      if (font.stylesheetUrl !== null) {
        expect(font.stylesheetUrl.startsWith("https://fonts.googleapis.com/css2?")).toBe(true);
      }
    }
    expect(parseReadingFont("invalid")).toBe(DEFAULT_FONT);
    expect(parseReadingFont(null)).toBe(DEFAULT_FONT);
  });

  test("reading scales increase monotonically across sm, md, lg", () => {
    expect(SCALE_OPTIONS.map((s) => s.id)).toEqual(["sm", "md", "lg"]);
    expect(READING_SCALES.sm.fontSize).toBeLessThan(READING_SCALES.md.fontSize);
    expect(READING_SCALES.md.fontSize).toBeLessThan(READING_SCALES.lg.fontSize);
    expect(READING_SCALES.sm.lineHeight).toBeLessThan(READING_SCALES.md.lineHeight);
    expect(READING_SCALES.md.lineHeight).toBeLessThan(READING_SCALES.lg.lineHeight);
    expect(READING_SCALES.sm.headingScale).toBeLessThan(READING_SCALES.md.headingScale);
    expect(READING_SCALES.md.headingScale).toBeLessThan(READING_SCALES.lg.headingScale);
    expect(getReadingScale("md")).toBe(READING_SCALES.md);
    expect(parseReadingScale("sm")).toBe("sm");
    expect(parseReadingScale("lg")).toBe("lg");
    expect(parseReadingScale("xl")).toBe(DEFAULT_SCALE);
  });

  test("motion, radii, and spacing tokens match quiet design defaults", () => {
    expect(durMicro).toBe(160);
    expect(durSurface).toBe(240);
    expect(durSheet).toBe(340);
    expect(easeQuietBezier).toEqual([0.22, 1, 0.36, 1]);
    expect(RADII.pill).toBe(9999);
    expect(SPACING.touchMin).toBeGreaterThanOrEqual(44);
  });
});
