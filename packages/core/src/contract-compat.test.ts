import { describe, expect, it } from "vitest";
import { BOOKS_VI, createContentClient, dataUrl, type ChapterView, type Toc } from "./content";
import {
  createHttpHistoryAdapter,
  createHttpProfileRemote,
  createHttpStreakMarksRemote,
  normalizeCompletePayload,
  normalizeSyncPayload,
  normalizeVisitPayload,
  type CompleteMutationResult,
  type HistorySnapshot,
  type VisitMutationResult,
} from "./history";
import type { MoodIndex, MoodView } from "./moods";
import { parseProfile, type ReaderProfile } from "./profile";
import { parseMarks, type StreakMarks } from "./streak";

/**
 * Contract backward-compatibility pin tests.
 * Mobile clients (Android / iOS) ship independently from web/API deploys, so every wire JSON
 * shape and static data endpoint URL must remain strictly backward-compatible.
 */
describe("API & static content JSON contract compatibility", () => {
  it("pins static content endpoint URLs for VI, EN, and worship datasets", () => {
    expect(dataUrl.toc("vi")).toBe("/data/toc.json");
    expect(dataUrl.toc("en")).toBe("/data/en/toc.json");
    expect(dataUrl.chapter({ slug: "sang-the-ky", number: 1, locale: "vi" })).toBe("/data/sang-the-ky/1.json");
    expect(dataUrl.chapter({ slug: "genesis", number: 1, locale: "en" })).toBe("/data/en/genesis/1.json");
    expect(dataUrl.moodIndex("vi")).toBe("/data/cam-xuc.json");
    expect(dataUrl.moodIndex("en")).toBe("/data/en/moods.json");
    expect(dataUrl.mood("binh-an", "vi")).toBe("/data/cam-xuc/binh-an.json");
    expect(dataUrl.mood("peace", "en")).toBe("/data/en/moods/peace.json");
    expect(dataUrl.worship("thanh-ca")).toBe("/data/worship/thanh-ca.json");
    expect(dataUrl.worship("tvchh")).toBe("/data/worship/tvchh.json");
    expect(dataUrl.worship("ktdd")).toBe("/data/worship/ktdd.json");
    expect(dataUrl.worship("tin-dieu")).toBe("/data/worship/tin-dieu.json");
  });

  it("pins Toc and ChapterView JSON shapes through createContentClient", async () => {
    const genesis = BOOKS_VI[0];
    const tocFixture: Toc = {
      books: [{ book: genesis, chapters: [{ number: 1, title: "Chúa dựng nên trời đất" }] }],
    };
    const chapterFixture: ChapterView = {
      book: genesis,
      number: 1,
      title: "Chúa dựng nên trời đất",
      verses: [{ number: 1, text: "Ban đầu Đức Chúa Trời dựng nên trời đất." }],
      sections: [
        {
          key: "story",
          heading: "Câu chuyện",
          paragraphs: [[{ kind: "text", text: "Ban đầu." }]],
        },
      ],
      opinions: [
        {
          name: "Augustine",
          body: [{ kind: "strong", children: [{ kind: "text", text: "Augustine" }] }],
          level: "cao",
          reason: "nguồn rõ ràng",
        },
      ],
      prev: null,
      next: { book: genesis, number: 2, title: "Vườn Ê-đen" },
    };

    const routes = new Map<string, unknown>([
      ["https://moingaymotdoan.xyz/data/toc.json", tocFixture],
      ["https://moingaymotdoan.xyz/data/sang-the-ky/1.json", chapterFixture],
    ]);

    const client = createContentClient({
      baseUrl: "https://moingaymotdoan.xyz/",
      fetchImpl: async (input) => {
        const body = routes.get(String(input));
        if (!body) return new Response(null, { status: 404 });
        return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
      },
    });

    const toc = await client.getToc("vi");
    expect(Object.keys(toc).sort()).toEqual(["books"]);
    expect(Object.keys(toc.books[0]).sort()).toEqual(["book", "chapters"]);
    expect(Object.keys(toc.books[0].book).sort()).toEqual(["code", "name", "order", "slug"]);
    expect(Object.keys(toc.books[0].chapters[0]).sort()).toEqual(["number", "title"]);

    const chapter = await client.getChapter({ slug: "sang-the-ky", number: 1, locale: "vi" });
    expect(chapter).not.toBeNull();
    expect(Object.keys(chapter!).sort()).toEqual([
      "book",
      "next",
      "number",
      "opinions",
      "prev",
      "sections",
      "title",
      "verses",
    ]);
    expect(await client.getChapter({ slug: "sang-the-ky", number: 999, locale: "vi" })).toBeNull();
  });

  it("pins MoodIndex and MoodView JSON shapes through createContentClient", async () => {
    const group = {
      id: "niem-vui",
      name: "Niềm vui & biết ơn",
      shortName: "Niềm vui",
      description: "Khi lòng nhẹ nhõm.",
    };
    const summary = {
      slug: "binh-an",
      title: "Bình an",
      groupId: "niem-vui",
      prompt: "Khi lòng cần sự bình an.",
      keywords: ["bình an"],
      books: ["Thi-thiên"],
      passageCount: 6,
    };
    const moodIndexFixture: MoodIndex = { groups: [group], moods: [summary] };
    const moodViewFixture: MoodView = {
      slug: "binh-an",
      title: "Bình an",
      group,
      prompt: summary.prompt,
      intro: "Lời mở đầu.",
      keywords: summary.keywords,
      passages: [
        {
          ref: {
            label: "Thi-thiên 23:1",
            book: BOOKS_VI[18],
            chapter: 23,
            verses: [{ number: 1, text: "Đức Giê-hô-va là Đấng chăn giữ tôi." }],
          },
          note: "Gợi ý suy ngẫm.",
          chapterTitle: "Chúa là Đấng chăn giữ tôi",
          hasChapter: true,
        },
      ],
      prayer: "Lạy Chúa, xin ban cho con sự bình an. Amen.",
      related: [],
      prev: null,
      next: { slug: "hy-vong", title: "Hy vọng" },
    };

    const routes = new Map<string, unknown>([
      ["https://moingaymotdoan.xyz/data/cam-xuc.json", moodIndexFixture],
      ["https://moingaymotdoan.xyz/data/cam-xuc/binh-an.json", moodViewFixture],
    ]);
    const client = createContentClient({
      baseUrl: "https://moingaymotdoan.xyz",
      fetchImpl: async (input) => {
        const body = routes.get(String(input));
        if (!body) return new Response(null, { status: 404 });
        return new Response(JSON.stringify(body), { status: 200 });
      },
    });

    const idx = await client.getMoodIndex("vi");
    expect(Object.keys(idx).sort()).toEqual(["groups", "moods"]);
    expect(Object.keys(idx.groups[0]).sort()).toEqual(["description", "id", "name", "shortName"]);
    expect(Object.keys(idx.moods[0]).sort()).toEqual([
      "books",
      "groupId",
      "keywords",
      "passageCount",
      "prompt",
      "slug",
      "title",
    ]);

    const view = await client.getMood("binh-an", "vi");
    expect(view).not.toBeNull();
    expect(Object.keys(view!).sort()).toEqual([
      "group",
      "intro",
      "keywords",
      "next",
      "passages",
      "prayer",
      "prev",
      "prompt",
      "related",
      "slug",
      "title",
    ]);
  });

  it("pins /history, /history/visit, /history/complete, /history/sync, /history/log/:id, DELETE /history shapes", async () => {
    const progressRow = {
      kind: "chapter" as const,
      itemKey: "sang-the-ky/1",
      bookSlug: "sang-the-ky",
      chapter: 1,
      title: "Chúa dựng nên trời đất",
      subtitle: "Sáng-thế Ký 1",
      firstReadAt: "2026-11-25T08:00:00.000Z",
      lastReadAt: "2026-11-25T08:00:00.000Z",
      readCount: 1,
      completed: false,
      completedAt: null,
    };
    const logRow = {
      id: "42",
      kind: "chapter" as const,
      itemKey: "sang-the-ky/1",
      bookSlug: "sang-the-ky",
      chapter: 1,
      title: "Chúa dựng nên trời đất",
      subtitle: "Sáng-thế Ký 1",
      readDate: "2026-11-25",
      readAt: "2026-11-25T08:00:00.000Z",
    };
    const snapshotFixture: HistorySnapshot = { progress: [progressRow], logs: [logRow] };
    const visitResultFixture: VisitMutationResult = { progress: progressRow, log: logRow };
    const completeResultFixture: CompleteMutationResult = {
      progress: { ...progressRow, completed: true, completedAt: "2026-11-25T08:05:00.000Z" },
    };

    const visitPayload = normalizeVisitPayload({
      kind: "chapter",
      itemKey: "sang-the-ky/1",
      bookSlug: "sang-the-ky",
      chapter: 1,
      title: "Chúa dựng nên trời đất",
      subtitle: "Sáng-thế Ký 1",
      readDate: "2026-11-25",
      readAt: "2026-11-25T08:00:00.000Z",
    });
    expect(visitPayload).not.toBeNull();
    expect(normalizeCompletePayload({ kind: "chapter", itemKey: "sang-the-ky/1", completed: true })).not.toBeNull();
    expect(normalizeSyncPayload({ items: [visitPayload] })).toEqual({ ok: true, items: [visitPayload] });

    const seenRequests: { method: string; url: string }[] = [];
    const adapter = createHttpHistoryAdapter({
      baseUrl: "https://api.moingaymotdoan.xyz",
      getAccessToken: async () => "jwt-token",
      fetchImpl: async (input, init) => {
        const method = init?.method ?? "GET";
        const url = String(input);
        seenRequests.push({ method, url });
        if (method === "GET" && url.endsWith("/history")) {
          return new Response(JSON.stringify(snapshotFixture), { status: 200 });
        }
        if (method === "POST" && url.endsWith("/history/visit")) {
          return new Response(JSON.stringify(visitResultFixture), { status: 200 });
        }
        if (method === "PATCH" && url.endsWith("/history/complete")) {
          return new Response(JSON.stringify(completeResultFixture), { status: 200 });
        }
        if (method === "POST" && url.endsWith("/history/sync")) {
          return new Response(JSON.stringify(snapshotFixture), { status: 200 });
        }
        if (method === "DELETE" && url.endsWith("/history/log/42")) {
          return new Response(JSON.stringify({ deleted: true }), { status: 200 });
        }
        if (method === "DELETE" && url.endsWith("/history")) {
          return new Response(JSON.stringify({ cleared: true }), { status: 200 });
        }
        return new Response(null, { status: 404 });
      },
    });

    const snap = await adapter.fetchHistory();
    expect(Object.keys(snap).sort()).toEqual(["logs", "progress"]);
    expect(Object.keys(snap.progress[0]).sort()).toEqual([
      "bookSlug",
      "chapter",
      "completed",
      "completedAt",
      "firstReadAt",
      "itemKey",
      "kind",
      "lastReadAt",
      "readCount",
      "subtitle",
      "title",
    ]);
    expect(Object.keys(snap.logs[0]).sort()).toEqual([
      "bookSlug",
      "chapter",
      "id",
      "itemKey",
      "kind",
      "readAt",
      "readDate",
      "subtitle",
      "title",
    ]);

    const visited = await adapter.recordVisit(visitPayload!);
    expect(Object.keys(visited).sort()).toEqual(["log", "progress"]);

    const completed = await adapter.setCompleted({ kind: "chapter", itemKey: "sang-the-ky/1", completed: true });
    expect(Object.keys(completed).sort()).toEqual(["progress"]);
    expect(completed.progress.completed).toBe(true);

    const synced = await adapter.syncGuest([visitPayload!]);
    expect(synced.progress).toHaveLength(1);

    await adapter.deleteLog("42");
    await adapter.clearAll();

    expect(seenRequests).toEqual([
      { method: "GET", url: "https://api.moingaymotdoan.xyz/history" },
      { method: "POST", url: "https://api.moingaymotdoan.xyz/history/visit" },
      { method: "PATCH", url: "https://api.moingaymotdoan.xyz/history/complete" },
      { method: "POST", url: "https://api.moingaymotdoan.xyz/history/sync" },
      { method: "DELETE", url: "https://api.moingaymotdoan.xyz/history/log/42" },
      { method: "DELETE", url: "https://api.moingaymotdoan.xyz/history" },
    ]);
  });

  it("pins StreakMarks (/history/streak) and ReaderProfile (/history/profile) JSON shapes", async () => {
    const marksFixture: StreakMarks = {
      restDays: ["2026-11-24"],
      restartedOn: null,
      remindHour: 21,
    };
    const profileFixture: ReaderProfile = {
      name: "Minh Anh",
      avatar: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==",
    };

    expect(parseMarks(marksFixture)).toEqual(marksFixture);
    expect(Object.keys(marksFixture).sort()).toEqual(["remindHour", "restDays", "restartedOn"]);

    expect(parseProfile(profileFixture)).toEqual(profileFixture);
    expect(Object.keys(profileFixture).sort()).toEqual(["avatar", "name"]);

    const streakRemote = createHttpStreakMarksRemote({
      baseUrl: "https://api.moingaymotdoan.xyz",
      getAccessToken: async () => "jwt-token",
      fetchImpl: async () => new Response(JSON.stringify({ marks: marksFixture }), { status: 200 }),
    });
    expect(await streakRemote.fetch()).toEqual(marksFixture);
    expect(await streakRemote.merge(marksFixture)).toEqual(marksFixture);

    const profileRemote = createHttpProfileRemote({
      baseUrl: "https://api.moingaymotdoan.xyz",
      getAccessToken: async () => "jwt-token",
      fetchImpl: async () => new Response(JSON.stringify({ profile: profileFixture }), { status: 200 }),
    });
    expect(await profileRemote.fetch()).toEqual(profileFixture);
    expect(await profileRemote.save(profileFixture)).toEqual(profileFixture);
  });
});
