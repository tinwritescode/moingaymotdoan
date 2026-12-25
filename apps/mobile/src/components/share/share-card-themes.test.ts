import { messagesFor } from "@moingaymotdoan/core/i18n";
import { CARD_VERSES, cardVerse, SHARE_TEMPLATES } from "@moingaymotdoan/core/streak";
import { describe, expect, it } from "vitest";
import {
  ALL_SHARE_TEMPLATE_IDS,
  archSvgPath,
  formatShareDate,
  fourPointStarPoints,
  getCardVerseByIndex,
  getDefaultCardVerseIndex,
  getShareTemplateSpec,
  SHARE_DIMENSIONS,
  SHARE_TEMPLATE_SPECS,
  shareCardFileName,
  stepCardVerseIndex,
} from "./share-card-themes";

describe("share-card-themes", () => {
  it("covers all 11 SHARE_TEMPLATES exhaustively with distinct layouts and i18n labels", () => {
    expect(SHARE_TEMPLATES).toHaveLength(11);
    expect(ALL_SHARE_TEMPLATE_IDS).toEqual(SHARE_TEMPLATES.map((t) => t.id));
    expect(Object.keys(SHARE_TEMPLATE_SPECS).sort()).toEqual(
      SHARE_TEMPLATES.map((t) => t.id).sort(),
    );

    const layouts = new Set<string>();
    const viLabels = messagesFor("vi").streak.shareTemplates;
    const enLabels = messagesFor("en").streak.shareTemplates;

    for (const meta of SHARE_TEMPLATES) {
      const spec = getShareTemplateSpec(meta.id);
      expect(spec.id).toBe(meta.id);
      expect(spec.bg).toBeTruthy();
      expect(spec.ink).toBeTruthy();
      expect(spec.accent).toBeTruthy();
      expect(viLabels[meta.id]).toBeTruthy();
      expect(enLabels[meta.id]).toBeTruthy();
      layouts.add(spec.layout);
    }

    expect(layouts.size).toBe(11);
  });

  it("defines exact 4:5 post and 9:16 story export resolutions", () => {
    expect(SHARE_DIMENSIONS.post.width).toBe(1080);
    expect(SHARE_DIMENSIONS.post.height).toBe(1350);
    expect(SHARE_DIMENSIONS.post.baseWidth / SHARE_DIMENSIONS.post.baseHeight).toBeCloseTo(4 / 5, 5);

    expect(SHARE_DIMENSIONS.story.width).toBe(1080);
    expect(SHARE_DIMENSIONS.story.height).toBe(1920);
    expect(SHARE_DIMENSIONS.story.baseWidth / SHARE_DIMENSIONS.story.baseHeight).toBeCloseTo(
      9 / 16,
      5,
    );
  });

  it("resolves default verse identically to @moingaymotdoan/core cardVerse and wraps selection cleanly", () => {
    const day = "2026-12-25";
    for (const locale of ["vi", "en"] as const) {
      for (const userId of [null, "user-123"]) {
        const idx = getDefaultCardVerseIndex(locale, userId, day);
        const resolved = getCardVerseByIndex(locale, idx);
        const expected = cardVerse(locale, userId, day);
        expect(resolved.text).toBe(expected.text);
        expect(resolved.ref).toBe(expected.ref);
      }
    }

    expect(stepCardVerseIndex(0, -1)).toBe(CARD_VERSES.length - 1);
    expect(stepCardVerseIndex(CARD_VERSES.length - 1, 1)).toBe(0);
    expect(stepCardVerseIndex(5, 3)).toBe(8);
  });

  it("formats dates, filenames, and SVG paths cleanly", () => {
    expect(formatShareDate("2026-12-25")).toBe("25.12.2026");
    expect(formatShareDate("invalid")).toBe("invalid");
    expect(shareCardFileName(14, "celestial", "story")).toBe("moingaymotdoan-14-ngay-celestial-story");
    expect(fourPointStarPoints(10, 10, 8).split(" ")).toHaveLength(8);
    expect(archSvgPath(0, 0, 100, 140, 12)).toMatch(/^M 0 50 A 50 50/);
  });
});
