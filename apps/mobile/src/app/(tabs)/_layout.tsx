import { Tabs } from "expo-router";
import { BookOpen, Clock, Heart, Music, User } from "lucide-react-native";
import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useHistory, useLocale, useTheme } from "../../providers";

export default function TabsLayout() {
  const { palette, isDark } = useTheme();
  const { t } = useLocale();
  const { hydrated, stats } = useHistory();
  const insets = useSafeAreaInsets();

  const historyBadge =
    hydrated && stats.chaptersRead > 0
      ? stats.chaptersRead > 999
        ? "999+"
        : stats.chaptersRead
      : undefined;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: palette.paper },
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: palette.card,
          borderTopColor: palette.rule,
          borderTopWidth: StyleSheet.hairlineWidth * 2,
          paddingTop: 6,
          paddingBottom: Math.max(insets.bottom, Platform.OS === "ios" ? 16 : 8),
          height: 58 + Math.max(insets.bottom, Platform.OS === "ios" ? 14 : 6),
        },
        tabBarLabelStyle: {
          fontFamily: UI_FONT_FAMILIES.native.medium,
          fontSize: 11,
          marginTop: 2,
        },
        tabBarBadgeStyle: {
          backgroundColor: palette.accent,
          color: isDark ? palette.paper : palette.card,
          fontFamily: UI_FONT_FAMILIES.native.semibold,
          fontSize: 10,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.dock.read,
          tabBarAccessibilityLabel: t.dock.read,
          tabBarIcon: ({ color, size }) => <BookOpen size={Math.min(size, 21)} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="moods"
        options={{
          title: t.dock.moods,
          tabBarAccessibilityLabel: t.dock.moods,
          tabBarIcon: ({ color, size }) => <Heart size={Math.min(size, 21)} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: t.dock.history,
          tabBarAccessibilityLabel: t.dock.history,
          tabBarBadge: historyBadge,
          tabBarIcon: ({ color, size }) => <Clock size={Math.min(size, 21)} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="worship"
        options={{
          title: t.dock.worship,
          tabBarAccessibilityLabel: t.dock.worship,
          tabBarIcon: ({ color, size }) => <Music size={Math.min(size, 21)} color={color} strokeWidth={1.8} />,
        }}
      />
      <Tabs.Screen
        name="account"
        options={{
          title: t.dock.me,
          tabBarAccessibilityLabel: t.dock.me,
          tabBarIcon: ({ color, size }) => <User size={Math.min(size, 21)} color={color} strokeWidth={1.8} />,
        }}
      />
    </Tabs>
  );
}
