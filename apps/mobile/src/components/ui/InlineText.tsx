import type { Inline, Ref, RefPart } from "@moingaymotdoan/core/content";
import { Fragment } from "react";
import { Text, type StyleProp, type TextStyle } from "react-native";
import type { NativeFontFamilies } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";

export type InlineTextProps = {
  nodes: readonly Inline[];
  onPressRef?: (ref: Ref, groupParts: readonly RefPart[]) => void;
  onPressThap?: (reason: string) => void;
  style?: StyleProp<TextStyle>;
  /** Override base font size/line height (defaults to active `scaleSpec` reading typography). */
  compact?: boolean;
};

type RenderFlags = {
  bold: boolean;
  italic: boolean;
};

function resolveFontStyle(
  family: NativeFontFamilies,
  flags: RenderFlags,
): Pick<TextStyle, "fontFamily" | "fontStyle"> {
  if (flags.bold && flags.italic) {
    return family.semiboldItalic
      ? { fontFamily: family.semiboldItalic }
      : { fontFamily: family.semibold, fontStyle: "italic" };
  }
  if (flags.bold) {
    return { fontFamily: family.semibold };
  }
  if (flags.italic) {
    // Lexend ships upright weights only; pair with synthetic italic when regular === italic.
    return family.italic === family.regular
      ? { fontFamily: family.regular, fontStyle: "italic" }
      : { fontFamily: family.italic };
  }
  return { fontFamily: family.regular };
}

/**
 * Full React Native AST renderer for `@moingaymotdoan/core/content` `Inline[]`:
 * supports `text`, `strong`, `em`, low-confidence `thap` highlighting, and tappable `refs` citations.
 */
export function InlineText({
  nodes,
  onPressRef,
  onPressThap,
  style,
  compact = false,
}: InlineTextProps) {
  const { palette, font, scaleSpec } = useTheme();

  const renderNodes = (items: readonly Inline[], flags: RenderFlags, keyPrefix: string) =>
    items.map((node, index) => {
      const key = `${keyPrefix}-${index}`;
      switch (node.kind) {
        case "text":
          return (
            <Text key={key} style={resolveFontStyle(font.nativeFamily, flags)}>
              {node.text}
            </Text>
          );
        case "strong":
          return (
            <Fragment key={key}>
              {renderNodes(node.children, { ...flags, bold: true }, key)}
            </Fragment>
          );
        case "em":
          return (
            <Fragment key={key}>
              {renderNodes(node.children, { ...flags, italic: true }, key)}
            </Fragment>
          );
        case "thap":
          return (
            <Text
              key={key}
              onPress={onPressThap ? () => onPressThap(node.reason) : undefined}
              style={{ backgroundColor: palette.mark }}
            >
              {renderNodes(node.children, flags, key)}
            </Text>
          );
        case "refs":
          return (
            <Text key={key} style={{ color: palette.muted }}>
              {"("}
              {node.parts.map((part, partIndex) => (
                <Fragment key={`${key}-ref-${partIndex}`}>
                  {partIndex > 0 ? "; " : null}
                  {part.lead}
                  <Text
                    accessibilityRole="link"
                    onPress={onPressRef ? () => onPressRef(part.ref, node.parts) : undefined}
                    style={{
                      color: palette.accent,
                      textDecorationLine: "underline",
                      fontFamily: font.nativeFamily.semibold,
                    }}
                  >
                    {part.ref.label}
                  </Text>
                </Fragment>
              ))}
              {")"}
            </Text>
          );
        default: {
          const _exhaustive: never = node;
          return _exhaustive;
        }
      }
    });

  return (
    <Text
      style={[
        {
          fontFamily: font.nativeFamily.regular,
          fontSize: compact ? Math.max(14, scaleSpec.fontSize - 3) : scaleSpec.fontSize,
          lineHeight: compact ? Math.max(22, scaleSpec.lineHeight - 8) : scaleSpec.lineHeight,
          color: palette.ink,
        },
        style,
      ]}
    >
      {renderNodes(nodes, { bold: false, italic: false }, "n")}
    </Text>
  );
}
