import {
  createContentClient,
  dataUrl,
  type ChapterView,
  type ContentClient,
  type Toc,
  type WorshipDatasetName,
} from "@moingaymotdoan/core/content";
import type { Locale } from "@moingaymotdoan/core/i18n";
import type { MoodIndex, MoodView } from "@moingaymotdoan/core/moods";
import type { KtddDataset, ThanhCaDataset, TinDieuDataset, TvchhDataset } from "@moingaymotdoan/core/worship";
import { getContentBaseUrl } from "../config/env";
import { createSqliteOfflinePackReader, type OfflinePackReader } from "./offline-pack";

const CONTENT_CACHE_DIR = "mmdd-content-cache";

/** Persistent JSON disk cache seam (backed by `expo-file-system` in prod, in-memory in tests). */
export type JsonDiskCache = {
  read<T>(cacheKey: string): Promise<T | null>;
  write<T>(cacheKey: string, value: T): Promise<void>;
  clear(): Promise<void>;
};

export type MobileContentClientOptions = {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  remoteClient?: ContentClient;
  sqliteReader?: OfflinePackReader;
  diskCache?: JsonDiskCache;
};

/** Maps a static data path (e.g. `/data/en/genesis/1.json`) to a safe flat filename inside the cache directory. */
export function cacheFileKey(dataPath: string): string {
  return dataPath
    .replace(/^\/+/u, "")
    .replace(/[^a-zA-Z0-9._-]+/gu, "__");
}

function getFileSystemModule() {
  return require("expo-file-system") as typeof import("expo-file-system");
}

/** `JsonDiskCache` backed by `expo-file-system` under `Paths.cache/mmdd-content-cache`. */
export function createFileSystemJsonCache(): JsonDiskCache {
  const getDir = () => {
    const { Directory, Paths } = getFileSystemModule();
    return new Directory(Paths.cache, CONTENT_CACHE_DIR);
  };

  return {
    async read<T>(cacheKey: string): Promise<T | null> {
      try {
        const { File } = getFileSystemModule();
        const file = new File(getDir(), cacheFileKey(cacheKey));
        if (!file.exists) return null;
        const text = await file.text();
        return JSON.parse(text) as T;
      } catch {
        return null;
      }
    },
    async write<T>(cacheKey: string, value: T): Promise<void> {
      try {
        const { File } = getFileSystemModule();
        const dir = getDir();
        if (!dir.exists) {
          dir.create({ intermediates: true, idempotent: true });
        }
        const file = new File(dir, cacheFileKey(cacheKey));
        await file.write(JSON.stringify(value));
      } catch {
        // Disk cache write failures are non-fatal; callers already have the fresh response.
      }
    },
    async clear(): Promise<void> {
      try {
        const dir = getDir();
        if (dir.exists) dir.delete();
      } catch {
        // ignore
      }
    },
  };
}

export async function clearContentDiskCache(): Promise<void> {
  await createFileSystemJsonCache().clear();
}

/**
 * Hybrid 2-layer mobile `ContentClient`:
 * 1. Checks installed local SQLite offline pack (`expo-sqlite`) first for instant zero-network reads.
 * 2. Otherwise fetches static JSON via `@moingaymotdoan/core/content` (`createContentClient` + `dataUrl`)
 *    and caches every successful response on disk (`expo-file-system`) so previously opened chapters,
 *    moods, and worship datasets continue working offline automatically.
 */
export function createMobileContentClient(options: MobileContentClientOptions = {}): ContentClient {
  const remote =
    options.remoteClient ??
    createContentClient({
      baseUrl: options.baseUrl ?? getContentBaseUrl(),
      fetchImpl: options.fetchImpl,
    });
  const sqlite = options.sqliteReader ?? createSqliteOfflinePackReader();
  const disk = options.diskCache ?? createFileSystemJsonCache();

  async function resolveRequired<T>(
    cacheKey: string,
    fromSqlite: () => Promise<T | null>,
    fromRemote: () => Promise<T>,
  ): Promise<T> {
    const packed = await fromSqlite();
    if (packed !== null) return packed;

    try {
      const fresh = await fromRemote();
      await disk.write(cacheKey, fresh);
      return fresh;
    } catch (err) {
      const cached = await disk.read<T>(cacheKey);
      if (cached !== null) return cached;
      throw err;
    }
  }

  async function resolveOptional<T>(
    cacheKey: string,
    fromSqlite: () => Promise<T | null>,
    fromRemote: () => Promise<T | null>,
  ): Promise<T | null> {
    const packed = await fromSqlite();
    if (packed !== null) return packed;

    try {
      const fresh = await fromRemote();
      if (fresh !== null) {
        await disk.write(cacheKey, fresh);
      }
      return fresh;
    } catch (err) {
      const cached = await disk.read<T>(cacheKey);
      if (cached !== null) return cached;
      throw err;
    }
  }

  const worship = <T>(name: WorshipDatasetName, remoteFn: () => Promise<T>): Promise<T> =>
    resolveRequired<T>(
      dataUrl.worship(name),
      () => sqlite.getWorship<T>(name),
      remoteFn,
    );

  return {
    getToc: (locale: Locale = "vi"): Promise<Toc> =>
      resolveRequired(dataUrl.toc(locale), () => sqlite.getToc(locale), () => remote.getToc(locale)),

    getChapter: (args: { slug: string; number: number; locale?: Locale }): Promise<ChapterView | null> => {
      const locale = args.locale ?? "vi";
      return resolveOptional(
        dataUrl.chapter({ ...args, locale }),
        () => sqlite.getChapter({ slug: args.slug, number: args.number, locale }),
        () => remote.getChapter({ ...args, locale }),
      );
    },

    getMoodIndex: (locale: Locale = "vi"): Promise<MoodIndex> =>
      resolveRequired(
        dataUrl.moodIndex(locale),
        () => sqlite.getMoodIndex(locale),
        () => remote.getMoodIndex(locale),
      ),

    getMood: (slug: string, locale: Locale = "vi"): Promise<MoodView | null> =>
      resolveOptional(
        dataUrl.mood(slug, locale),
        () => sqlite.getMood(slug, locale),
        () => remote.getMood(slug, locale),
      ),

    getThanhCa: (): Promise<ThanhCaDataset> => worship("thanh-ca", () => remote.getThanhCa()),
    getTvchh: (): Promise<TvchhDataset> => worship("tvchh", () => remote.getTvchh()),
    getKtdd: (): Promise<KtddDataset> => worship("ktdd", () => remote.getKtdd()),
    getTinDieu: (): Promise<TinDieuDataset> => worship("tin-dieu", () => remote.getTinDieu()),
  };
}
