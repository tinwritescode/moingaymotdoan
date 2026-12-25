import { messagesFor } from "@moingaymotdoan/core/i18n";
import { MOOD_GROUPS, MOOD_GROUPS_EN, type MoodSummary } from "@moingaymotdoan/core/moods";
import { describe, expect, it } from "vitest";
import {
  ALL_MOOD_GROUP_ID,
  buildMoodSharePayload,
  countMoodsByGroup,
  filterMoods,
  formatPassageForClipboard,
  groupFilteredMoods,
  pickRandomMood,
  resolveMoodSlugForLocale,
  resolveSelectedGroupId,
} from "./mood-helpers";

const SAMPLE_MOODS_VI: readonly MoodSummary[] = [
  {
    slug: "binh-an",
    title: "Bình an",
    groupId: "niem-vui",
    prompt: "Khi lòng dịu lại và biết Chúa đang giữ mình.",
    keywords: ["an tịnh", "bình yên"],
    books: ["Thi-thiên", "Phi-líp"],
    passageCount: 5,
  },
  {
    slug: "lo-au-tuong-lai",
    title: "Lo âu về tương lai",
    groupId: "lo-au",
    prompt: "Khi ngày mai mờ mịt và tâm trí không yên.",
    keywords: ["bất an", "lo lắng"],
    books: ["Ma-thi-ơ", "Phi-líp"],
    passageCount: 5,
  },
  {
    slug: "co-don",
    title: "Cô đơn",
    groupId: "noi-buon",
    prompt: "Khi thấy lẻ loi giữa đám đông.",
    keywords: ["một mình"],
    books: ["Thi-thiên", "Ê-sai"],
    passageCount: 5,
  },
];

describe("mood-helpers", () => {
  it("filters moods with accent-insensitive Vietnamese search across title, keywords, and Bible books", () => {
    expect(filterMoods(SAMPLE_MOODS_VI, { query: "binh an", groupId: ALL_MOOD_GROUP_ID }).map((m) => m.slug)).toEqual([
      "binh-an",
    ]);
    expect(filterMoods(SAMPLE_MOODS_VI, { query: "thi thien", groupId: ALL_MOOD_GROUP_ID }).map((m) => m.slug)).toEqual(
      ["binh-an", "co-don"],
    );
    expect(filterMoods(SAMPLE_MOODS_VI, { query: "lo lang", groupId: "lo-au" }).map((m) => m.slug)).toEqual([
      "lo-au-tuong-lai",
    ]);
    expect(filterMoods(SAMPLE_MOODS_VI, { query: "lo lang", groupId: "niem-vui" })).toEqual([]);
  });

  it("counts moods per group and builds ordered non-empty sections", () => {
    const counts = countMoodsByGroup(SAMPLE_MOODS_VI);
    expect(counts.get("niem-vui")).toBe(1);
    expect(counts.get("lo-au")).toBe(1);
    expect(counts.get("noi-buon")).toBe(1);
    expect(counts.get("gia-dinh")).toBeUndefined();

    const sections = groupFilteredMoods(MOOD_GROUPS, SAMPLE_MOODS_VI);
    expect(sections.map((s) => s.group.id)).toEqual(["niem-vui", "noi-buon", "lo-au"]);
    expect(sections[0]?.moods.map((m) => m.slug)).toEqual(["binh-an"]);
  });

  it("resolves group IDs across VI and EN locale switches", () => {
    expect(resolveSelectedGroupId("lo-au", MOOD_GROUPS_EN, "en")).toBe("anxiety");
    expect(resolveSelectedGroupId("anxiety", MOOD_GROUPS, "vi")).toBe("lo-au");
    expect(resolveSelectedGroupId("unknown-group", MOOD_GROUPS, "vi")).toBe(ALL_MOOD_GROUP_ID);
    expect(resolveSelectedGroupId(undefined, MOOD_GROUPS, "vi")).toBe(ALL_MOOD_GROUP_ID);
  });

  it("picks an unread random mood first and falls back when all are read", () => {
    const pickedUnread = pickRandomMood({
      filtered: SAMPLE_MOODS_VI,
      all: SAMPLE_MOODS_VI,
      isRead: (slug) => slug !== "co-don",
      random: () => 0,
    });
    expect(pickedUnread?.slug).toBe("co-don");

    const pickedWhenAllRead = pickRandomMood({
      filtered: SAMPLE_MOODS_VI,
      all: SAMPLE_MOODS_VI,
      isRead: () => true,
      random: () => 0.4,
    });
    expect(pickedWhenAllRead?.slug).toBe("lo-au-tuong-lai");

    const pickedFallbackAll = pickRandomMood({
      filtered: [],
      all: SAMPLE_MOODS_VI,
      isRead: () => false,
      random: () => 0,
    });
    expect(pickedFallbackAll?.slug).toBe("binh-an");
  });

  it("translates mood slugs gracefully across locales", () => {
    expect(resolveMoodSlugForLocale("binh-an", "en")).toBe("peace");
    expect(resolveMoodSlugForLocale("peace", "vi")).toBe("binh-an");
    expect(resolveMoodSlugForLocale(["lo-au-tuong-lai"], "en")).toBe("anxiety-about-the-future");
    expect(resolveMoodSlugForLocale("custom-unknown", "vi")).toBe("custom-unknown");
  });

  it("formats clipboard verse text and native share payloads matching web", () => {
    const vi = messagesFor("vi");
    const copied = formatPassageForClipboard(
      "Thi-thiên 23:1",
      [{ number: 1, text: " Đức Giê-hô-va là Đấng chăn giữ tôi: " }],
      vi.copyVerse.formatPassage,
    );
    expect(copied).toBe("“Đức Giê-hô-va là Đấng chăn giữ tôi:” — Thi-thiên 23:1 (Kinh Thánh Bản Truyền Thống)");

    const viShare = buildMoodSharePayload(
      { slug: "binh-an", title: "Bình an", prompt: "Khi lòng dịu lại." },
      "vi",
      "https://moingaymotdoan.xyz/",
    );
    expect(viShare.url).toBe("https://moingaymotdoan.xyz/cam-xuc/binh-an");
    expect(viShare.message).toContain("Bình an");
    expect(viShare.message).toContain(viShare.url);

    const enShare = buildMoodSharePayload(
      { slug: "peace", title: "Peace", prompt: "When your heart feels still." },
      "en",
      "https://moingaymotdoan.xyz",
    );
    expect(enShare.url).toBe("https://moingaymotdoan.xyz/en/moods/peace");
  });

  it("handles multi-verse clipboard joining, empty pools, and blank slugs safely", () => {
    const en = messagesFor("en");
    const joined = formatPassageForClipboard(
      "Psalms 23:1–2",
      [
        { number: 1, text: "The LORD is my shepherd;" },
        { number: 2, text: "  He makes me lie down in green pastures. " },
      ],
      en.copyVerse.formatPassage,
    );
    expect(joined).toBe(
      "“The LORD is my shepherd; He makes me lie down in green pastures.” — Psalms 23:1–2 (BSB)",
    );

    expect(
      pickRandomMood({
        filtered: [],
        all: [],
        isRead: () => false,
      }),
    ).toBeNull();

    expect(resolveMoodSlugForLocale(undefined, "vi")).toBe("");
    expect(resolveMoodSlugForLocale("   ", "en")).toBe("");
  });
});
