import type { ChapterView, ContentClient, Toc } from "@moingaymotdoan/core/content";
import type { MoodIndex, MoodView } from "@moingaymotdoan/core/moods";
import type { KtddDataset, ThanhCaDataset, TinDieuDataset, TvchhDataset } from "@moingaymotdoan/core/worship";
import { describe, expect, it, vi } from "vitest";
import { cacheFileKey, createMobileContentClient, type JsonDiskCache } from "./content-client";
import {
  fetchOfflinePackManifest,
  parseOfflinePackManifest,
  resolvePackDownloadUrl,
  sanitizeFtsQuery,
  swapPackFilesAtomically,
  type OfflinePackReader,
  type PackSwapFileLike,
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

  it("falls back to disk cache on remote 5xx errors while returning null on 404", async () => {
    const sqlite = createEmptySqliteReader();
    const remote = createStubRemote();
    const disk = createMemoryDiskCache();

    const client = createMobileContentClient({
      sqliteReader: sqlite,
      remoteClient: remote,
      diskCache: disk,
    });

    // Populate disk cache with a valid chapter first.
    expect(await client.getChapter({ slug: "sang-the-ky", number: 1, locale: "vi" })).toEqual(
      SAMPLE_CHAPTER,
    );

    // Server returns HTTP 500 -> remote throws -> disk cache serves cached chapter.
    vi.mocked(remote.getChapter).mockRejectedValueOnce(new Error("HTTP 500"));
    expect(await client.getChapter({ slug: "sang-the-ky", number: 1, locale: "vi" })).toEqual(
      SAMPLE_CHAPTER,
    );

    // Server returns 404 -> remote returns null -> client returns null (not stale cache).
    vi.mocked(remote.getChapter).mockResolvedValueOnce(null);
    expect(await client.getChapter({ slug: "sang-the-ky", number: 999, locale: "vi" })).toBeNull();
  });
});

describe("offline-pack pure helpers", () => {
  it("sanitizes arbitrary input and hyphenated Vietnamese Bible names into FTS5 prefix queries", () => {
    expect(sanitizeFtsQuery('  "bình an" (Chúa) : 123* ')).toBe('"bình"* "an"* "Chúa"* "123"*');
    expect(sanitizeFtsQuery("Giê-hô-va")).toBe('"Giê"* "hô"* "va"*');
    expect(sanitizeFtsQuery("Thi-thiên 23")).toBe('"Thi"* "thiên"* "23"*');
    expect(sanitizeFtsQuery("A-đam và Ê-đen")).toBe('"A"* "đam"* "và"* "Ê"* "đen"*');
    expect(sanitizeFtsQuery('   """ ---  ')).toBe("");
  });

  it("rejects manifest fetch cleanly when no pack URL is configured", async () => {
    await expect(fetchOfflinePackManifest("")).rejects.toThrow("not configured");
  });

  it("swaps pack files atomically and rolls back .bak even when File.move() mutates source.uri in place", async () => {
    class FakeExpoFile implements PackSwapFileLike {
      uri: string;
      private readonly fs: Map<string, string>;

      constructor(fs: Map<string, string>, uri: string) {
        this.fs = fs;
        this.uri = uri;
      }

      get exists(): boolean {
        return this.fs.has(this.uri);
      }

      move(dest: PackSwapFileLike): void {
        const target = dest as FakeExpoFile;
        const data = this.fs.get(this.uri);
        if (data === undefined) {
          throw new Error(`Missing source file: ${this.uri}`);
        }
        this.fs.delete(this.uri);
        this.fs.set(target.uri, data);
        // Mirror Expo FileSystem's File.move() in-place `.uri` mutation!
        this.uri = target.uri;
      }

      delete(): void {
        this.fs.delete(this.uri);
      }
    }

    // Happy path: replaces v1 with v2 and removes backup.
    const fsOk = new Map<string, string>([
      ["pack.db.tmp", "v2-db"],
      ["pack.db", "v1-db"],
    ]);
    await swapPackFilesAtomically({
      getTmpFile: () => new FakeExpoFile(fsOk, "pack.db.tmp"),
      getDestFile: () => new FakeExpoFile(fsOk, "pack.db"),
      getBakFile: () => new FakeExpoFile(fsOk, "pack.db.bak"),
      verifyInstalled: async () => fsOk.get("pack.db") === "v2-db",
    });
    expect(fsOk.get("pack.db")).toBe("v2-db");
    expect(fsOk.has("pack.db.bak")).toBe(false);
    expect(fsOk.has("pack.db.tmp")).toBe(false);

    // Verification failure: rolls back v1 cleanly from .bak to pack.db.
    const fsBad = new Map<string, string>([
      ["pack.db.tmp", "corrupt-v2"],
      ["pack.db", "v1-db"],
    ]);
    const beforeRollback = vi.fn(async () => {});
    await expect(
      swapPackFilesAtomically({
        getTmpFile: () => new FakeExpoFile(fsBad, "pack.db.tmp"),
        getDestFile: () => new FakeExpoFile(fsBad, "pack.db"),
        getBakFile: () => new FakeExpoFile(fsBad, "pack.db.bak"),
        beforeRollback,
        verifyInstalled: async () => false,
      }),
    ).rejects.toThrow("failed verification");
    expect(beforeRollback).toHaveBeenCalledTimes(1);
    expect(fsBad.get("pack.db")).toBe("v1-db");
    expect(fsBad.has("pack.db.bak")).toBe(false);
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
