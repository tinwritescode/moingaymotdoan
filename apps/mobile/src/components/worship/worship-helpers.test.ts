import {
  moveProgramItem,
  parseProgramStorage,
  PROGRAM_STORAGE_KEY,
  programItemId,
  removeProgramItem,
  toggleProgramItem,
  type KtddDataset,
  type ProgramItem,
  type ThanhCaDataset,
  type TinDieuDataset,
  type TvchhDataset,
} from "@moingaymotdoan/core/worship";
import { describe, expect, it } from "vitest";
import { CachedAsyncStorageStore, type AsyncStorageLike } from "../../adapters/storage";
import {
  assembleProgramSlides,
  countThanhCaByCategory,
  formatAudioTime,
  isChorusStanza,
  parseScriptureHrefToChapterParams,
  resolveScriptureChapterParams,
  slideBodyTypography,
} from "./worship-helpers";

const SAMPLE_THANH_CA: ThanhCaDataset = {
  categories: [
    {
      roman: "I",
      title: "Tôn vinh",
      ranges: "1–50",
      subtopics: [],
      description: "Ca ngợi Chúa",
    },
  ],
  songs: [
    {
      number: 1,
      code: "TC 001",
      title: "Thánh thay, Thánh thay, Thánh thay",
      categoryRoman: "I",
      category: "Tôn vinh",
      scriptureRef: "Khải-huyền 4:8",
      mp3Url: "https://audio.httlvn.org/TC/thanh-ca/1.mp3",
      sheetUrl: "https://thanhca.httlvn.org/sheet/1",
      stanzas: [
        { label: "Câu 1", text: "Thánh thay, Thánh thay, Thánh thay!\nChúa toàn năng tối cao" },
        { label: "Điệp khúc", text: "Ca ngợi danh Cha muôn đời" },
      ],
    },
  ],
};

const SAMPLE_TVCHH: TvchhDataset = {
  songs: [
    {
      number: 12,
      code: "TVCHH 012",
      title: "Lòng con yêu Chúa",
      stanzas: [{ label: "Câu 1", text: "Lòng con yêu Chúa suốt đời này" }],
    },
  ],
};

const SAMPLE_KTDD: KtddDataset = {
  categories: ["Tôn vinh"],
  readings: [
    {
      number: 3,
      code: "003",
      title: "Đức Chúa Trời là Đấng Chăn Giữ",
      category: "Tôn vinh",
      scriptureRefs: ["Thi-thiên 23:1-6"],
      turns: [
        { role: "leader", text: "Đức Giê-hô-va là Đấng chăn giữ tôi:" },
        { role: "congregation", text: "tôi sẽ chẳng thiếu thốn gì.", ref: "Thi-thiên 23:1" },
      ],
    },
  ],
};

const SAMPLE_TIN_DIEU: TinDieuDataset = {
  creed: {
    title: "Bài Tín Điều Các Sứ Đồ",
    citation: "HTTLVN",
    liturgicalNote: "Đọc chung trong giờ thờ phượng",
    verbatimText: "Tôi tin Đức Chúa Trời toàn năng là Cha...",
    clauses: [
      {
        id: "c1",
        order: 1,
        trinitySection: "Đức Chúa Cha",
        clause: "Tôi tin Đức Chúa Trời toàn năng là Cha",
        doctrineTitle: "Đức Chúa Trời Tạo Hóa",
        explanation: "Ngài dựng nên trời đất.",
        scriptureRefs: ["Sáng-thế Ký 1:1"],
        hienChuongRef: "Điều 1",
      },
    ],
  },
  liturgy: {
    lordsPrayer: {
      title: "Bài Cầu Nguyện Chung",
      performer: "Hội chúng",
      citation: "Ma-thi-ơ 6:9-13",
      note: "Cầu nguyện chung",
      verbatimText: "Lạy Cha chúng tôi ở trên trời...",
    },
    benediction: {
      title: "Lời Chúc Phước",
      performer: "Mục sư",
      citation: "2 Cô-rinh-tô 13:13",
      note: "Kết thúc buổi lễ",
      verbatimText: "Nguyền xin ân điển của Đức Chúa Jêsus Christ...",
    },
  },
};

describe("assembleProgramSlides", () => {
  it("assembles a multi-item worship program deck in exact item order", () => {
    const items: ProgramItem[] = [
      { kind: "thanh-ca", number: 1, code: "TC 001", title: "Thánh thay" },
      { kind: "doi-dap", number: 3, code: "KTĐĐ 003", title: "Đấng Chăn Giữ" },
      { kind: "tvchh", number: 12, code: "TVCHH 012", title: "Lòng con yêu Chúa" },
      { kind: "tin-dieu", code: "Tín điều CSĐ", title: "Bài Tín Điều Các Sứ Đồ" },
    ];

    const deck = assembleProgramSlides(
      items,
      {
        thanhCa: SAMPLE_THANH_CA,
        tvchh: SAMPLE_TVCHH,
        ktdd: SAMPLE_KTDD,
        tinDieu: SAMPLE_TIN_DIEU,
      },
      { leader: "Hướng dẫn", congregation: "Hội chúng" },
    );

    // TC 1 (1 title + 2 stanzas = 3) + KTĐĐ 3 (1 title + 2 turns = 3) + TVCHH 12 (1 title + 1 stanza = 2) + Creed (1 full + 1 clause + 2 liturgy = 4) = 12
    expect(deck).toHaveLength(12);
    expect(deck[0]).toEqual({ badge: "TC 001", body: "Thánh thay, Thánh thay, Thánh thay" });
    expect(deck[1]?.badge).toBe("TC 001 · Câu 1");
    expect(deck[3]).toMatchObject({ badge: "KTĐĐ 003", body: "Đức Chúa Trời là Đấng Chăn Giữ" });
    expect(deck[4]).toMatchObject({ badge: "Hướng dẫn", emphasis: false });
    expect(deck[5]).toMatchObject({ badge: "Hội chúng", emphasis: true, footer: "Thi-thiên 23:1" });
    expect(deck[6]).toMatchObject({ badge: "TVCHH 012", body: "Lòng con yêu Chúa" });
    expect(deck[8]?.badge).toBe("Bài Tín Điều Các Sứ Đồ");
    expect(deck[11]?.badge).toBe("Lời Chúc Phước");
  });

  it("skips items whose dataset is unavailable or whose song number is missing", () => {
    const items: ProgramItem[] = [
      { kind: "thanh-ca", number: 999, code: "TC 999", title: "Missing" },
      { kind: "tvchh", number: 12, code: "TVCHH 012", title: "Lòng con yêu Chúa" },
    ];

    const deck = assembleProgramSlides(
      items,
      { thanhCa: SAMPLE_THANH_CA, tvchh: SAMPLE_TVCHH },
      { leader: "Leader", congregation: "Congregation" },
    );

    expect(deck).toHaveLength(2);
    expect(deck[0]?.badge).toBe("TVCHH 012");
  });
});

describe("worship program ordering and storage persistence", () => {
  it("toggles, reorders up/down, removes, and persists cleanly via CachedAsyncStorageStore", async () => {
    const map = new Map<string, string>();
    const backend: AsyncStorageLike = {
      getAllKeys: async () => [...map.keys()],
      multiGet: async (keys) => keys.map((k) => [k, map.get(k) ?? null] as const),
      setItem: async (k, v) => {
        map.set(k, v);
      },
      removeItem: async (k) => {
        map.delete(k);
      },
    };
    const store = new CachedAsyncStorageStore(backend);
    await store.hydrate();

    const a: ProgramItem = { kind: "thanh-ca", number: 1, code: "TC 001", title: "Bài 1" };
    const b: ProgramItem = { kind: "doi-dap", number: 3, code: "KTĐĐ 003", title: "Bài 3" };
    const c: ProgramItem = { kind: "tin-dieu", code: "Tín điều CSĐ", title: "Tín điều" };

    let list: ProgramItem[] = [];
    list = toggleProgramItem(list, a);
    list = toggleProgramItem(list, b);
    list = toggleProgramItem(list, c);
    expect(list.map(programItemId)).toEqual(["thanh-ca:1", "doi-dap:3", "tin-dieu"]);

    // Move last item up twice to top.
    list = moveProgramItem(list, 2, -1);
    expect(list.map(programItemId)).toEqual(["thanh-ca:1", "tin-dieu", "doi-dap:3"]);
    list = moveProgramItem(list, 1, -1);
    expect(list.map(programItemId)).toEqual(["tin-dieu", "thanh-ca:1", "doi-dap:3"]);

    // Out-of-bounds move is a no-op.
    expect(moveProgramItem(list, 0, -1).map(programItemId)).toEqual([
      "tin-dieu",
      "thanh-ca:1",
      "doi-dap:3",
    ]);

    // Persist and re-parse including boundary validation.
    store.set(PROGRAM_STORAGE_KEY, JSON.stringify(list));
    await store.flush();
    const restored = parseProgramStorage(store.get(PROGRAM_STORAGE_KEY));
    expect(restored).toEqual(list);

    // Remove middle item.
    const trimmed = removeProgramItem(restored, "thanh-ca:1");
    expect(trimmed.map(programItemId)).toEqual(["tin-dieu", "doi-dap:3"]);
  });

  it("drops malformed and duplicate entries when parsing persisted program JSON", () => {
    const raw = JSON.stringify([
      { kind: "thanh-ca", number: 1, code: "TC 001", title: "First" },
      { kind: "thanh-ca", number: 1, code: "TC 001", title: "Duplicate" },
      { kind: "thanh-ca", number: 0, code: "TC 000", title: "Invalid number" },
      { kind: "unknown", number: 2, code: "X", title: "Bad kind" },
      { kind: "tin-dieu", code: "TĐ", title: "Creed" },
    ]);
    const parsed = parseProgramStorage(raw);
    expect(parsed.map(programItemId)).toEqual(["thanh-ca:1", "tin-dieu"]);
  });
});

describe("scripture resolution, slide typography, and audio formatting", () => {
  it("resolves Vietnamese scripture citations to Expo Router chapter params for both VI and EN", () => {
    expect(resolveScriptureChapterParams("Khải-huyền 4:8", "vi")).toEqual({
      book: "khai-huyen",
      chapter: "4",
    });
    expect(resolveScriptureChapterParams("Khải-huyền 4:8", "en")).toEqual({
      book: "revelation",
      chapter: "4",
    });
    expect(resolveScriptureChapterParams("I Cô-rinh-tô 13:4-7", "vi")).toEqual({
      book: "1-co-rinh-to",
      chapter: "13",
    });
    expect(resolveScriptureChapterParams("Không có sách 1:1", "vi")).toBeNull();
    expect(parseScriptureHrefToChapterParams("/en/psalms/23")).toEqual({
      book: "psalms",
      chapter: "23",
    });
  });

  it("scales slide typography down for longer stanzas and formats audio timestamps safely", () => {
    const short = slideBodyTypography("Thánh thay, Thánh thay!");
    const medium = slideBodyTypography("a".repeat(200));
    const long = slideBodyTypography("a".repeat(360));
    expect(short.fontSize).toBeGreaterThan(medium.fontSize);
    expect(medium.fontSize).toBeGreaterThan(long.fontSize);

    expect(formatAudioTime(0)).toBe("0:00");
    expect(formatAudioTime(65)).toBe("1:05");
    expect(formatAudioTime(-5)).toBe("0:00");
    expect(formatAudioTime(Number.NaN)).toBe("0:00");
    expect(isChorusStanza("Điệp khúc")).toBe(true);
    expect(isChorusStanza("Câu 1")).toBe(false);
    expect(countThanhCaByCategory(SAMPLE_THANH_CA.songs).get("I")).toBe(1);
  });
});
