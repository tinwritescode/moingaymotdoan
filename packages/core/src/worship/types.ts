/**
 * Domain types for Vietnamese worship resources:
 * Thánh Ca (HTTLVN 1–903), Biệt Thánh Ca / TVCHH (1–387),
 * Kinh Thánh Đối Đáp (1–100), and Bài Tín Điều Các Sứ Đồ.
 */

export type WorshipTab = "thanh-ca" | "tvchh" | "doi-dap" | "tin-dieu" | "chuong-trinh";

export const WORSHIP_TABS: readonly WorshipTab[] = [
  "thanh-ca",
  "tvchh",
  "doi-dap",
  "tin-dieu",
  "chuong-trinh",
] as const;

export function isWorshipTab(value: string | null | undefined): value is WorshipTab {
  return (
    value === "thanh-ca" ||
    value === "tvchh" ||
    value === "doi-dap" ||
    value === "tin-dieu" ||
    value === "chuong-trinh"
  );
}

export type LyricStanza = {
  label: string;
  text: string;
};

export type HymnCategory = {
  roman: string;
  title: string;
  ranges: string;
  subtopics: string[];
  description: string;
};

export type Hymn = {
  number: number;
  code: string;
  title: string;
  categoryRoman: string;
  category: string;
  scriptureRef?: string;
  karaokeId?: string;
  mp3Url: string;
  sheetUrl: string;
  stanzas: LyricStanza[];
};

export type ThanhCaDataset = {
  categories: HymnCategory[];
  songs: Hymn[];
};

export type TvchhSong = {
  number: number;
  code: string;
  title: string;
  category?: string;
  scriptureRef?: string;
  tcRef?: number;
  karaokeId?: string;
  stanzas: LyricStanza[];
};

export type TvchhDataset = {
  songs: TvchhSong[];
};

export type BilingualText = {
  vi: string;
  en: string;
};

export type HymnStory = {
  tcNumber: number;
  originalTitle: string;
  author: string;
  composer?: string;
  year: string;
  scriptureRef: string;
  summary: BilingualText;
  story: BilingualText;
};

export type HymnStoriesDataset = {
  stories: HymnStory[];
};

export type ResponsiveTurn = {
  role: "leader" | "congregation";
  text: string;
  ref?: string;
};

export type ResponsiveReading = {
  number: number;
  code: string;
  title: string;
  category: string;
  scriptureRefs: string[];
  turns: ResponsiveTurn[];
};

export type KtddDataset = {
  categories: string[];
  readings: ResponsiveReading[];
};

export type CreedClause = {
  id: string;
  order: number;
  trinitySection: string;
  clause: string;
  doctrineTitle: string;
  explanation: string;
  scriptureRefs: string[];
  hienChuongRef: string;
};

export type LiturgicalPrayer = {
  title: string;
  performer: string;
  citation: string;
  note: string;
  verbatimText: string;
};

export type CreedClauseEn = {
  id: string;
  order: number;
  trinitySection: string;
  clause: string;
  doctrineTitle: string;
  explanation: string;
  scriptureRefs: string[];
};

export type CreedEn = {
  title: string;
  citation: string;
  liturgicalNote: string;
  verbatimText: string;
  clauses: CreedClauseEn[];
};

export type ConfessionId =
  | "nicene-creed"
  | "lords-prayer-study"
  | "ten-commandments"
  | "beatitudes"
  | "core-catechism";

export type ConfessionSection = {
  id: string;
  order: number;
  heading: BilingualText;
  text: BilingualText;
  explanation: BilingualText;
  scriptureRefs: string[];
  scriptureRefsEn: string[];
};

export type HistoricConfession = {
  id: ConfessionId;
  title: BilingualText;
  subtitle: BilingualText;
  dateOrSource: BilingualText;
  introduction: BilingualText;
  verbatimText: BilingualText;
  sections: ConfessionSection[];
};

export type SundayWorshipStep = {
  step: number;
  item: string;
  performer: string;
};

export type TinDieuDataset = {
  creed: {
    title: string;
    citation: string;
    liturgicalNote: string;
    verbatimText: string;
    clauses: CreedClause[];
  };
  liturgy: {
    lordsPrayer: LiturgicalPrayer;
    benediction: LiturgicalPrayer;
    sundayWorshipOrder?: {
      title: string;
      citation: string;
      steps: SundayWorshipStep[];
    };
  };
  creedEn?: CreedEn;
  additionalConfessions?: HistoricConfession[];
};

export type WorshipSlide = {
  badge?: string;
  body: string;
  emphasis?: boolean;
  footer?: string;
};
