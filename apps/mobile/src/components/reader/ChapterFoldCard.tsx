import { ChevronDown } from "lucide-react-native";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Animated,
  LayoutAnimation,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { MOTION, RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";

export type ChapterFoldCardProps = {
  title: string;
  children: ReactNode;
  defaultExpanded?: boolean;
};

/**
 * Quiet collapsible accordion card matching Web's `<details class="kt-note">`
 * for Deeper Meaning, Notes & Nuances, Commentators, and Full Scripture Text.
 */
export function ChapterFoldCard({
  title,
  children,
  defaultExpanded = false,
}: ChapterFoldCardProps) {
  const { palette } = useTheme();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const rotation = useRef(new Animated.Value(defaultExpanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(rotation, {
      toValue: expanded ? 1 : 0,
      duration: MOTION.durMicro,
      useNativeDriver: true,
    }).start();
  }, [expanded, rotation]);

  const handleToggle = () => {
    try {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    } catch {
      // LayoutAnimation can be unavailable in headless or reduced environments.
    }
    setExpanded((prev) => !prev);
  };

  const rotate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.card,
          borderColor: palette.rule,
        },
      ]}
    >
      <Pressable
        onPress={handleToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        style={({ pressed }) => [styles.header, pressed && styles.headerPressed]}
      >
        <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
        <Animated.View style={{ transform: [{ rotate }] }}>
          <ChevronDown size={18} color={palette.muted} />
        </Animated.View>
      </Pressable>
      {expanded ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SPACING.sm,
    minHeight: 54,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  headerPressed: {
    opacity: 0.78,
  },
  title: {
    flex: 1,
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  body: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.md,
    gap: SPACING.sm,
  },
});
