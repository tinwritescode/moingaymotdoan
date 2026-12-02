import { QueryClient, QueryClientProvider } from "@tanstack/solid-query";
import { createEffect, createMemo, Loading } from "solid-js";
import { AuthProvider, useAuth } from "./components/auth-context";
import { HistoryProvider } from "./components/history-context";
import { InstallCorner } from "./components/install-corner";
import { RouterLocaleProvider } from "./components/locale-context";
import { PreferencesProvider } from "./components/preferences-context";
import { ReminderSync } from "./components/reminder-controls";
import { SiteFooter } from "./components/site-footer";
import { ProfileProvider } from "./components/profile-context";
import { StreakProvider } from "./components/streak-context";
import { PageSkeleton } from "./components/skeleton";
import { followSignedInUser, registerDisplayMode } from "./lib/analytics";
import { Router } from "./router";
import "./app.css";

const posthogKey = (import.meta.env.VITE_POSTHOG_KEY ?? "").trim();
// Browser only: the dynamic import keeps posthog-js out of SSR/prerender and the first bundle.
// Cookieless and no replay; signed-in readers are tied to their WorkOS id, as the privacy policy says.
// Resolves to the hook that keeps PostHog's person in step with the signed-in reader.
const followUserReady =
  !import.meta.env.SSR && posthogKey
    ? import("posthog-js").then(({ default: posthog }) => {
        posthog.init(posthogKey, {
          // Same-origin path proxied to PostHog (vercel.json rewrites, vite server.proxy in dev),
          // so ad blockers that block *.posthog.com let the events through.
          api_host: "/k7q",
          ui_host: "https://us.posthog.com",
          defaults: "2026-05-30",
          cookieless_mode: "always",
          disable_session_recording: true,
        });
        registerDisplayMode(posthog);
        window.addEventListener("appinstalled", () => posthog.capture("app_installed"));
        return followSignedInUser(posthog);
      })
    : null;

function AnalyticsIdentity() {
  const auth = useAuth();
  const userId = createMemo(() => auth.user()?.id ?? null);
  createEffect(userId, (id) => void followUserReady?.then((follow) => follow(id)));
  return null;
}

// Offline reading. Production only: dev serves no sw.js (scripts/prerender.mjs writes it).
if (!import.meta.env.SSR && import.meta.env.PROD && "serviceWorker" in navigator) {
  void navigator.serviceWorker.register("/sw.js");
  // A new worker drops the old build's files: a page still on that build reloads rather than fail to open a route.
  window.addEventListener("vite:preloadError", () => window.location.reload());
}

/** The layout every page shares: the page itself, then the footer. */
export default function App() {
  const queryClient = new QueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <AuthProvider>
          <AnalyticsIdentity />
          <HistoryProvider>
            <StreakProvider>
              <ProfileProvider>
                <Router>
                  {(props) => (
                    <RouterLocaleProvider>
                      <div class="flex flex-1 flex-col">
                        <Loading fallback={<PageSkeleton />}>{props.children}</Loading>
                      </div>
                      <SiteFooter />
                      <InstallCorner />
                      <ReminderSync />
                    </RouterLocaleProvider>
                  )}
                </Router>
              </ProfileProvider>
            </StreakProvider>
          </HistoryProvider>
        </AuthProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  );
}
