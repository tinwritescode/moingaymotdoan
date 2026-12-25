import type { FlameKind, FlameState } from "@moingaymotdoan/core/streak";
import type { AnimationObject } from "lottie-react-native";

/**
 * All 4 Lottie playback states per flame tier matching `scripts/flame-lottie.cjs`:
 * - `lit`: steady 2s burning loop (`<kind>.json`)
 * - `dim`: guttering streak-at-risk loop (`<kind>-leo-let.json`)
 * - `out`: sputtered-out one-shot with rising smoke (`<kind>-tat.json`)
 * - `ignite`: one-shot ignition burst ending on `lit` frame 0 (`<kind>-thap.json`)
 *
 * `low` is accepted as an alias for `dim` for ergonomic caller compatibility.
 */
export type FlameLottieState = FlameState | "ignite";
export type FlameAnimationMode = FlameLottieState | "low";

export type FlameAssetSet = Readonly<Record<FlameLottieState, AnimationObject>>;

/** Static Metro-bundled require map covering all 6 `FlameKind` × 4 Lottie files (24 total). */
export const FLAME_LOTTIE_ASSETS = {
  nen: {
    lit: require("../../assets/lottie/nen.json") as AnimationObject,
    dim: require("../../assets/lottie/nen-leo-let.json") as AnimationObject,
    out: require("../../assets/lottie/nen-tat.json") as AnimationObject,
    ignite: require("../../assets/lottie/nen-thap.json") as AnimationObject,
  },
  "den-dau": {
    lit: require("../../assets/lottie/den-dau.json") as AnimationObject,
    dim: require("../../assets/lottie/den-dau-leo-let.json") as AnimationObject,
    out: require("../../assets/lottie/den-dau-tat.json") as AnimationObject,
    ignite: require("../../assets/lottie/den-dau-thap.json") as AnimationObject,
  },
  duoc: {
    lit: require("../../assets/lottie/duoc.json") as AnimationObject,
    dim: require("../../assets/lottie/duoc-leo-let.json") as AnimationObject,
    out: require("../../assets/lottie/duoc-tat.json") as AnimationObject,
    ignite: require("../../assets/lottie/duoc-thap.json") as AnimationObject,
  },
  "chan-den": {
    lit: require("../../assets/lottie/chan-den.json") as AnimationObject,
    dim: require("../../assets/lottie/chan-den-leo-let.json") as AnimationObject,
    out: require("../../assets/lottie/chan-den-tat.json") as AnimationObject,
    ignite: require("../../assets/lottie/chan-den-thap.json") as AnimationObject,
  },
  "bui-gai": {
    lit: require("../../assets/lottie/bui-gai.json") as AnimationObject,
    dim: require("../../assets/lottie/bui-gai-leo-let.json") as AnimationObject,
    out: require("../../assets/lottie/bui-gai-tat.json") as AnimationObject,
    ignite: require("../../assets/lottie/bui-gai-thap.json") as AnimationObject,
  },
  "tru-lua": {
    lit: require("../../assets/lottie/tru-lua.json") as AnimationObject,
    dim: require("../../assets/lottie/tru-lua-leo-let.json") as AnimationObject,
    out: require("../../assets/lottie/tru-lua-tat.json") as AnimationObject,
    ignite: require("../../assets/lottie/tru-lua-thap.json") as AnimationObject,
  },
} as const satisfies Readonly<Record<FlameKind, FlameAssetSet>>;

export function normalizeFlameMode(mode: FlameAnimationMode): FlameLottieState {
  return mode === "low" ? "dim" : mode;
}

export function getFlameLottieAsset(kind: FlameKind, mode: FlameAnimationMode): AnimationObject {
  return FLAME_LOTTIE_ASSETS[kind][normalizeFlameMode(mode)];
}
