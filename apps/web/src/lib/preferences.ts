import {
  DEFAULT_FONT,
  DEFAULT_SCALE,
  DEFAULT_THEME,
  FONT_STORAGE_KEY,
  getReadingFont,
  parseReadingFont,
  parseReadingScale,
  parseThemeMode,
  READING_FONTS,
  resolveTheme,
  SCALE_OPTIONS,
  SCALE_STORAGE_KEY,
  THEME_COLOR_DARK,
  THEME_COLOR_LIGHT,
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  type ReadingFontId,
  type ReadingFontOption,
  type ReadingScale,
  type ResolvedTheme,
  type ThemeMode,
  type ThemeOption,
} from "@moingaymotdoan/tokens";

export {
  DEFAULT_FONT,
  DEFAULT_SCALE,
  DEFAULT_THEME,
  FONT_STORAGE_KEY,
  getReadingFont,
  parseReadingFont,
  parseReadingScale,
  parseThemeMode,
  READING_FONTS,
  resolveTheme,
  SCALE_OPTIONS,
  SCALE_STORAGE_KEY,
  THEME_COLOR_DARK,
  THEME_COLOR_LIGHT,
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  type ReadingFontId,
  type ReadingFontOption,
  type ReadingScale,
  type ResolvedTheme,
  type ThemeMode,
};

/** Height (px) of the home page's Continue reading card on its last settled render; absent when it had none. */
export const CONTINUE_HEIGHT_STORAGE_KEY = "kt:continue-height:v1";

const THEME_BY_ID = new Map<string, ThemeOption>(THEME_OPTIONS.map((o) => [o.id, o]));

export function ensureFontStylesheet(id: ReadingFontId): void {
  if (typeof document === "undefined") return;
  const font = getReadingFont(id);
  if (!font.stylesheetUrl) return;
  if (document.head.querySelector(`link[data-kt-font="${id}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.crossOrigin = "";
  link.dataset.ktFont = id;
  link.href = font.stylesheetUrl;
  document.head.appendChild(link);
}

export function preloadAllReadingFonts(): void {
  for (const font of READING_FONTS) {
    if (font.stylesheetUrl) ensureFontStylesheet(font.id);
  }
}

export function applyThemeToDom(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (mode === "system") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = mode;
  }

  const existing = document.head.querySelector('meta[data-kt-theme-color="override"]');
  const color = THEME_BY_ID.get(mode)?.color;
  if (!color) {
    existing?.remove();
    return;
  }
  const meta = existing instanceof HTMLMetaElement ? existing : document.createElement("meta");
  if (!existing) {
    meta.name = "theme-color";
    meta.dataset.ktThemeColor = "override";
    // Browsers use the first matching theme-color, so go ahead of the system ones in Document.tsx.
    document.head.insertBefore(meta, document.head.querySelector('meta[name="theme-color"]'));
  }
  meta.content = color;
}

export function applyFontToDom(id: ReadingFontId): void {
  if (typeof document === "undefined") return;
  ensureFontStylesheet(id);
  const root = document.documentElement;
  if (id === DEFAULT_FONT) {
    delete root.dataset.font;
  } else {
    root.dataset.font = id;
  }
}

/**
 * Script khởi tạo sớm đặt trong `<head>` để áp dụng giao diện tối/sáng và phông chữ
 * ngay trước lần vẽ đầu tiên (không nháy giao diện). Tránh hoàn toàn ký tự `<`, `>`, `&`
 * để an toàn dù trình biên dịch SSR có escape text bên trong `<script>`.
 */
export function buildPrefsInitScript(): string {
  const fontUrls: Record<string, string> = {};
  const validFonts: Record<string, 1> = {};
  for (const font of READING_FONTS) {
    if (font.id === DEFAULT_FONT) continue;
    validFonts[font.id] = 1;
    if (font.stylesheetUrl) fontUrls[font.id] = font.stylesheetUrl;
  }
  const themeColors: Record<string, string> = {};
  for (const option of THEME_OPTIONS) {
    if (option.color) themeColors[option.id] = option.color;
  }
  const safeJson = (value: unknown) => JSON.stringify(value).replace(/&/g, "\\u0026");

  return [
    "try{",
    "var d=document.documentElement,h=document.head,l=localStorage;",
    `var t=l.getItem(${safeJson(THEME_STORAGE_KEY)}),tc=${safeJson(themeColors)};`,
    "if(tc.hasOwnProperty(t)){",
    "d.dataset.theme=t;",
    'var m=document.createElement("meta");',
    'm.name="theme-color";m.dataset.ktThemeColor="override";',
    "m.content=tc[t];",
    'h.insertBefore(m,h.querySelector("meta[name=theme-color]"));',
    "}",
    `var f=l.getItem(${safeJson(FONT_STORAGE_KEY)}),v=${safeJson(validFonts)},u=${safeJson(fontUrls)};`,
    "if(f){",
    "if(v[f]){",
    "d.dataset.font=f;",
    "if(u[f]){",
    'var k=document.createElement("link");',
    'k.rel="stylesheet";k.crossOrigin="";k.dataset.ktFont=f;k.href=u[f];',
    "h.appendChild(k);",
    "}",
    "}",
    "}",
    // The Continue reading card renders only after hydration (and the cloud fetch when signed in): hold its room.
    `var c=+l.getItem(${safeJson(CONTINUE_HEIGHT_STORAGE_KEY)});`,
    'if(c)d.style.setProperty("--kt-continue-h",c+"px");',
    "}catch{}",
  ].join("");
}

export const PREFS_INIT_SCRIPT = buildPrefsInitScript();
