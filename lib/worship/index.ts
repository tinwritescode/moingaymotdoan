import { readFileSync } from "node:fs";
import { join } from "node:path";
import type {
  HymnStoriesDataset,
  KtddDataset,
  ThanhCaDataset,
  TinDieuDataset,
  TvchhDataset,
} from "@moingaymotdoan/core/worship";
import { resolveRepoRoot } from "../repo-root";

export * from "@moingaymotdoan/core/worship";
export { buildPptx, pptxFilename } from "./pptx";

function readJson<T>(file: string): T {
  const worshipDir = join(resolveRepoRoot(), "data", "worship");
  return JSON.parse(readFileSync(join(worshipDir, file), "utf8")) as T;
}

let thanhCaCache: ThanhCaDataset | undefined;
let tvchhCache: TvchhDataset | undefined;
let ktddCache: KtddDataset | undefined;
let tinDieuCache: TinDieuDataset | undefined;
let hymnStoriesCache: HymnStoriesDataset | undefined;

export function loadThanhCa(): ThanhCaDataset {
  thanhCaCache ??= readJson<ThanhCaDataset>("thanh-ca.json");
  return thanhCaCache;
}

export function loadTvchh(): TvchhDataset {
  tvchhCache ??= readJson<TvchhDataset>("tvchh.json");
  return tvchhCache;
}

export function loadKtdd(): KtddDataset {
  ktddCache ??= readJson<KtddDataset>("ktdd.json");
  return ktddCache;
}

export function loadTinDieu(): TinDieuDataset {
  tinDieuCache ??= readJson<TinDieuDataset>("tin-dieu.json");
  return tinDieuCache;
}

export function loadHymnStories(): HymnStoriesDataset {
  hymnStoriesCache ??= readJson<HymnStoriesDataset>("hymn-stories.json");
  return hymnStoriesCache;
}
