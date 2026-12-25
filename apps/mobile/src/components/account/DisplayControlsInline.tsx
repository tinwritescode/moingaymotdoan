import * as Haptics from "expo-haptics";
import { Check, Monitor } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { THEME_OPTIONS, THEME_PALETTES, type ThemeMode } from "@moingaymotdoan/tokens/themes";
import {
  READING_FONTS,
  SCALE_OPTIONS,
  UI_FONT_FAMILIES,
} from "@moingaymotdoan/tokens/typography";
import { useLocale, useTheme } from "../../providers";

/**
 * Embedded Display controls (live verse preview, 7 Quiet themes, 3 scales, 6 Vietnamese fonts)
 * rendered inline on the Settings screen.
 */
export function DisplayControlsInline() {
  const { palette, mode, setMode, fontId, setFontId, font, scale, setScale, scaleSpec } =
    useTheme();
  const { t } = useLocale();

  const renderSwatchCircle = (id: ThemeMode) => {
    if (id === "system") {
      return (
        <View style={[styles.swatchCircle, styles.systemSwatch, { borderColor: palette.rule }]}>
          <View style={[styles.halfSwatch, { backgroundColor: THEME_PALETTES.light.paper }]} />
          <View style={[styles.halfSwatch, { backgroundColor: THEME_PALETTES.dark.paper }]} />
          <View style={styles.systemIconWrap}>
            <Monitor size={12} color={palette.accent} />
          </View>
        </View>
      );
    }
    const p = THEME_PALETTES[id];
    return (
      <View style={[styles.swatchCircle, { backgroundColor: p.paper, borderColor: p.rule }]}>
        <View style={[styles.swatchAccentDot, { backgroundColor: p.accent }]} />
      </View>
    );
  };

  return (
    <View style={styles.root}>
      {/* Live verse preview */}
      <View
        style={[
          styles.previewBox,
          { backgroundColor: palette.paper, borderColor: palette.rule },
        ]}
      >
        <Text style={[styles.sectionLabel, { color: palette.muted }]}>
          {t.display.previewLabel}
        </Text>
        <Text
          style={{
            fontFamily: font.nativeFamily.regular,
            fontSize: scaleSpec.fontSize,
            lineHeight: scaleSpec.lineHeight,
            color: palette.ink,
            marginTop: SPACING.xs,
          }}
        >
          {t.display.previewVerse}
        </Text>
      </View>

      {/* 7 Quiet themes */}
      <Text style={[styles.groupTitle, { color: palette.muted }]}>{t.display.colorMode}</Text>
      <View style={styles.themeGrid}>
        {THEME_OPTIONS.map((option) => {
          const active = mode === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => {
                void Haptics.selectionAsync().catch(() => {});
                setMode(option.id);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.themeChip,
                {
                  backgroundColor: active ? palette.side : palette.paper,
                  borderColor: active ? palette.accent : palette.rule,
                },
              ]}
            >
              {renderSwatchCircle(option.id)}
              <Text
                numberOfLines={1}
                style={[
                  styles.themeLabel,
                  {
                    color: active ? palette.accent : palette.ink,
                    fontFamily: active
                      ? UI_FONT_FAMILIES.native.semibold
                      : UI_FONT_FAMILIES.native.regular,
                  },
                ]}
              >
                {t.display.themes[option.id]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 3 reading scales */}
      <Text style={[styles.groupTitle, { color: palette.muted }]}>{t.display.readingSize}</Text>
      <View style={styles.scaleRow}>
        {SCALE_OPTIONS.map((option) => {
          const active = scale === option.id;
          return (
            <Pressable
              key={option.id}
              onPress={() => {
                void Haptics.selectionAsync().catch(() => {});
                setScale(option.id);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.scaleBtn,
                {
                  backgroundColor: active ? palette.side : palette.paper,
                  borderColor: active ? palette.accent : palette.rule,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: font.nativeFamily.semibold,
                  fontSize: option.id === "sm" ? 15 : option.id === "md" ? 18 : 21,
                  color: active ? palette.accent : palette.ink,
                }}
              >
                Aa
              </Text>
              <Text
                style={[styles.scaleLabel, { color: active ? palette.accent : palette.muted }]}
              >
                {t.display.scales[option.id]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* 6 reading fonts */}
      <Text style={[styles.groupTitle, { color: palette.muted }]}>{t.display.readingFont}</Text>
      <View style={styles.fontList}>
        {READING_FONTS.map((item) => {
          const active = fontId === item.id;
          const localized = t.display.fonts[item.id];
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                void Haptics.selectionAsync().catch(() => {});
                setFontId(item.id);
              }}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              style={[
                styles.fontRow,
                {
                  backgroundColor: active ? palette.side : palette.paper,
                  borderColor: active ? palette.accent : palette.rule,
                },
              ]}
            >
              <View style={styles.fontRowText}>
                <View style={styles.fontNameLine}>
                  <Text
                    style={{
                      fontFamily: item.nativeFamily.semibold,
                      fontSize: 16,
                      color: active ? palette.accent : palette.ink,
                    }}
                  >
                    {item.name}
                  </Text>
                  <Text style={[styles.fontTag, { color: palette.muted }]}>{localized.tag}</Text>
                </View>
                <Text style={[styles.fontDesc, { color: palette.muted }]}>
                  {localized.description}
                </Text>
              </View>
              {active ? <Check size={18} color={palette.accent} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: SPACING.xs,
  },
  previewBox: {
    borderRadius: RADII.md,
    borderWidth: 1,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  sectionLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 11,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  groupTitle: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    marginTop: SPACING.xs,
    marginBottom: SPACING.xxs,
  },
  themeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  themeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    minHeight: SPACING.touchMin,
    borderRadius: RADII.md,
    borderWidth: 1,
  },
  swatchCircle: {
    width: 22,
    height: 22,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  systemSwatch: {
    flexDirection: "row",
  },
  halfSwatch: {
    flex: 1,
    height: "100%",
  },
  systemIconWrap: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  swatchAccentDot: {
    width: 8,
    height: 8,
    borderRadius: RADII.pill,
  },
  themeLabel: {
    fontSize: 13,
  },
  scaleRow: {
    flexDirection: "row",
    gap: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  scaleBtn: {
    flex: 1,
    minHeight: 54,
    borderRadius: RADII.md,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    paddingVertical: SPACING.xs,
  },
  scaleLabel: {
    fontFamily: UI_FONT_FAMILIES.native.medium,
    fontSize: 12,
  },
  fontList: {
    gap: SPACING.xs,
  },
  fontRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    padding: SPACING.sm,
    borderRadius: RADII.md,
    borderWidth: 1,
    minHeight: SPACING.touchMin,
  },
  fontRowText: {
    flex: 1,
    gap: 2,
  },
  fontNameLine: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    gap: SPACING.xs,
  },
  fontTag: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 11,
  },
  fontDesc: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    lineHeight: 17,
  },
});
