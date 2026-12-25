/**
 * Vietnamese-optimized reading typography tokens shared across Web and Mobile.
 * All 6 reading fonts render full stacked Vietnamese diacritics cleanly (regular, italic, semibold).
 */

export type ReadingFontId = "source-serif" | "literata" | "lora" | "newsreader" | "be-vietnam" | "lexend";
export type ReadingScale = "sm" | "md" | "lg";

export const FONT_STORAGE_KEY = "kt:reading-font:v1";
export const SCALE_STORAGE_KEY = "kt:reading-scale:v1";

export const DEFAULT_FONT: ReadingFontId = "source-serif";
export const DEFAULT_SCALE: ReadingScale = "md";

export type NativeFontFamilies = {
  readonly regular: string;
  readonly italic: string;
  readonly semibold: string;
  readonly semiboldItalic?: string;
};

export type ReadingFontOption = {
  readonly id: ReadingFontId;
  readonly name: string;
  readonly tag: string;
  readonly category: "serif" | "sans";
  readonly description: string;
  readonly cssFamily: string;
  /** Null when already loaded in web Document `<head>`. */
  readonly stylesheetUrl: string | null;
  /** React Native / Expo font family names matching `@expo-google-fonts/*` packages. */
  readonly nativeFamily: NativeFontFamilies;
};

/** UI sans / display font family mapping (Lexend) for React Native and Web. */
export const UI_FONT_FAMILIES = {
  cssFamily: '"Lexend", system-ui, sans-serif',
  native: {
    light: "Lexend_300Light",
    regular: "Lexend_400Regular",
    medium: "Lexend_500Medium",
    semibold: "Lexend_600SemiBold",
  },
} as const;

/**
 * Danh sách phông chữ chọn lọc cho việc đọc Kinh Thánh tiếng Việt:
 * tất cả đều hỗ trợ đầy đủ dấu tiếng Việt (kể cả chữ nghiêng và dấu chồng tầng).
 */
export const READING_FONTS = [
  {
    id: "source-serif",
    name: "Source Serif 4",
    tag: "Serif cổ điển",
    category: "serif",
    description: "Cân đối, sắc nét như bản in Kinh Thánh — mặc định của trang.",
    cssFamily: '"Source Serif 4", Georgia, serif',
    stylesheetUrl: null,
    nativeFamily: {
      regular: "SourceSerif4_400Regular",
      italic: "SourceSerif4_400Regular_Italic",
      semibold: "SourceSerif4_600SemiBold",
      semiboldItalic: "SourceSerif4_600SemiBold_Italic",
    },
  },
  {
    id: "literata",
    name: "Literata",
    tag: "Kiểu sách · Kindle",
    category: "serif",
    description: "Chế tác cho đọc sách dài trên màn hình (Google Play Books).",
    cssFamily: '"Literata", Georgia, serif',
    stylesheetUrl:
      "https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400;1,7..72,600&display=swap",
    nativeFamily: {
      regular: "Literata_400Regular",
      italic: "Literata_400Regular_Italic",
      semibold: "Literata_600SemiBold",
      semiboldItalic: "Literata_600SemiBold_Italic",
    },
  },
  {
    id: "lora",
    name: "Lora",
    tag: "Serif mềm mại",
    category: "serif",
    description: "Nét chữ ấm áp, uyển chuyển — hợp đọc Thi-thiên và suy ngẫm.",
    cssFamily: '"Lora", Georgia, serif',
    stylesheetUrl: "https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,600;1,400;1,600&display=swap",
    nativeFamily: {
      regular: "Lora_400Regular",
      italic: "Lora_400Regular_Italic",
      semibold: "Lora_600SemiBold",
      semiboldItalic: "Lora_600SemiBold_Italic",
    },
  },
  {
    id: "newsreader",
    name: "Newsreader",
    tag: "Serif thanh mảnh",
    category: "serif",
    description: "Thanh lịch kiểu ấn phẩm văn chương, thoáng mắt ở cỡ chữ lớn.",
    cssFamily: '"Newsreader", Georgia, serif',
    stylesheetUrl:
      "https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;1,6..72,400;1,6..72,600&display=swap",
    nativeFamily: {
      regular: "Newsreader_400Regular",
      italic: "Newsreader_400Regular_Italic",
      semibold: "Newsreader_600SemiBold",
      semiboldItalic: "Newsreader_600SemiBold_Italic",
    },
  },
  {
    id: "be-vietnam",
    name: "Be Vietnam Pro",
    tag: "Không chân · Thuần Việt",
    category: "sans",
    description: "Thiết kế riêng cho dấu tiếng Việt, hiện đại và rõ trên di động.",
    cssFamily: '"Be Vietnam Pro", system-ui, sans-serif',
    stylesheetUrl:
      "https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;1,400&display=swap",
    nativeFamily: {
      regular: "BeVietnamPro_400Regular",
      italic: "BeVietnamPro_400Regular_Italic",
      semibold: "BeVietnamPro_600SemiBold",
      semiboldItalic: "BeVietnamPro_600SemiBold_Italic",
    },
  },
  {
    id: "lexend",
    name: "Lexend",
    tag: "Không chân · Dễ đọc",
    category: "sans",
    description: "Giãn chữ thoáng, giúp giảm mỏi mắt khi đọc liên tục.",
    cssFamily: '"Lexend", system-ui, sans-serif',
    stylesheetUrl: null,
    nativeFamily: {
      // Lexend ships upright weights only; pair with `fontStyle: "italic"` when emphasis is needed.
      regular: "Lexend_400Regular",
      italic: "Lexend_400Regular",
      semibold: "Lexend_600SemiBold",
    },
  },
] as const satisfies readonly ReadingFontOption[];

export type ReadingScaleSpec = {
  readonly id: ReadingScale;
  readonly label: string;
  readonly sampleClass: string;
  readonly webClass: string;
  readonly previewClass: string;
  readonly fontSize: number;
  readonly lineHeight: number;
  readonly headingScale: number;
};

export const READING_SCALES = {
  sm: {
    id: "sm",
    label: "Nhỏ",
    sampleClass: "text-xs",
    webClass: "text-[1.08rem] leading-[1.85]",
    previewClass: "text-[0.94rem] leading-[1.7]",
    fontSize: 17,
    lineHeight: 31,
    headingScale: 0.92,
  },
  md: {
    id: "md",
    label: "Vừa",
    sampleClass: "text-sm",
    webClass: "text-[1.22rem] leading-[1.9]",
    previewClass: "text-[1.03rem] leading-[1.75]",
    fontSize: 19,
    lineHeight: 36,
    headingScale: 1,
  },
  lg: {
    id: "lg",
    label: "Lớn",
    sampleClass: "text-base",
    webClass: "text-[1.38rem] leading-[1.95]",
    previewClass: "text-[1.12rem] leading-[1.8]",
    fontSize: 22,
    lineHeight: 43,
    headingScale: 1.12,
  },
} as const satisfies Readonly<Record<ReadingScale, ReadingScaleSpec>>;

export const SCALE_OPTIONS: readonly ReadingScaleSpec[] = [
  READING_SCALES.sm,
  READING_SCALES.md,
  READING_SCALES.lg,
] as const;

const FONT_BY_ID = new Map<string, ReadingFontOption>(READING_FONTS.map((f) => [f.id, f]));

export function getReadingFont(id: ReadingFontId): ReadingFontOption {
  return FONT_BY_ID.get(id) ?? READING_FONTS[0];
}

export function parseReadingFont(raw: string | null | undefined): ReadingFontId {
  return (raw && FONT_BY_ID.get(raw)?.id) || DEFAULT_FONT;
}

export function parseReadingScale(raw: string | null | undefined): ReadingScale {
  if (raw === "sm" || raw === "md" || raw === "lg") return raw;
  return DEFAULT_SCALE;
}

export function getReadingScale(scale: ReadingScale): ReadingScaleSpec {
  return READING_SCALES[scale];
}
