import * as SystemUI from "expo-system-ui";
import { StatusBar } from "expo-status-bar";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useColorScheme } from "react-native";
import {
  DEFAULT_THEME,
  parseThemeMode,
  resolveThemePalette,
  THEME_PALETTES,
  type ThemeMode,
  type ThemePalette,
} from "@moingaymotdoan/tokens/themes";
import {
  DEFAULT_FONT,
  DEFAULT_SCALE,
  getReadingFont,
  getReadingScale,
  parseReadingFont,
  parseReadingScale,
  type ReadingFontId,
  type ReadingFontOption,
  type ReadingScale,
  type ReadingScaleSpec,
} from "@moingaymotdoan/tokens/typography";
import { readStorage, STORAGE_KEYS, writeStorage } from "../adapters/storage";

export type ThemeContextValue = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  palette: ThemePalette;
  /** Alias for `palette` for concise screen styling. */
  colors: ThemePalette;
  isDark: boolean;
  fontId: ReadingFontId;
  setFontId: (fontId: ReadingFontId) => void;
  font: ReadingFontOption;
  scale: ReadingScale;
  setScale: (scale: ReadingScale) => void;
  scaleSpec: ReadingScaleSpec;
};

const DEFAULT_VALUE: ThemeContextValue = {
  mode: DEFAULT_THEME,
  setMode: () => {},
  palette: THEME_PALETTES.light,
  colors: THEME_PALETTES.light,
  isDark: false,
  fontId: DEFAULT_FONT,
  setFontId: () => {},
  font: getReadingFont(DEFAULT_FONT),
  scale: DEFAULT_SCALE,
  setScale: () => {},
  scaleSpec: getReadingScale(DEFAULT_SCALE),
};

const ThemeContext = createContext<ThemeContextValue>(DEFAULT_VALUE);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>(() =>
    parseThemeMode(readStorage(STORAGE_KEYS.theme)),
  );
  const [fontId, setFontIdState] = useState<ReadingFontId>(() =>
    parseReadingFont(readStorage(STORAGE_KEYS.font)),
  );
  const [scale, setScaleState] = useState<ReadingScale>(() =>
    parseReadingScale(readStorage(STORAGE_KEYS.scale)),
  );

  const systemDark = systemScheme === "dark";
  const palette = useMemo(() => resolveThemePalette(mode, systemDark), [mode, systemDark]);
  const font = useMemo(() => getReadingFont(fontId), [fontId]);
  const scaleSpec = useMemo(() => getReadingScale(scale), [scale]);

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(palette.paper).catch(() => {});
  }, [palette.paper]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    writeStorage(STORAGE_KEYS.theme, next);
  }, []);

  const setFontId = useCallback((next: ReadingFontId) => {
    setFontIdState(next);
    writeStorage(STORAGE_KEYS.font, next);
  }, []);

  const setScale = useCallback((next: ReadingScale) => {
    setScaleState(next);
    writeStorage(STORAGE_KEYS.scale, next);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      setMode,
      palette,
      colors: palette,
      isDark: palette.scheme === "dark",
      fontId,
      setFontId,
      font,
      scale,
      setScale,
      scaleSpec,
    }),
    [mode, setMode, palette, fontId, setFontId, font, scale, setScale, scaleSpec],
  );

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={palette.statusBarStyle} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
