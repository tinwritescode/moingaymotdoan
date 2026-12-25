import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { router, type Href } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useState, type ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { redirectSystemPath } from "../adapters/native-intent";
import {
  configureNotificationHandler,
  subscribeToReminderResponses,
} from "../adapters/notifications";
import { hydrateMobileStorage } from "../adapters/storage";
import { loadMobileFonts } from "../assets/fonts";
import { AuthProvider } from "./AuthProvider";
import { ContentProvider } from "./ContentProvider";
import { HistoryProvider } from "./HistoryProvider";
import { LocaleProvider } from "./LocaleProvider";
import { ProfileProvider } from "./ProfileProvider";
import { StreakProvider } from "./StreakProvider";
import { ThemeProvider } from "./ThemeProvider";

// Keep native splash visible while AsyncStorage cache and Vietnamese fonts finish loading.
void SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60_000,
      gcTime: 30 * 60_000,
      retry: 1,
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  const [bootReady, setBootReady] = useState(false);

  useEffect(() => {
    let active = true;
    configureNotificationHandler();
    void Promise.all([hydrateMobileStorage(), loadMobileFonts()])
      .catch(() => {})
      .finally(() => {
        if (active) setBootReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (bootReady) {
      void SplashScreen.hideAsync().catch(() => {});
    }
  }, [bootReady]);

  // Navigate cleanly when the reader taps a scheduled local daily reading reminder.
  useEffect(() => {
    if (!bootReady) return;
    return subscribeToReminderResponses((rawUrl) => {
      try {
        const target = redirectSystemPath({ path: rawUrl });
        router.navigate(target as Href);
      } catch {
        // Ignore navigation errors if container is still mounting.
      }
    });
  }, [bootReady]);

  if (!bootReady) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <LocaleProvider>
            <ContentProvider>
              <AuthProvider>
                <HistoryProvider>
                  <StreakProvider>
                    <ProfileProvider>{children}</ProfileProvider>
                  </StreakProvider>
                </HistoryProvider>
              </AuthProvider>
            </ContentProvider>
          </LocaleProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
