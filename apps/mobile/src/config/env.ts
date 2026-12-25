const DEFAULT_CONTENT_BASE_URL = "https://moingaymotdoan.xyz";

function trimSlash(raw: string | undefined): string {
  return (raw ?? "").trim().replace(/\/+$/u, "");
}

/** Public origin serving prerendered `/data/*.json` files. */
export function getContentBaseUrl(): string {
  return trimSlash(process.env.EXPO_PUBLIC_CONTENT_BASE_URL) || DEFAULT_CONTENT_BASE_URL;
}

/** Optional Neon Functions reading-history, streak & profile API base URL. */
export function getHistoryApiUrl(): string {
  return trimSlash(process.env.EXPO_PUBLIC_HISTORY_API_URL);
}

/** Optional WorkOS AuthKit public client ID (empty = guest-first offline mode). */
export function getWorkosClientId(): string {
  return (process.env.EXPO_PUBLIC_WORKOS_CLIENT_ID ?? "").trim();
}

/** Optional custom WorkOS AuthKit hostname (blank uses `api.workos.com`). */
export function getWorkosApiHostname(): string {
  return trimSlash(process.env.EXPO_PUBLIC_WORKOS_API_HOSTNAME).replace(/^https?:\/\//u, "");
}

/** Manifest URL describing downloadable offline SQLite content packs (`manifest.json`). */
export function getOfflinePackManifestUrl(): string {
  const configured =
    (process.env.EXPO_PUBLIC_OFFLINE_PACK_URL ?? process.env.EXPO_PUBLIC_PACK_MANIFEST_URL ?? "").trim();
  return configured || `${getContentBaseUrl()}/mobile-pack/manifest.json`;
}
