import { bookFromAnySlug } from "@moingaymotdoan/core/content";

const PASSTHROUGH_PREFIXES = [
  "/(tabs)",
  "/chapter/",
  "/mood/",
  "/settings",
  "/legal",
  "/auth/callback",
] as const;

function extractPathAndQuery(rawPath: string): { pathname: string; search: string } {
  const trimmed = rawPath.trim();
  if (!trimmed) return { pathname: "/", search: "" };

  // Handle full universal links (https://moingaymotdoan.xyz/...) and custom scheme URLs (moingaymotdoan://... or moingaymotdoan:///...)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//u.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      // For custom scheme URLs like `moingaymotdoan://auth/callback?code=1`, `host` holds the first segment;
      // for triple-slash URLs like `moingaymotdoan:///settings`, `host` is empty and `pathname` holds `/settings`.
      const isHttp = parsed.protocol === "http:" || parsed.protocol === "https:";
      const rawCombined = isHttp
        ? parsed.pathname
        : parsed.host
          ? `/${parsed.host}${parsed.pathname === "/" ? "" : parsed.pathname}`
          : parsed.pathname || "/";
      const combinedPath = rawCombined.replace(/^\/+/u, "/") || "/";
      return { pathname: combinedPath, search: parsed.search };
    } catch {
      return { pathname: "/", search: "" };
    }
  }

  const hashIdx = trimmed.indexOf("#");
  const withoutHash = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
  const queryIdx = withoutHash.indexOf("?");
  if (queryIdx >= 0) {
    const p = withoutHash.slice(0, queryIdx).replace(/^\/+/u, "/");
    return {
      pathname: p.startsWith("/") ? p : `/${p}`,
      search: withoutHash.slice(queryIdx),
    };
  }
  const normalizedPath = withoutHash.replace(/^\/+/u, "/");
  return {
    pathname: normalizedPath.startsWith("/") ? normalizedPath : `/${normalizedPath}`,
    search: "",
  };
}

/**
 * Translates incoming Universal Links / App Links web URLs (VI & EN) into native Expo Router paths.
 * Keeps native Expo Router paths and WorkOS OAuth callbacks intact.
 */
export function redirectSystemPath({ path }: { path: string; initial?: boolean }): string {
  const { pathname, search } = extractPathAndQuery(path);
  const normalized = pathname === "/" ? "/" : pathname.replace(/\/+$/u, "");

  // Already a native Expo Router route or OAuth callback: preserve path + query verbatim.
  if (
    PASSTHROUGH_PREFIXES.some(
      (prefix) => normalized === prefix || normalized.startsWith(prefix),
    )
  ) {
    return `${normalized}${search}`;
  }

  // Strip optional `/en` web locale prefix.
  const rest =
    normalized === "/en"
      ? "/"
      : normalized.startsWith("/en/")
        ? normalized.slice(3)
        : normalized;

  if (rest === "/" || rest === "") return "/(tabs)";
  if (rest === "/cam-xuc" || rest === "/moods") return `/(tabs)/moods${search}`;
  if (rest === "/lich-su" || rest === "/history") return "/(tabs)/history";
  if (rest === "/tho-phuong" || rest === "/worship") return "/(tabs)/worship";
  if (rest === "/tai-khoan" || rest === "/account") return "/(tabs)/account";
  if (rest === "/tuy-chinh" || rest === "/settings") return `/settings${search}`;
  if (rest === "/ebook") return "/settings?section=ebook";
  if (rest === "/quyen-rieng-tu" || rest === "/privacy") return "/legal?tab=privacy";
  if (rest === "/dieu-khoan" || rest === "/terms") return "/legal?tab=terms";
  if (rest === "/lien-he" || rest === "/contact") return "/legal?tab=contact";

  // Mood detail: `/cam-xuc/:slug` or `/en/moods/:slug`
  const moodMatch = /^\/(?:cam-xuc|moods)\/([a-z0-9-]+)$/u.exec(rest);
  if (moodMatch) {
    return `/mood/${moodMatch[1]}`;
  }

  // Chapter detail: `/:bookSlug/:chapterNumber` or `/en/:bookSlug/:chapterNumber`
  const chapterMatch = /^\/([a-z0-9-]+)\/(\d+)$/u.exec(rest);
  if (chapterMatch) {
    const [, bookSlug, chapterNum] = chapterMatch;
    if (bookFromAnySlug(bookSlug)) {
      return `/chapter/${bookSlug}/${chapterNum}`;
    }
  }

  return "/(tabs)";
}
