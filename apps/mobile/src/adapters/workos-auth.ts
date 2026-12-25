import {
  safeNextPath,
  type AuthCallbacks,
  type AuthProviderAdapter,
  type AuthUser,
} from "@moingaymotdoan/core/auth";
import { getWorkosApiHostname, getWorkosClientId } from "../config/env";

export const WORKOS_MOBILE_SCHEME = "moingaymotdoan";
export const WORKOS_MOBILE_REDIRECT_PATH = "auth/callback";
export const WORKOS_MOBILE_REDIRECT_URI = `${WORKOS_MOBILE_SCHEME}://${WORKOS_MOBILE_REDIRECT_PATH}`;
export const WORKOS_SESSION_SECURE_KEY = "mmdd_workos_session_v1";

const DEFAULT_WORKOS_HOST = "api.workos.com";
const ACCESS_TOKEN_REFRESH_BUFFER_SEC = 60;

/** Typed error preserving HTTP status and OAuth `error` code from WorkOS token endpoints. */
export class WorkosTokenError extends Error {
  readonly status: number;
  readonly errorCode: string | null;

  constructor(message: string, status: number, errorCode: string | null) {
    super(message);
    this.name = "WorkosTokenError";
    this.status = status;
    this.errorCode = errorCode;
  }
}

export function isRevokedTokenError(err: unknown): boolean {
  if (err instanceof WorkosTokenError) {
    return err.status === 400 || err.status === 401 || err.errorCode === "invalid_grant";
  }
  return false;
}

export type WorkosEndpoints = {
  readonly authorizationEndpoint: string;
  readonly tokenEndpoint: string;
  readonly logoutEndpoint: string;
};

export type StoredWorkosSession = {
  accessToken: string;
  refreshToken: string | null;
  user: AuthUser;
};

export type SecureStoreLike = {
  getItemAsync(key: string): Promise<string | null>;
  setItemAsync(key: string, value: string): Promise<void>;
  deleteItemAsync(key: string): Promise<void>;
};

export type AuthSessionBrowserResult =
  | { type: "success"; url: string }
  | { type: "cancel" | "dismiss" | "locked" | "opened" };

export type WorkosCryptoLike = {
  getRandomBytesAsync(byteCount: number): Promise<Uint8Array>;
  sha256Base64Url(input: string): Promise<string>;
};

export type WorkosMobileAdapterConfig = {
  clientId?: string;
  apiHostname?: string;
  redirectUri?: string;
  defaultReturnTo?: string;
  defaultUserName?: string;
  fetchImpl?: typeof fetch;
  secureStore?: SecureStoreLike;
  openAuthSession?: (url: string, redirectUri: string) => Promise<AuthSessionBrowserResult>;
  crypto?: WorkosCryptoLike;
  now?: () => number;
};

const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** Pure JS base64url encoder that works identically on Hermes (RN) and Node. */
export function bytesToBase64Url(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i] ?? 0;
    const b = bytes[i + 1] ?? 0;
    const c = bytes[i + 2] ?? 0;
    const triplet = (a << 16) | (b << 8) | c;
    out += BASE64_CHARS[(triplet >> 18) & 0x3f];
    out += BASE64_CHARS[(triplet >> 12) & 0x3f];
    out += i + 1 < bytes.length ? BASE64_CHARS[(triplet >> 6) & 0x3f] : "";
    out += i + 2 < bytes.length ? BASE64_CHARS[triplet & 0x3f] : "";
  }
  return out.replace(/\+/gu, "-").replace(/\//gu, "_").replace(/=+$/u, "");
}

function base64UrlToUtf8(segment: string): string | null {
  const normalized = segment.replace(/-/gu, "+").replace(/_/gu, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const bytes: number[] = [];
  for (let i = 0; i < padded.length; i += 4) {
    const c0 = BASE64_CHARS.indexOf(padded[i] ?? "");
    const c1 = BASE64_CHARS.indexOf(padded[i + 1] ?? "");
    const c2 = padded[i + 2] === "=" ? -1 : BASE64_CHARS.indexOf(padded[i + 2] ?? "");
    const c3 = padded[i + 3] === "=" ? -1 : BASE64_CHARS.indexOf(padded[i + 3] ?? "");
    if (c0 < 0 || c1 < 0) return null;
    bytes.push((c0 << 2) | (c1 >> 4));
    if (c2 >= 0) bytes.push(((c1 & 0x0f) << 4) | (c2 >> 2));
    if (c3 >= 0) bytes.push(((c2 & 0x03) << 6) | c3);
  }
  if (typeof TextDecoder !== "undefined") {
    return new TextDecoder().decode(new Uint8Array(bytes));
  }
  return String.fromCharCode(...bytes);
}

/** Decodes the `exp` UNIX epoch (seconds) claim from a JWT without verifying signature. */
export function decodeJwtExp(token: string): number | null {
  const parts = token.split(".");
  if (parts.length < 2) return null;
  try {
    const json = base64UrlToUtf8(parts[1]);
    if (!json) return null;
    const payload: unknown = JSON.parse(json);
    if (typeof payload !== "object" || payload === null || !("exp" in payload)) return null;
    return typeof payload.exp === "number" && Number.isFinite(payload.exp) ? payload.exp : null;
  } catch {
    return null;
  }
}

export function isTokenExpiringSoon(token: string, nowMs = Date.now()): boolean {
  const exp = decodeJwtExp(token);
  if (exp === null) return false;
  return exp - ACCESS_TOKEN_REFRESH_BUFFER_SEC <= Math.floor(nowMs / 1000);
}

export function buildWorkosEndpoints(apiHostname?: string): WorkosEndpoints {
  const host = (apiHostname ?? "")
    .trim()
    .replace(/^https?:\/\//u, "")
    .replace(/\/+$/u, "") || DEFAULT_WORKOS_HOST;
  const origin = `https://${host}`;
  return {
    authorizationEndpoint: `${origin}/user_management/authorize`,
    tokenEndpoint: `${origin}/user_management/authenticate`,
    logoutEndpoint: `${origin}/user_management/sessions/logout`,
  };
}

export function buildWorkosAuthorizeUrl(args: {
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  state: string;
  screenHint: "sign-in" | "sign-up";
  apiHostname?: string;
}): string {
  const { authorizationEndpoint } = buildWorkosEndpoints(args.apiHostname);
  const params = new URLSearchParams({
    client_id: args.clientId,
    redirect_uri: args.redirectUri,
    response_type: "code",
    provider: "authkit",
    code_challenge: args.codeChallenge,
    code_challenge_method: "S256",
    state: args.state,
    screen_hint: args.screenHint,
  });
  return `${authorizationEndpoint}?${params.toString()}`;
}

export type ParsedAuthCallback = {
  code: string | null;
  state: string | null;
  error: string | null;
  errorDescription: string | null;
};

export function parseAuthCallbackUrl(url: string): ParsedAuthCallback {
  const queryIdx = url.indexOf("?");
  if (queryIdx < 0) {
    return { code: null, state: null, error: null, errorDescription: null };
  }
  const hashIdx = url.indexOf("#", queryIdx);
  const query = hashIdx >= 0 ? url.slice(queryIdx + 1, hashIdx) : url.slice(queryIdx + 1);
  const params = new URLSearchParams(query);
  return {
    code: params.get("code"),
    state: params.get("state"),
    error: params.get("error"),
    errorDescription: params.get("error_description"),
  };
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function parseWorkosUser(raw: unknown, defaultUserName: string): AuthUser | null {
  if (typeof raw !== "object" || raw === null) return null;
  const record = raw as Record<string, unknown>;
  const id = asString(record.id);
  const email = asString(record.email);
  if (!id || !email) return null;

  const first = asString(record.first_name ?? record.firstName);
  const last = asString(record.last_name ?? record.lastName);
  const explicitName = asString(record.name);
  const fullName = [first, last].filter(Boolean).join(" ").trim();
  const avatarRaw = asString(record.profile_picture_url ?? record.profilePictureUrl ?? record.avatarUrl);

  return {
    id,
    email,
    name: fullName || explicitName || email.split("@")[0] || defaultUserName,
    avatarUrl: avatarRaw || null,
  };
}

export function parseWorkosAuthResponse(raw: unknown, defaultUserName = "Bạn đọc"): StoredWorkosSession {
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Invalid authentication response");
  }
  const record = raw as Record<string, unknown>;
  const accessToken = asString(record.access_token ?? record.accessToken);
  const refreshToken = asString(record.refresh_token ?? record.refreshToken) || null;
  const user = parseWorkosUser(record.user, defaultUserName);
  if (!accessToken || !user) {
    throw new Error("Incomplete authentication payload");
  }
  return { accessToken, refreshToken, user };
}

function parseStoredSession(raw: string | null): StoredWorkosSession | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const rec = parsed as Record<string, unknown>;
    const accessToken = asString(rec.accessToken);
    const refreshToken = asString(rec.refreshToken) || null;
    const user = parseWorkosUser(rec.user, "Bạn đọc");
    if (!accessToken || !user) return null;
    return { accessToken, refreshToken, user };
  } catch {
    return null;
  }
}

export async function generatePkceBundle(cryptoImpl: WorkosCryptoLike): Promise<{
  codeVerifier: string;
  codeChallenge: string;
  state: string;
}> {
  const [verifierBytes, stateBytes] = await Promise.all([
    cryptoImpl.getRandomBytesAsync(32),
    cryptoImpl.getRandomBytesAsync(16),
  ]);
  const codeVerifier = bytesToBase64Url(verifierBytes);
  const codeChallenge = await cryptoImpl.sha256Base64Url(codeVerifier);
  const state = bytesToBase64Url(stateBytes);
  return { codeVerifier, codeChallenge, state };
}

function loadDefaultSecureStore(): SecureStoreLike {
  const SecureStore = require("expo-secure-store") as typeof import("expo-secure-store");
  return {
    getItemAsync: (key) => SecureStore.getItemAsync(key),
    setItemAsync: (key, value) => SecureStore.setItemAsync(key, value),
    deleteItemAsync: (key) => SecureStore.deleteItemAsync(key),
  };
}

function loadDefaultCrypto(): WorkosCryptoLike {
  const Crypto = require("expo-crypto") as typeof import("expo-crypto");
  return {
    getRandomBytesAsync: (count) => Crypto.getRandomBytesAsync(count),
    async sha256Base64Url(input: string): Promise<string> {
      const base64 = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, input, {
        encoding: Crypto.CryptoEncoding.BASE64,
      });
      return base64.replace(/\+/gu, "-").replace(/\//gu, "_").replace(/=+$/u, "");
    },
  };
}

function resolveDefaultRedirectUri(): string {
  try {
    const AuthSession = require("expo-auth-session") as typeof import("expo-auth-session");
    return AuthSession.makeRedirectUri({
      scheme: WORKOS_MOBILE_SCHEME,
      path: WORKOS_MOBILE_REDIRECT_PATH,
    });
  } catch {
    return WORKOS_MOBILE_REDIRECT_URI;
  }
}

async function openDefaultAuthSession(url: string, redirectUri: string): Promise<AuthSessionBrowserResult> {
  const WebBrowser = require("expo-web-browser") as typeof import("expo-web-browser");
  WebBrowser.maybeCompleteAuthSession();
  const res = await WebBrowser.openAuthSessionAsync(url, redirectUri);
  if (res.type === "success") {
    return { type: "success", url: res.url };
  }
  return { type: res.type };
}

/**
 * WorkOS AuthKit PKCE (S256) mobile adapter implementing `AuthProviderAdapter` from `@moingaymotdoan/core/auth`.
 * Stores tokens exclusively in `expo-secure-store` and falls back cleanly to guest mode when unconfigured.
 */
export function createWorkosMobileAuthAdapter(config: WorkosMobileAdapterConfig = {}): AuthProviderAdapter {
  const clientId = (config.clientId ?? getWorkosClientId()).trim();
  const apiHostname = (config.apiHostname ?? getWorkosApiHostname()).trim();
  const defaultReturnTo = config.defaultReturnTo ?? "/lich-su";
  const defaultUserName = config.defaultUserName ?? "Bạn đọc";
  const fetchFn = config.fetchImpl ?? ((...args: Parameters<typeof fetch>) => fetch(...args));
  const now = config.now ?? (() => Date.now());
  const endpoints = buildWorkosEndpoints(apiHostname);

  let secureStoreCache: SecureStoreLike | null = config.secureStore ?? null;
  let cryptoCache: WorkosCryptoLike | null = config.crypto ?? null;
  let callbacks: AuthCallbacks | null = null;
  let currentSession: StoredWorkosSession | null = null;
  let inFlightRefresh: Promise<string | null> | null = null;
  let sessionGeneration = 0;

  const getStore = (): SecureStoreLike => {
    if (!secureStoreCache) secureStoreCache = loadDefaultSecureStore();
    return secureStoreCache;
  };

  const getCrypto = (): WorkosCryptoLike => {
    if (!cryptoCache) cryptoCache = loadDefaultCrypto();
    return cryptoCache;
  };

  const getRedirectUri = (): string => config.redirectUri ?? resolveDefaultRedirectUri();

  const persistSession = async (session: StoredWorkosSession | null): Promise<void> => {
    currentSession = session;
    const store = getStore();
    if (session === null) {
      await store.deleteItemAsync(WORKOS_SESSION_SECURE_KEY).catch(() => {});
    } else {
      await store.setItemAsync(WORKOS_SESSION_SECURE_KEY, JSON.stringify(session));
    }
  };

  const exchangeToken = async (body: Record<string, string>): Promise<StoredWorkosSession> => {
    const res = await fetchFn(endpoints.tokenEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      parsed = null;
    }
    if (!res.ok) {
      const rec = typeof parsed === "object" && parsed !== null ? (parsed as Record<string, unknown>) : null;
      const errorCode = asString(rec?.error) || null;
      const errMsg = asString(rec?.error_description ?? rec?.error ?? rec?.message) || `HTTP ${res.status}`;
      throw new WorkosTokenError(errMsg, res.status, errorCode);
    }
    return parseWorkosAuthResponse(parsed, defaultUserName);
  };

  const refreshAccessToken = async (): Promise<string | null> => {
    if (inFlightRefresh) return inFlightRefresh;
    if (!currentSession?.refreshToken) return null;

    const refreshToken = currentSession.refreshToken;
    const gen = sessionGeneration;

    let task: Promise<string | null> | null = null;
    task = (async () => {
      try {
        const refreshed = await exchangeToken({
          client_id: clientId,
          grant_type: "refresh_token",
          refresh_token: refreshToken,
        });
        // A sign-out or new sign-in occurred while this refresh was in flight; discard stale tokens.
        if (gen !== sessionGeneration) return null;

        const merged: StoredWorkosSession = {
          ...refreshed,
          refreshToken: refreshed.refreshToken ?? refreshToken,
        };
        await persistSession(merged);
        callbacks?.onUserChange(merged.user);
        return merged.accessToken;
      } catch (err) {
        if (gen !== sessionGeneration) return null;
        if (isRevokedTokenError(err)) {
          await persistSession(null);
          callbacks?.onUserChange(null);
          return null;
        }
        // Transient network / 429 / 5xx errors MUST propagate while keeping the stored session intact
        // so downstream offline outbox queues can preserve mutations until connectivity returns.
        throw err;
      } finally {
        if (inFlightRefresh === task) {
          inFlightRefresh = null;
        }
      }
    })();

    inFlightRefresh = task;
    return task;
  };

  const runInteractiveAuth = async (
    screenHint: "sign-in" | "sign-up",
    returnTo: string,
  ): Promise<void> => {
    if (!clientId) throw new Error("Auth provider not configured");

    const authGen = ++sessionGeneration;
    inFlightRefresh = null;

    const redirectUri = getRedirectUri();
    const { codeVerifier, codeChallenge, state } = await generatePkceBundle(getCrypto());
    const authUrl = buildWorkosAuthorizeUrl({
      clientId,
      redirectUri,
      codeChallenge,
      state,
      screenHint,
      apiHostname,
    });

    const opener = config.openAuthSession ?? openDefaultAuthSession;
    const browserResult = await opener(authUrl, redirectUri);
    if (browserResult.type !== "success") {
      throw new Error("access_denied");
    }

    const cb = parseAuthCallbackUrl(browserResult.url);
    if (cb.error || cb.errorDescription) {
      throw new Error(cb.errorDescription ?? cb.error ?? "access_denied");
    }
    if (!cb.code || cb.state !== state) {
      throw new Error("Invalid OAuth state or missing authorization code");
    }

    const session = await exchangeToken({
      client_id: clientId,
      grant_type: "authorization_code",
      code: cb.code,
      code_verifier: codeVerifier,
    });

    if (authGen !== sessionGeneration) return;
    await persistSession(session);
    callbacks?.onUserChange(session.user);
    callbacks?.onRedirectReturnTo(safeNextPath(returnTo, defaultReturnTo));
  };

  return {
    get configured() {
      return clientId.length > 0;
    },

    async init(cb) {
      callbacks = cb;
      if (!clientId) return null;
      const gen = sessionGeneration;
      const raw = await getStore().getItemAsync(WORKOS_SESSION_SECURE_KEY).catch(() => null);
      if (gen !== sessionGeneration) return currentSession?.user ?? null;
      const stored = parseStoredSession(raw);
      if (!stored) {
        currentSession = null;
        return null;
      }
      currentSession = stored;
      if (isTokenExpiringSoon(stored.accessToken, now()) && stored.refreshToken) {
        try {
          await refreshAccessToken();
        } catch {
          // Offline / transient refresh failure at cold boot: keep stored user signed in offline.
        }
      }
      return currentSession?.user ?? null;
    },

    signIn: ({ returnTo }) => runInteractiveAuth("sign-in", returnTo),
    signUp: ({ returnTo }) => runInteractiveAuth("sign-up", returnTo),

    async signOut() {
      sessionGeneration += 1;
      inFlightRefresh = null;
      await persistSession(null);
      callbacks?.onUserChange(null);
    },

    async getAccessToken(options) {
      if (!clientId || !currentSession) return null;
      const forceRefresh = options?.forceRefresh ?? false;
      if (!forceRefresh && !isTokenExpiringSoon(currentSession.accessToken, now())) {
        return currentSession.accessToken;
      }
      return refreshAccessToken();
    },
  };
}
