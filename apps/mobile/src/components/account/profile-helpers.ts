import type { Locale } from "@moingaymotdoan/core/i18n";
import {
  MAX_AVATAR_LENGTH,
  MAX_NAME_LENGTH,
  parseProfile,
  type ReaderProfile,
} from "@moingaymotdoan/core/profile";

export const AVATAR_TARGET_SIZE = 256;
export const AVATAR_QUALITY_LADDER = [0.85, 0.7, 0.5, 0.35] as const;

export const REMINDER_HOURS: readonly number[] = Array.from({ length: 18 }, (_, i) => i + 6);

export type SquareCropRect = {
  originX: number;
  originY: number;
  width: number;
  height: number;
};

/**
 * Computes a centered square crop rectangle for any positive image dimensions,
 * matching web's `squareJpeg` center-crop geometry.
 */
export function computeSquareCrop(width: number, height: number): SquareCropRect | null {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  const side = Math.floor(Math.min(width, height));
  if (side <= 0) return null;
  return {
    originX: Math.floor((width - side) / 2),
    originY: Math.floor((height - side) / 2),
    width: side,
    height: side,
  };
}

/** Formats a raw base64 JPEG payload as a DB-safe `data:image/jpeg;base64,...` data URL. */
export function buildJpegDataUrl(base64: string): string {
  return `data:image/jpeg;base64,${base64.replace(/\s+/gu, "")}`;
}

/** Checks whether a string is already a valid JPEG data URL within `MAX_AVATAR_LENGTH`. */
export function isValidAvatarDataUrl(value: string | null | undefined): value is string {
  if (typeof value !== "string") return false;
  return parseProfile({ name: "A", avatar: value }) !== null;
}

/**
 * Iterates through `AVATAR_QUALITY_LADDER` until the encoded JPEG data URL fits within
 * `MAX_AVATAR_LENGTH` (100,000 chars) and passes `@moingaymotdoan/core/profile`'s `parseProfile`.
 */
export async function compressAvatarWithLadder(
  encodeAtQuality: (quality: number) => Promise<string | null | undefined>,
  qualities: readonly number[] = AVATAR_QUALITY_LADDER,
): Promise<string | null> {
  for (const quality of qualities) {
    const rawBase64 = await encodeAtQuality(quality);
    if (!rawBase64) continue;
    const dataUrl = rawBase64.startsWith("data:") ? rawBase64 : buildJpegDataUrl(rawBase64);
    if (dataUrl.length <= MAX_AVATAR_LENGTH && isValidAvatarDataUrl(dataUrl)) {
      return dataUrl;
    }
  }
  return null;
}

export type ProfileValidationResult =
  | { ok: true; profile: ReaderProfile }
  | { ok: false; reason: "empty_name" | "name_too_long" | "invalid_name" | "invalid_avatar" };

/** Validates a profile draft against `@moingaymotdoan/core/profile` (`parseProfile`). */
export function validateProfileDraft(
  rawName: string,
  rawAvatar: string | null,
): ProfileValidationResult {
  const normalized = rawName.normalize("NFC").trim();
  if (normalized.length === 0) {
    return { ok: false, reason: "empty_name" };
  }
  if ([...normalized].length > MAX_NAME_LENGTH) {
    return { ok: false, reason: "name_too_long" };
  }
  if (rawAvatar !== null && !isValidAvatarDataUrl(rawAvatar)) {
    return { ok: false, reason: "invalid_avatar" };
  }
  const parsed = parseProfile({ name: normalized, avatar: rawAvatar });
  if (!parsed) {
    return { ok: false, reason: "invalid_name" };
  }
  return { ok: true, profile: parsed };
}

/** Human-readable file size formatter (e.g. `12.4 MB`, `840 KB`). */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(mb >= 100 ? 0 : 1)} MB`;
}

export type EbookBundleLink = {
  slug: string;
  name: string;
  books: number;
  chapters: number;
  conciseUrl: string;
  fullTextUrl: string;
};

/**
 * Builds canonical EPUB download URLs matching `lib/ebook/bundles.ts` and `apps/web/src/pages/ebook-page.tsx`.
 */
export function buildEbookBundles(
  locale: Locale,
  baseUrl: string,
): { pageUrl: string; bundles: readonly EbookBundleLink[] } {
  const origin = baseUrl.replace(/\/+$/u, "");
  const pageUrl = locale === "en" ? `${origin}/en/ebook` : `${origin}/ebook`;
  const prefix = locale === "en" ? `${origin}/en/ebook` : `${origin}/ebook`;
  const fullSuffix = locale === "en" ? "-full-text" : "-nguyen-van";

  const specs =
    locale === "en"
      ? [
          { slug: "complete", name: "Complete Bible", books: 66, chapters: 1189 },
          { slug: "old-testament", name: "Old Testament", books: 39, chapters: 929 },
          { slug: "new-testament", name: "New Testament", books: 27, chapters: 260 },
        ]
      : [
          { slug: "tat-ca", name: "Trọn bộ", books: 66, chapters: 1189 },
          { slug: "cuu-uoc", name: "Cựu Ước", books: 39, chapters: 929 },
          { slug: "tan-uoc", name: "Tân Ước", books: 27, chapters: 260 },
        ];

  return {
    pageUrl,
    bundles: specs.map((spec) => ({
      ...spec,
      conciseUrl: `${prefix}/${spec.slug}.epub`,
      fullTextUrl: `${prefix}/${spec.slug}${fullSuffix}.epub`,
    })),
  };
}
