import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";

export type PillTabProps = {
  label: string;
  active: boolean;
  onPress: () => void;
  count?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function PillTab({ label, active, onPress, count, style, testID }: PillTabProps) {
  const { palette } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      testID={testID}
      style={({ pressed }) => [
        styles.pill,
        {
          backgroundColor: active ? palette.side : palette.card,
          borderColor: active ? palette.accent : palette.rule,
        },
        pressed && styles.pressed,
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          {
            color: active ? palette.accent : palette.muted,
            fontFamily: active ? UI_FONT_FAMILIES.native.semibold : UI_FONT_FAMILIES.native.medium,
          },
        ]}
      >
        {label}
        {typeof count === "number" ? ` · ${count}` : ""}
      </Text>
    </Pressable>
  );
}

export type PillTabItem<T extends string = string> = {
  id: T;
  label: string;
  count?: number;
};

export type PillTabBarProps<T extends string = string> = {
  items: readonly PillTabItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

export function PillTabBar<T extends string>({
  items,
  activeId,
  onSelect,
  style,
  contentContainerStyle,
}: PillTabBarProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      style={style}
      contentContainerStyle={[styles.barContent, contentContainerStyle]}
    >
      {items.map((item) => (
        <PillTab
          key={item.id}
          label={item.label}
          count={item.count}
          active={item.id === activeId}
          onPress={() => onSelect(item.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  barContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
  },
  pill: {
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontSize: 13,
  },
  pressed: {
    opacity: 0.85,
  },
});
