import type { ChapterView, ContentClient, Toc } from "@moingaymotdoan/core/content";
import type { MoodIndex, MoodView } from "@moingaymotdoan/core/moods";
import type { KtddDataset, ThanhCaDataset, TinDieuDataset, TvchhDataset } from "@moingaymotdoan/core/worship";
import { describe, expect, it, vi } from "vitest";
import { cacheFileKey, createMobileContentClient, type JsonDiskCache } from "./content-client";
import {
  parseOfflinePackManifest,
  resolvePackDownloadUrl,
  sanitizeFtsQuery,
  type OfflinePackReader,
} from "./offline-pack";

const SAMPLE_TOC: Toc = {
  books: [
    {
      book: { order: 1, code: "GEN", slug: "sang-the-ky", name: "Sáng-thế Ký" },
      chapters: [{ number: 1, title: "Sáng tạo trời đất" }],
    },
  ],
};

const SAMPLE_CHAPTER: ChapterView = {
  book: { order: 1, code: "GEN", slug: "sang-the-ky", name: "Sáng-thế Ký" },
  number: 1,
  title: "Sáng tạo trời đất",
  sections: [],
  opinions: [],
  verses: [{ number: 1, text: "Ban đầu Đức Chúa Trời dựng nên trời đất." }],
  prev: null,
  next: null,
};

function createMemoryDiskCache(): JsonDiskCache & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    async read<T>(key: string) {
      const raw = map.get(cacheFileKey(key));
      return raw ? (JSON.parse(raw) as T) : null;
    },
    async write<T>(key: string, value: T) {
      map.set(cacheFileKey(key), JSON.stringify(value));
    },
    async clear() {
      map.clear();
    },
  };
}

function createEmptySqliteReader(): OfflinePackReader {
  return {
    getToc: vi.fn(async () => null),
    getChapter: vi.fn(async () => null),
    getMoodIndex: vi.fn(async () => null),
    getMood: vi.fn(async () => null),
    getWorship: vi.fn(async () => null),
  };
}

function createStubRemote(): ContentClient {
  return {
    getToc: vi.fn(async () => SAMPLE_TOC),
    getChapter: vi.fn(async () => SAMPLE_CHAPTER),
    getMoodIndex: vi.fn(async () => ({ groups: [], moods: [] }) satisfies MoodIndex),
    getMood: vi.fn(async () => null as MoodView | null),
    getThanhCa: vi.fn(async () => ({ categories: [], songs: [] }) as unknown as ThanhCaDataset),
    getTvchh: vi.fn(async () => ({ songs: [] }) as unknown as TvchhDataset),
    getKtdd: vi.fn(async () => ({ readings: [] }) as unknown as KtddDataset),
    getTinDieu: vi.fn(
      async () => ({ creed: { title: "", clauses: [] }, liturgy: {} }) as unknown as TinDieuDataset,
    ),
  };
}

describe("createMobileContentClient hybrid cache", () => {
  it("prefers installed SQLite offline pack before hitting network", async () => {
    const sqlite = createEmptySqliteReader();
    vi.mocked(sqlite.getChapter).mockResolvedValueOnce(SAMPLE_CHAPTER);
    const remote = createStubRemote();
    const disk = createMemoryDiskCache();

    const client = createMobileContentClient({
      sqliteReader: sqlite,
      remoteClient: remote,
      diskCache: disk,
    });

    const chapter = await client.getChapter({ slug: "sang-the-ky", number: 1, locale: "vi" });
    expect(chapter).toEqual(SAMPLE_CHAPTER);
    expect(remote.getChapter).not.toHaveBeenCalled();
    expect(disk.map.size).toBe(0);
  });

  it("writes successful network reads to disk cache and serves them offline later", async () => {
    const sqlite = createEmptySqliteReader();
    const remote = createStubRemote();
    const disk = createMemoryDiskCache();

    const client = createMobileContentClient({
      sqliteReader: sqlite,
      remoteClient: remote,
      diskCache: disk,
    });

    // First call online populates disk cache.
    const onlineToc = await client.getToc("vi");
    expect(onlineToc).toEqual(SAMPLE_TOC);
    const onlineChapter = await client.getChapter({ slug: "sang-the-ky", number: 1, locale: "vi" });
    expect(onlineChapter).toEqual(SAMPLE_CHAPTER);
    expect(disk.map.size).toBe(2);

    // Go offline: network throws, disk cache serves transparently.
    vi.mocked(remote.getToc).mockRejectedValueOnce(new TypeError("Network request failed"));
    vi.mocked(remote.getChapter).mockRejectedValueOnce(new TypeError("Network request failed"));

    expect(await client.getToc("vi")).toEqual(SAMPLE_TOC);
    expect(await client.getChapter({ slug: "sang-the-ky", number: 1, locale: "vi" })).toEqual(
      SAMPLE_CHAPTER,
    );
  });

  it("rethrows network error when neither SQLite nor disk cache has the resource", async () => {
    const sqlite = createEmptySqliteReader();
    const remote = createStubRemote();
    const disk = createMemoryDiskCache();
    vi.mocked(remote.getToc).mockRejectedValueOnce(new TypeError("Offline"));

    const client = createMobileContentClient({
      sqliteReader: sqlite,
      remoteClient: remote,
      diskCache: disk,
    });

    await expect(client.getToc("en")).rejects.toThrow("Offline");
  });
});

describe("offline-pack pure helpers", () => {
  it("sanitizes arbitrary input into safe FTS5 prefix queries", () => {
    expect(sanitizeFtsQuery('  "bình an" (Chúa) : 123* ')).toBe('"bình"* "an"* "Chúa"* "123"*');
    expect(sanitizeFtsQuery('   """   ')).toBe("");
  });

  it("parses valid manifest.json and resolves relative .db URLs", () => {
    const parsed = parseOfflinePackManifest({
      schemaVersion: 1,
      generatedAt: "2026-12-25T00:00:00.000Z",
      packs: {
        vi: {
          locale: "vi",
          file: "moingaymotdoan-vi.db",
          bytes: 1024,
          sha256: "abc123",
          books: 66,
          chapters: 1189,
          moods: 100,
          worshipDatasets: 4,
          worshipItems: 1405,
        },
      },
    });

    expect(parsed?.schemaVersion).toBe(1);
    expect(parsed?.packs.vi?.chapters).toBe(1189);
    expect(
      resolvePackDownloadUrl(
        "https://moingaymotdoan.xyz/mobile-pack/manifest.json",
        "moingaymotdoan-vi.db",
      ),
    ).toBe("https://moingaymotdoan.xyz/mobile-pack/moingaymotdoan-vi.db");
    expect(parseOfflinePackManifest({ broken: true })).toBeNull();
  });
});
