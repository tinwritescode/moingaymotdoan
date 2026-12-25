import { Stack } from "expo-router";
import { AppProviders, useTheme } from "../providers";

function RootNavigator() {
  const { palette } = useTheme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: palette.paper },
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="(tabs)" options={{ animation: "none" }} />
      <Stack.Screen name="chapter/[book]/[chapter]" />
      <Stack.Screen name="mood/[slug]" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="legal" />
      <Stack.Screen name="auth/callback" options={{ animation: "fade" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <RootNavigator />
    </AppProviders>
  );
}
