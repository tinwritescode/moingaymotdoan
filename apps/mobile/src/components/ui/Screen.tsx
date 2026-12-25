import type { ReactNode } from "react";
import {
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { SPACING } from "@moingaymotdoan/tokens/motion";
import { useTheme } from "../../providers/ThemeProvider";

export type ScreenProps = {
  children: ReactNode;
  scroll?: boolean;
  /** Safe-area edges to apply (defaults to `["top", "left", "right"]` for tabbed screens). */
  edges?: readonly Edge[];
  /** Constrains horizontal reading width to `SPACING.readerMaxWidth` on tablets. */
  constrainWidth?: boolean;
  /** Adds default horizontal page gutter (`SPACING.pageGutter`). */
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollViewProps?: Omit<ScrollViewProps, "contentContainerStyle">;
};

export function Screen({
  children,
  scroll = false,
  edges = ["top", "left", "right"],
  constrainWidth = true,
  padded = true,
  style,
  contentContainerStyle,
  scrollViewProps,
}: ScreenProps) {
  const { palette } = useTheme();

  const innerStyle: StyleProp<ViewStyle> = [
    padded && styles.padded,
    constrainWidth && styles.constrained,
    contentContainerStyle,
  ];

  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: palette.paper }, style]}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          {...scrollViewProps}
          contentContainerStyle={[styles.scrollContent, innerStyle]}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, innerStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: SPACING.xxl,
  },
  padded: {
    paddingHorizontal: SPACING.pageGutter,
  },
  constrained: {
    width: "100%",
    maxWidth: SPACING.readerMaxWidth + SPACING.pageGutter * 2,
    alignSelf: "center",
  },
});
