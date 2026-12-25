import type { ChapterView, Toc, TocChapter, WorshipDatasetName } from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import type { MoodIndex, MoodView } from "@moingaymotdoan/core/moods";
import type { SQLiteDatabase } from "expo-sqlite";
import { getOfflinePackManifestUrl } from "../config/env";

export const OFFLINE_PACK_SCHEMA_VERSION = 1;
const PACK_DIR_NAME = "offline-packs";

export type OfflinePackEntry = {
  locale: Locale;
  file: string;
  bytes: number;
  sha256: string;
  books: number;
  chapters: number;
  moods: number;
  worshipDatasets: number;
  worshipItems: number;
};

export type OfflinePackManifest = {
  schemaVersion: number;
  generatedAt: string;
  packs: Partial<Record<Locale, OfflinePackEntry>>;
};

export type OfflinePackStatus = {
  installed: boolean;
  locale: Locale;
  fileSizeBytes: number;
  schemaVersion: number | null;
  generatedAt: string | null;
  bookCount: number;
  chapterCount: number;
  moodCount: number;
  worshipItems: number;
};

export type OfflinePackProgress = {
  bytesWritten: number;
  totalBytes: number;
  /** Value in `[0, 1]`, or `0` when server omits `Content-Length`. */
  fraction: number;
};

export type OfflineSearchHit = {
  bookSlug: string;
  bookName: string;
  chapterNumber: number;
  title: string;
  snippet: string;
};

/** Read seam consumed by `content-client.ts` (and mockable in unit tests). */
export type OfflinePackReader = {
  getToc(locale: Locale): Promise<Toc | null>;
  getChapter(args: { slug: string; number: number; locale: Locale }): Promise<ChapterView | null>;
  getMoodIndex(locale: Locale): Promise<MoodIndex | null>;
  getMood(slug: string, locale: Locale): Promise<MoodView | null>;
  getWorship<T>(dataset: WorshipDatasetName): Promise<T | null>;
};

export function packFileName(locale: Locale): string {
  return `moingaymotdoan-${locale}.db`;
}

/**
 * Escapes arbitrary user input into a safe FTS5 prefix-search query so quotes, colons,
 * hyphens, or boolean keywords never trigger an SQLite FTS5 syntax error.
 * Replaces punctuation/hyphens with spaces BEFORE splitting so hyphenated Vietnamese Bible
 * names ("Giê-hô-va", "Thi-thiên", "A-đam", "Ê-đen") match `unicode61` FTS5 tokens cleanly.
 */
export function sanitizeFtsQuery(raw: string): string {
  const tokens = raw
    .replace(/["'*^():-]+/gu, " ")
    .trim()
    .split(/\s+/u)
    .filter((t) => t.length > 0);
  if (tokens.length === 0) return "";
  return tokens.map((token) => `"${token}"*`).join(" ");
}

/** Minimal file seam for testable atomic pack swaps with rollback. */
export type PackSwapFileLike = {
  readonly exists: boolean;
  move(dest: PackSwapFileLike): void | Promise<void>;
  delete(): void;
};

/**
 * Safely replaces an installed pack file with a verified downloaded `.tmp` file:
 * backs up any existing pack to `.bak`, moves `.tmp` into place, runs `verifyInstalled`,
 * and restores `.bak` if either the move or verification fails.
 *
 * Uses factory getters so every operation instantiates a fresh `File` handle at the intended path
 * (Expo's `File.move()` mutates the source `File` object's `.uri` in place).
 */
export async function swapPackFilesAtomically(args: {
  getTmpFile: () => PackSwapFileLike;
  getDestFile: () => PackSwapFileLike;
  getBakFile: () => PackSwapFileLike;
  beforeRollback?: () => Promise<void>;
  verifyInstalled: () => Promise<boolean>;
}): Promise<void> {
  const { getTmpFile, getDestFile, getBakFile, beforeRollback, verifyInstalled } = args;

  const staleInitialBak = getBakFile();
  if (staleInitialBak.exists) {
    staleInitialBak.delete();
  }

  const existingDest = getDestFile();
  const hadExisting = existingDest.exists;
  if (hadExisting) {
    await existingDest.move(getBakFile());
  }

  try {
    await getTmpFile().move(getDestFile());
    const verified = await verifyInstalled();
    if (!verified) {
      throw new Error("Installed offline pack failed verification");
    }
    const backupAfterSuccess = getBakFile();
    if (backupAfterSuccess.exists) {
      try {
        backupAfterSuccess.delete();
      } catch {
        // Non-fatal stale backup cleanup failure.
      }
    }
  } catch (err) {
    if (beforeRollback) {
      await beforeRollback().catch(() => {});
    }
    const failedDest = getDestFile();
    if (failedDest.exists) {
      try {
        failedDest.delete();
      } catch {
        // ignore
      }
    }
    const backup = getBakFile();
    if (hadExisting && backup.exists) {
      await backup.move(getDestFile());
    }
    throw err;
  }
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parsePackEntry(raw: unknown): OfflinePackEntry | null {
  if (!isObjectRecord(raw)) return null;
  if (raw.locale !== "vi" && raw.locale !== "en") return null;
  if (typeof raw.file !== "string" || !raw.file) return null;
  if (typeof raw.bytes !== "number" || typeof raw.sha256 !== "string") return null;
  return {
    locale: raw.locale,
    file: raw.file,
    bytes: raw.bytes,
    sha256: raw.sha256,
    books: typeof raw.books === "number" ? raw.books : 0,
    chapters: typeof raw.chapters === "number" ? raw.chapters : 0,
    moods: typeof raw.moods === "number" ? raw.moods : 0,
    worshipDatasets: typeof raw.worshipDatasets === "number" ? raw.worshipDatasets : 0,
    worshipItems: typeof raw.worshipItems === "number" ? raw.worshipItems : 0,
  };
}

export function parseOfflinePackManifest(raw: unknown): OfflinePackManifest | null {
  if (!isObjectRecord(raw)) return null;
  if (typeof raw.schemaVersion !== "number" || typeof raw.generatedAt !== "string") return null;
  if (!isObjectRecord(raw.packs)) return null;
  const packs: Partial<Record<Locale, OfflinePackEntry>> = {};
  for (const locale of ["vi", "en"] as const) {
    const parsed = parsePackEntry(raw.packs[locale]);
    if (parsed) packs[locale] = parsed;
  }
  return {
    schemaVersion: raw.schemaVersion,
    generatedAt: raw.generatedAt,
    packs,
  };
}

/** Resolves a pack `.db` file URL relative to the manifest URL. */
export function resolvePackDownloadUrl(manifestUrl: string, file: string): string {
  return new URL(file, manifestUrl).toString();
}

export async function fetchOfflinePackManifest(
  manifestUrl: string = getOfflinePackManifestUrl(),
  fetchImpl: typeof fetch = (...args) => fetch(...args),
): Promise<OfflinePackManifest> {
  if (!manifestUrl.trim()) {
    throw new Error("Offline pack URL is not configured");
  }
  const res = await fetchImpl(manifestUrl);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const parsed = parseOfflinePackManifest(await res.json());
  if (!parsed) {
    throw new Error("Invalid offline pack manifest");
  }
  return parsed;
}

function getFileSystemModule() {
  return require("expo-file-system") as typeof import("expo-file-system");
}

function getSQLiteModule() {
  return require("expo-sqlite") as typeof import("expo-sqlite");
}

function getPackDirectory() {
  const { Directory, Paths } = getFileSystemModule();
  return new Directory(Paths.document, PACK_DIR_NAME);
}

function getPackFile(locale: Locale) {
  const { File } = getFileSystemModule();
  return new File(getPackDirectory(), packFileName(locale));
}

function uriToFsPath(uri: string): string {
  return decodeURIComponent(uri.replace(/^file:\/\//u, ""));
}

const openHandles = new Map<Locale, Promise<SQLiteDatabase | null>>();

async function closePackHandle(locale: Locale): Promise<void> {
  const existing = openHandles.get(locale);
  if (!existing) return;
  openHandles.delete(locale);
  const db = await existing.catch(() => null);
  if (db) {
    await db.closeAsync().catch(() => {});
  }
}

/** Opens the installed offline SQLite pack for `locale`, or returns `null` if not installed. */
export async function openOfflinePackDb(locale: Locale): Promise<SQLiteDatabase | null> {
  const packFile = getPackFile(locale);
  if (!packFile.exists || packFile.size === 0) {
    await closePackHandle(locale);
    return null;
  }

  const cached = openHandles.get(locale);
  if (cached) return cached;

  const opening = (async (): Promise<SQLiteDatabase | null> => {
    try {
      const SQLite = getSQLiteModule();
      const dirPath = uriToFsPath(getPackDirectory().uri);
      return await SQLite.openDatabaseAsync(packFileName(locale), { useNewConnection: false }, dirPath);
    } catch {
      openHandles.delete(locale);
      return null;
    }
  })();

  openHandles.set(locale, opening);
  return opening;
}

function emptyStatus(locale: Locale): OfflinePackStatus {
  return {
    installed: false,
    locale,
    fileSizeBytes: 0,
    schemaVersion: null,
    generatedAt: null,
    bookCount: 0,
    chapterCount: 0,
    moodCount: 0,
    worshipItems: 0,
  };
}

/** Inspects whether an offline SQLite pack is installed for `locale` and reads its `meta` table. */
export async function getOfflinePackStatus(locale: Locale): Promise<OfflinePackStatus> {
  const file = getPackFile(locale);
  if (!file.exists || file.size === 0) {
    return emptyStatus(locale);
  }
  const db = await openOfflinePackDb(locale);
  if (!db) return emptyStatus(locale);

  try {
    const rows = await db.getAllAsync<{ key: string; value: string }>("SELECT key, value FROM meta");
    const meta = new Map(rows.map((r) => [r.key, r.value]));
    const schemaVersion = Number(meta.get("schemaVersion") ?? "0") || null;
    return {
      installed: true,
      locale,
      fileSizeBytes: file.size,
      schemaVersion,
      generatedAt: meta.get("generatedAt") ?? null,
      bookCount: Number(meta.get("bookCount") ?? "0") || 0,
      chapterCount: Number(meta.get("chapterCount") ?? "0") || 0,
      moodCount: Number(meta.get("moodCount") ?? "0") || 0,
      worshipItems: Number(meta.get("worshipItems") ?? "0") || 0,
    };
  } catch {
    return emptyStatus(locale);
  }
}

/**
 * Downloads, SHA-256 verifies, and atomically installs the offline SQLite pack for `locale`.
 * Uses `scripts/build-mobile-pack.mjs`'s `manifest.json` + `moingaymotdoan-{locale}.db` contract.
 */
export async function downloadOfflinePack(
  locale: Locale,
  onProgress?: (progress: OfflinePackProgress) => void,
  options: { manifestUrl?: string; signal?: AbortSignal } = {},
): Promise<OfflinePackStatus> {
  const manifestUrl = options.manifestUrl ?? getOfflinePackManifestUrl();
  const manifest = await fetchOfflinePackManifest(manifestUrl);
  if (manifest.schemaVersion !== OFFLINE_PACK_SCHEMA_VERSION) {
    throw new Error(`Unsupported offline pack schema version: ${manifest.schemaVersion}`);
  }
  const entry = manifest.packs[locale];
  if (!entry) {
    throw new Error(`Offline pack for locale "${locale}" not found in manifest`);
  }

  const { File } = getFileSystemModule();
  const dir = getPackDirectory();
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }

  const tmpFile = new File(dir, `${packFileName(locale)}.tmp`);
  if (tmpFile.exists) tmpFile.delete();

  const downloadUrl = resolvePackDownloadUrl(manifestUrl, entry.file);
  const task = File.createDownloadTask(downloadUrl, tmpFile, {
    signal: options.signal,
    onProgress: ({ bytesWritten, totalBytes }) => {
      const denom = totalBytes > 0 ? totalBytes : entry.bytes;
      const fraction = denom > 0 ? Math.min(1, Math.max(0, bytesWritten / denom)) : 0;
      onProgress?.({ bytesWritten, totalBytes: denom, fraction });
    },
  });

  try {
    const downloaded = await task.downloadAsync();
    if (!downloaded || !tmpFile.exists) {
      throw new Error("Download did not complete");
    }

    if (entry.sha256) {
      const actualHash = (await tmpFile.digest("SHA-256")).toLowerCase();
      if (actualHash !== entry.sha256.toLowerCase()) {
        throw new Error("Downloaded offline pack checksum mismatch");
      }
    }

    await closePackHandle(locale);

    let verifiedStatus: OfflinePackStatus | null = null;
    await swapPackFilesAtomically({
      getTmpFile: () => new File(dir, `${packFileName(locale)}.tmp`),
      getDestFile: () => getPackFile(locale),
      getBakFile: () => new File(dir, `${packFileName(locale)}.bak`),
      beforeRollback: () => closePackHandle(locale),
      verifyInstalled: async () => {
        const status = await getOfflinePackStatus(locale);
        verifiedStatus = status;
        return status.installed;
      },
    });

    const finalStatus = verifiedStatus ?? (await getOfflinePackStatus(locale));
    onProgress?.({
      bytesWritten: finalStatus.fileSizeBytes,
      totalBytes: finalStatus.fileSizeBytes,
      fraction: 1,
    });
    return finalStatus;
  } catch (err) {
    if (tmpFile.exists) {
      try {
        tmpFile.delete();
      } catch {
        // ignore cleanup errors
      }
    }
    throw err;
  } finally {
    task.release();
  }
}

/** Removes the installed offline SQLite pack for `locale` and frees disk space. */
export async function removeOfflinePack(locale: Locale): Promise<void> {
  await closePackHandle(locale);
  const { File } = getFileSystemModule();
  const dir = getPackDirectory();
  const baseName = packFileName(locale);
  for (const suffix of ["", "-wal", "-shm", ".tmp", ".bak"]) {
    const candidate = new File(dir, `${baseName}${suffix}`);
    if (candidate.exists) {
      try {
        candidate.delete();
      } catch {
        // ignore
      }
    }
  }
}

/** Full-text diacritic-tolerant FTS5 search over installed offline chapters (`chapters_fts`). */
export async function searchOfflineChapters(
  locale: Locale,
  query: string,
  limit = 25,
): Promise<OfflineSearchHit[]> {
  const fts = sanitizeFtsQuery(query);
  if (!fts) return [];

  const db = await openOfflinePackDb(locale);
  if (!db) return [];

  try {
    const rows = await db.getAllAsync<{
      book_slug: string;
      book_name: string;
      chapter_number: number;
      title: string;
      snippet: string;
    }>(
      `SELECT book_slug, book_name, chapter_number, title,
              snippet(chapters_fts, -1, '', '', '…', 18) AS snippet
       FROM chapters_fts
       WHERE chapters_fts MATCH ?
       ORDER BY bm25(chapters_fts)
       LIMIT ?`,
      [fts, limit],
    );
    return rows.map((row) => ({
      bookSlug: row.book_slug,
      bookName: row.book_name,
      chapterNumber: row.chapter_number,
      title: row.title,
      snippet: row.snippet,
    }));
  } catch {
    return [];
  }
}

/** `OfflinePackReader` wired directly to the installed `expo-sqlite` pack tables. */
export function createSqliteOfflinePackReader(): OfflinePackReader {
  return {
    async getToc(locale: Locale): Promise<Toc | null> {
      const db = await openOfflinePackDb(locale);
      if (!db) return null;
      try {
        const rows = await db.getAllAsync<{
          book_order: number;
          code: string;
          slug: string;
          name: string;
          chapters_json: string;
        }>("SELECT book_order, code, slug, name, chapters_json FROM toc_books ORDER BY book_order ASC");
        if (rows.length === 0) return null;
        return {
          books: rows.map((r) => ({
            book: {
              order: r.book_order,
              code: r.code,
              slug: r.slug,
              name: r.name,
            },
            chapters: JSON.parse(r.chapters_json) as TocChapter[],
          })),
        };
      } catch {
        return null;
      }
    },

    async getChapter({ slug, number, locale }): Promise<ChapterView | null> {
      const db = await openOfflinePackDb(locale);
      if (!db) return null;
      try {
        const row = await db.getFirstAsync<{ view_json: string }>(
          "SELECT view_json FROM chapters WHERE book_slug = ? AND chapter_number = ? LIMIT 1",
          [slug, number],
        );
        return row ? (JSON.parse(row.view_json) as ChapterView) : null;
      } catch {
        return null;
      }
    },

    async getMoodIndex(locale: Locale): Promise<MoodIndex | null> {
      const db = await openOfflinePackDb(locale);
      if (!db) return null;
      try {
        const row = await db.getFirstAsync<{ index_json: string }>(
          "SELECT index_json FROM mood_index WHERE locale = ? LIMIT 1",
          [locale],
        );
        return row ? (JSON.parse(row.index_json) as MoodIndex) : null;
      } catch {
        return null;
      }
    },

    async getMood(slug: string, locale: Locale): Promise<MoodView | null> {
      const db = await openOfflinePackDb(locale);
      if (!db) return null;
      try {
        const row = await db.getFirstAsync<{ view_json: string }>(
          "SELECT view_json FROM moods WHERE slug = ? LIMIT 1",
          [slug],
        );
        return row ? (JSON.parse(row.view_json) as MoodView) : null;
      } catch {
        return null;
      }
    },

    async getWorship<T>(dataset: WorshipDatasetName): Promise<T | null> {
      // Worship datasets are identical across VI & EN packs; check whichever pack is installed.
      for (const locale of ["vi", "en"] as const) {
        const db = await openOfflinePackDb(locale);
        if (!db) continue;
        try {
          const row = await db.getFirstAsync<{ data_json: string }>(
            "SELECT data_json FROM worship WHERE dataset = ? LIMIT 1",
            [dataset],
          );
          if (row) return JSON.parse(row.data_json) as T;
        } catch {
          // Try next installed locale pack or fall back to network/disk cache.
        }
      }
      return null;
    },
  };
}
