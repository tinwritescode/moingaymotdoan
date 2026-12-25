import { createHash } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import {
  buildWorkosAuthorizeUrl,
  buildWorkosEndpoints,
  bytesToBase64Url,
  createWorkosMobileAuthAdapter,
  decodeJwtExp,
  isTokenExpiringSoon,
  parseAuthCallbackUrl,
  WORKOS_MOBILE_REDIRECT_URI,
  WORKOS_SESSION_SECURE_KEY,
  type SecureStoreLike,
  type WorkosCryptoLike,
} from "./workos-auth";

function createMemorySecureStore(): SecureStoreLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    async getItemAsync(key) {
      return map.get(key) ?? null;
    },
    async setItemAsync(key, value) {
      map.set(key, value);
    },
    async deleteItemAsync(key) {
      map.delete(key);
    },
  };
}

function makeFakeJwt(expSec: number): string {
  const header = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ alg: "RS256" })));
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ sub: "user_1", exp: expSec })));
  return `${header}.${payload}.sig`;
}

const nodeTestCrypto: WorkosCryptoLike = {
  async getRandomBytesAsync(count) {
    return Uint8Array.from({ length: count }, (_, i) => (i + 7) % 256);
  },
  async sha256Base64Url(input) {
    return createHash("sha256").update(input).digest("base64url");
  },
};

describe("WorkOS PKCE helpers", () => {
  it("builds default and custom-domain WorkOS endpoints and authorize URLs", () => {
    expect(buildWorkosEndpoints("").authorizationEndpoint).toBe(
      "https://api.workos.com/user_management/authorize",
    );
    expect(buildWorkosEndpoints("https://auth.moingaymotdoan.xyz/").tokenEndpoint).toBe(
      "https://auth.moingaymotdoan.xyz/user_management/authenticate",
    );

    const url = buildWorkosAuthorizeUrl({
      clientId: "client_test_123",
      redirectUri: WORKOS_MOBILE_REDIRECT_URI,
      codeChallenge: "challenge_abc",
      state: "state_xyz",
      screenHint: "sign-up",
    });
    const parsed = new URL(url);
    expect(parsed.origin).toBe("https://api.workos.com");
    expect(parsed.searchParams.get("client_id")).toBe("client_test_123");
    expect(parsed.searchParams.get("redirect_uri")).toBe("moingaymotdoan://auth/callback");
    expect(parsed.searchParams.get("code_challenge")).toBe("challenge_abc");
    expect(parsed.searchParams.get("code_challenge_method")).toBe("S256");
    expect(parsed.searchParams.get("screen_hint")).toBe("sign-up");
    expect(parsed.searchParams.get("provider")).toBe("authkit");
  });

  it("parses callback parameters and JWT expiration cleanly", () => {
    const cb = parseAuthCallbackUrl("moingaymotdoan://auth/callback?code=abc&state=xyz");
    expect(cb).toEqual({ code: "abc", state: "xyz", error: null, errorDescription: null });

    const futureJwt = makeFakeJwt(2_000_000_000);
    expect(decodeJwtExp(futureJwt)).toBe(2_000_000_000);
    expect(isTokenExpiringSoon(futureJwt, 1_900_000_000_000)).toBe(false);
    expect(isTokenExpiringSoon(futureJwt, 1_999_999_950_000)).toBe(true);
  });
});

describe("createWorkosMobileAuthAdapter", () => {
  it("falls back cleanly to guest mode when clientId is unset", async () => {
    const adapter = createWorkosMobileAuthAdapter({
      clientId: "",
      secureStore: createMemorySecureStore(),
      crypto: nodeTestCrypto,
    });

    expect(adapter.configured).toBe(false);
    const user = await adapter.init({ onUserChange: () => {}, onRedirectReturnTo: () => {} });
    expect(user).toBeNull();
    expect(await adapter.getAccessToken()).toBeNull();
    await expect(adapter.signIn({ returnTo: "/history" })).rejects.toThrow("not configured");
  });

  it("completes PKCE S256 sign-in, persists to SecureStore, refreshes expired tokens, and signs out", async () => {
    const secureStore = createMemorySecureStore();
    const onUserChange = vi.fn();
    const onRedirectReturnTo = vi.fn();

    const nowMs = 1_800_000_000_000;
    const initialToken = makeFakeJwt(Math.floor(nowMs / 1000) + 3600);
    const refreshedToken = makeFakeJwt(Math.floor(nowMs / 1000) + 7200);

    const fetchMock = vi.fn<typeof fetch>(async (_input, init) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, string>;
      if (body.grant_type === "authorization_code") {
        expect(body.code).toBe("auth_code_1");
        expect(body.code_verifier.length).toBeGreaterThan(20);
        return new Response(
          JSON.stringify({
            access_token: initialToken,
            refresh_token: "rt_1",
            user: {
              id: "user_1",
              email: "reader@example.com",
              first_name: "Minh",
              last_name: "Anh",
              profile_picture_url: null,
            },
          }),
          { status: 200 },
        );
      }
      if (body.grant_type === "refresh_token") {
        expect(body.refresh_token).toBe("rt_1");
        return new Response(
          JSON.stringify({
            access_token: refreshedToken,
            refresh_token: "rt_2",
            user: {
              id: "user_1",
              email: "reader@example.com",
              first_name: "Minh",
              last_name: "Anh",
              profile_picture_url: null,
            },
          }),
          { status: 200 },
        );
      }
      return new Response("bad grant", { status: 400 });
    });

    const adapter = createWorkosMobileAuthAdapter({
      clientId: "client_123",
      redirectUri: WORKOS_MOBILE_REDIRECT_URI,
      secureStore,
      crypto: nodeTestCrypto,
      fetchImpl: fetchMock,
      now: () => nowMs,
      openAuthSession: async (authUrl) => {
        const state = new URL(authUrl).searchParams.get("state");
        return {
          type: "success",
          url: `${WORKOS_MOBILE_REDIRECT_URI}?code=auth_code_1&state=${state}`,
        };
      },
    });

    expect(adapter.configured).toBe(true);
    expect(await adapter.init({ onUserChange, onRedirectReturnTo })).toBeNull();

    await adapter.signIn({ returnTo: "/history" });
    expect(onUserChange).toHaveBeenCalledWith({
      id: "user_1",
      email: "reader@example.com",
      name: "Minh Anh",
      avatarUrl: null,
    });
    expect(onRedirectReturnTo).toHaveBeenCalledWith("/history");
    expect(secureStore.map.has(WORKOS_SESSION_SECURE_KEY)).toBe(true);
    expect(await adapter.getAccessToken()).toBe(initialToken);

    // Force refresh exercises refresh_token exchange.
    expect(await adapter.getAccessToken({ forceRefresh: true })).toBe(refreshedToken);

    await adapter.signOut();
    expect(secureStore.map.has(WORKOS_SESSION_SECURE_KEY)).toBe(false);
    expect(await adapter.getAccessToken()).toBeNull();
  });

  it("rejects mismatched OAuth state to prevent CSRF", async () => {
    const adapter = createWorkosMobileAuthAdapter({
      clientId: "client_123",
      redirectUri: WORKOS_MOBILE_REDIRECT_URI,
      secureStore: createMemorySecureStore(),
      crypto: nodeTestCrypto,
      openAuthSession: async () => ({
        type: "success",
        url: `${WORKOS_MOBILE_REDIRECT_URI}?code=abc&state=tampered`,
      }),
    });

    await expect(adapter.signIn({ returnTo: "/history" })).rejects.toThrow("Invalid OAuth state");
  });
});
