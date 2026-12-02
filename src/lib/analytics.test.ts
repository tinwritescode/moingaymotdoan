// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { followSignedInUser, type AnalyticsClient } from "./analytics";

/** Records what reaches PostHog; posthog-js itself only talks to the network. */
function fakeClient() {
  const calls: string[] = [];
  const client: AnalyticsClient = {
    identify: (id) => void calls.push(`identify ${id}`),
    reset: () => void calls.push("reset"),
    register: (props) => void calls.push(`register ${JSON.stringify(props)}`),
  };
  return { client, calls };
}

describe("followSignedInUser", () => {
  it("leaves a signed-out visit anonymous", () => {
    const { client, calls } = fakeClient();
    followSignedInUser(client)(null);
    expect(calls).toEqual([]);
  });

  it("ties events to the WorkOS id on sign-in", () => {
    const { client, calls } = fakeClient();
    followSignedInUser(client)("user_01ABC");
    expect(calls).toEqual(["identify user_01ABC"]);
  });

  it("forgets the reader on sign-out and keeps the display mode on later events", () => {
    const { client, calls } = fakeClient();
    const follow = followSignedInUser(client);
    follow("user_01ABC");
    follow(null);
    expect(calls).toEqual(["identify user_01ABC", "reset", 'register {"display_mode":"browser"}']);
  });
});
