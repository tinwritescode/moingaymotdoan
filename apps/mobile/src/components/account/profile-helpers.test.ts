import { MAX_AVATAR_LENGTH, MAX_NAME_LENGTH } from "@moingaymotdoan/core/profile";
import { describe, expect, it } from "vitest";
import {
  AVATAR_QUALITY_LADDER,
  buildEbookBundles,
  buildJpegDataUrl,
  compressAvatarWithLadder,
  computeSquareCrop,
  formatFileSize,
  isValidAvatarDataUrl,
  REMINDER_HOURS,
  validateProfileDraft,
} from "./profile-helpers";

describe("computeSquareCrop", () => {
  it("center-crops landscape, portrait, and square images accurately", () => {
    expect(computeSquareCrop(1200, 800)).toEqual({
      originX: 200,
      originY: 0,
      width: 800,
      height: 800,
    });
    expect(computeSquareCrop(600, 1000)).toEqual({
      originX: 0,
      originY: 200,
      width: 600,
      height: 600,
    });
    expect(computeSquareCrop(512, 512)).toEqual({
      originX: 0,
      originY: 0,
      width: 512,
      height: 512,
    });
    expect(computeSquareCrop(0, 500)).toBeNull();
    expect(computeSquareCrop(-10, 500)).toBeNull();
  });
});

describe("compressAvatarWithLadder", () => {
  it("steps down JPEG quality until the data URL fits within MAX_AVATAR_LENGTH", async () => {
    const tried: number[] = [];
    const oversized = "A".repeat(MAX_AVATAR_LENGTH);
    const compact = "QUJDREVGR0hJSktMTU5PUFFSU1RVVldYWVo=";

    const result = await compressAvatarWithLadder(async (q) => {
      tried.push(q);
      return q > 0.6 ? oversized : compact;
    });

    expect(tried).toEqual([AVATAR_QUALITY_LADDER[0], AVATAR_QUALITY_LADDER[1], AVATAR_QUALITY_LADDER[2]]);
    expect(result).toBe(buildJpegDataUrl(compact));
    expect(result!.length).toBeLessThanOrEqual(MAX_AVATAR_LENGTH);
    expect(isValidAvatarDataUrl(result)).toBe(true);
  });

  it("returns null when every quality step stays above MAX_AVATAR_LENGTH or fails", async () => {
    const oversized = "A".repeat(MAX_AVATAR_LENGTH + 10);
    const tooLarge = await compressAvatarWithLadder(async () => oversized);
    expect(tooLarge).toBeNull();

    const empty = await compressAvatarWithLadder(async () => null);
    expect(empty).toBeNull();
  });
});

describe("validateProfileDraft", () => {
  const validAvatar = buildJpegDataUrl("QUJDRA==");

  it("accepts valid Vietnamese names (1-40 chars) and JPEG data URL avatars", () => {
    const res = validateProfileDraft("  Nguyễn Văn Tín  ", validAvatar);
    expect(res).toEqual({
      ok: true,
      profile: { name: "Nguyễn Văn Tín", avatar: validAvatar },
    });

    const noAvatar = validateProfileDraft("Minh", null);
    expect(noAvatar).toEqual({ ok: true, profile: { name: "Minh", avatar: null } });
  });

  it("rejects empty names, names over 40 chars, control chars, and invalid avatars", () => {
    expect(validateProfileDraft("   ", null)).toEqual({ ok: false, reason: "empty_name" });
    expect(validateProfileDraft("A".repeat(MAX_NAME_LENGTH + 1), null)).toEqual({
      ok: false,
      reason: "name_too_long",
    });
    expect(validateProfileDraft("Bad\u0007Name", null)).toEqual({
      ok: false,
      reason: "invalid_name",
    });
    expect(validateProfileDraft("Valid", "https://cdn.example.com/photo.jpg")).toEqual({
      ok: false,
      reason: "invalid_avatar",
    });
    expect(validateProfileDraft("Valid", "data:image/png;base64,QUJDRA==")).toEqual({
      ok: false,
      reason: "invalid_avatar",
    });
    expect(
      validateProfileDraft("Valid", buildJpegDataUrl("A".repeat(MAX_AVATAR_LENGTH))),
    ).toEqual({
      ok: false,
      reason: "invalid_avatar",
    });
  });
});

describe("ebook URLs, reminder hours, and file size formatting", () => {
  it("generates matching VI and EN EPUB bundle URLs", () => {
    const vi = buildEbookBundles("vi", "https://moingaymotdoan.xyz/");
    expect(vi.pageUrl).toBe("https://moingaymotdoan.xyz/ebook");
    expect(vi.bundles[0]?.conciseUrl).toBe("https://moingaymotdoan.xyz/ebook/tat-ca.epub");
    expect(vi.bundles[0]?.fullTextUrl).toBe(
      "https://moingaymotdoan.xyz/ebook/tat-ca-nguyen-van.epub",
    );

    const en = buildEbookBundles("en", "https://moingaymotdoan.xyz");
    expect(en.pageUrl).toBe("https://moingaymotdoan.xyz/en/ebook");
    expect(en.bundles[0]?.conciseUrl).toBe("https://moingaymotdoan.xyz/en/ebook/complete.epub");
    expect(en.bundles[0]?.fullTextUrl).toBe(
      "https://moingaymotdoan.xyz/en/ebook/complete-full-text.epub",
    );
  });

  it("exposes hours 6 through 23 and formats pack byte sizes cleanly", () => {
    expect(REMINDER_HOURS[0]).toBe(6);
    expect(REMINDER_HOURS[REMINDER_HOURS.length - 1]).toBe(23);
    expect(REMINDER_HOURS).toHaveLength(18);

    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(14.6 * 1024 * 1024)).toBe("14.6 MB");
  });
});
