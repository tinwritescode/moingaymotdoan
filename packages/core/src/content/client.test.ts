import { describe, expect, it } from "vitest";
import { createContentClient } from "./client";

describe("createContentClient HTTP error handling", () => {
  it("returns null on HTTP 404 for optional chapter and mood fetches", async () => {
    const client = createContentClient({
      baseUrl: "https://moingaymotdoan.xyz",
      fetchImpl: async () => new Response(null, { status: 404 }),
    });

    expect(await client.getChapter({ slug: "sang-the-ky", number: 999, locale: "vi" })).toBeNull();
    expect(await client.getMood("does-not-exist", "en")).toBeNull();
  });

  it("throws HTTP status errors on 5xx and non-404 failures so disk caches can fall back", async () => {
    let status = 500;
    const client = createContentClient({
      baseUrl: "https://moingaymotdoan.xyz",
      fetchImpl: async () => new Response("Internal Server Error", { status }),
    });

    await expect(client.getChapter({ slug: "sang-the-ky", number: 1, locale: "vi" })).rejects.toThrow("HTTP 500");
    await expect(client.getMood("binh-an", "vi")).rejects.toThrow("HTTP 500");
    await expect(client.getToc("vi")).rejects.toThrow("HTTP 500");

    status = 503;
    await expect(client.getChapter({ slug: "genesis", number: 1, locale: "en" })).rejects.toThrow("HTTP 503");

    status = 429;
    await expect(client.getMood("peace", "en")).rejects.toThrow("HTTP 429");
  });
});
