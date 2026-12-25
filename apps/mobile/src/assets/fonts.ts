import { BeVietnamPro_400Regular } from "@expo-google-fonts/be-vietnam-pro/400Regular";
import { BeVietnamPro_400Regular_Italic } from "@expo-google-fonts/be-vietnam-pro/400Regular_Italic";
import { BeVietnamPro_600SemiBold } from "@expo-google-fonts/be-vietnam-pro/600SemiBold";
import { BeVietnamPro_600SemiBold_Italic } from "@expo-google-fonts/be-vietnam-pro/600SemiBold_Italic";
import { Lexend_300Light } from "@expo-google-fonts/lexend/300Light";
import { Lexend_400Regular } from "@expo-google-fonts/lexend/400Regular";
import { Lexend_500Medium } from "@expo-google-fonts/lexend/500Medium";
import { Lexend_600SemiBold } from "@expo-google-fonts/lexend/600SemiBold";
import { Literata_400Regular } from "@expo-google-fonts/literata/400Regular";
import { Literata_400Regular_Italic } from "@expo-google-fonts/literata/400Regular_Italic";
import { Literata_600SemiBold } from "@expo-google-fonts/literata/600SemiBold";
import { Literata_600SemiBold_Italic } from "@expo-google-fonts/literata/600SemiBold_Italic";
import { Lora_400Regular } from "@expo-google-fonts/lora/400Regular";
import { Lora_400Regular_Italic } from "@expo-google-fonts/lora/400Regular_Italic";
import { Lora_600SemiBold } from "@expo-google-fonts/lora/600SemiBold";
import { Lora_600SemiBold_Italic } from "@expo-google-fonts/lora/600SemiBold_Italic";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_400Regular_Italic } from "@expo-google-fonts/newsreader/400Regular_Italic";
import { Newsreader_600SemiBold } from "@expo-google-fonts/newsreader/600SemiBold";
import { Newsreader_600SemiBold_Italic } from "@expo-google-fonts/newsreader/600SemiBold_Italic";
import { SourceSerif4_400Regular } from "@expo-google-fonts/source-serif-4/400Regular";
import { SourceSerif4_400Regular_Italic } from "@expo-google-fonts/source-serif-4/400Regular_Italic";
import { SourceSerif4_600SemiBold } from "@expo-google-fonts/source-serif-4/600SemiBold";
import { SourceSerif4_600SemiBold_Italic } from "@expo-google-fonts/source-serif-4/600SemiBold_Italic";
import * as Font from "expo-font";
import {
  getReadingFont,
  UI_FONT_FAMILIES,
  type NativeFontFamilies,
  type ReadingFontId,
} from "@moingaymotdoan/tokens/typography";

/**
 * Exact 24-weight Expo font asset map keyed by the native font names declared in
 * `@moingaymotdoan/tokens/typography` (`UI_FONT_FAMILIES` & `READING_FONTS`).
 * Subpath imports ensure Metro bundles only the 24 weights actually used (~15 MB smaller than barrel imports).
 */
export const MOBILE_FONT_MAP = {
  [UI_FONT_FAMILIES.native.light]: Lexend_300Light,
  [UI_FONT_FAMILIES.native.regular]: Lexend_400Regular,
  [UI_FONT_FAMILIES.native.medium]: Lexend_500Medium,
  [UI_FONT_FAMILIES.native.semibold]: Lexend_600SemiBold,

  SourceSerif4_400Regular,
  SourceSerif4_400Regular_Italic,
  SourceSerif4_600SemiBold,
  SourceSerif4_600SemiBold_Italic,

  Literata_400Regular,
  Literata_400Regular_Italic,
  Literata_600SemiBold,
  Literata_600SemiBold_Italic,

  Lora_400Regular,
  Lora_400Regular_Italic,
  Lora_600SemiBold,
  Lora_600SemiBold_Italic,

  Newsreader_400Regular,
  Newsreader_400Regular_Italic,
  Newsreader_600SemiBold,
  Newsreader_600SemiBold_Italic,

  BeVietnamPro_400Regular,
  BeVietnamPro_400Regular_Italic,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_600SemiBold_Italic,
} as const satisfies Record<string, Font.FontSource>;

let loadPromise: Promise<void> | null = null;

/** Loads all UI + 6 Vietnamese reading fonts once and caches the promise. */
export function loadMobileFonts(): Promise<void> {
  if (!loadPromise) {
    loadPromise = Font.loadAsync(MOBILE_FONT_MAP).catch(() => {
      // Allow system font fallback instead of blocking startup forever.
      loadPromise = null;
    });
  }
  return loadPromise;
}

export function readingFontFamilies(fontId: ReadingFontId): NativeFontFamilies {
  return getReadingFont(fontId).nativeFamily;
}
