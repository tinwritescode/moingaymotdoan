import type { PostHog } from "posthog-js";
import { isStandalone } from "./install";

export type AnalyticsClient = Pick<PostHog, "identify" | "reset" | "register">;

/** Installed-app sessions and installs, to tell whether the PWA is used. */
export function registerDisplayMode(client: Pick<AnalyticsClient, "register">) {
  client.register({ display_mode: isStandalone() ? "standalone" : "browser" });
}

/**
 * Feed it the signed-in WorkOS user id (null when signed out): events are tied to that id,
 * never to email or name, and a sign-out forgets it. A visit that never signs in stays anonymous.
 */
export function followSignedInUser(client: AnalyticsClient): (userId: string | null) => void {
  let identified = false;
  return (userId) => {
    if (userId) {
      client.identify(userId);
      identified = true;
    } else if (identified) {
      client.reset();
      registerDisplayMode(client); // reset() drops super properties
      identified = false;
    }
  };
}
