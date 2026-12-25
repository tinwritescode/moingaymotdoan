import { flameSvg, type FlameKind, type FlameState } from "@moingaymotdoan/core/streak";
import LottieView from "lottie-react-native";
import { useEffect, useMemo, useState } from "react";
import { AccessibilityInfo, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { SvgXml } from "react-native-svg";
import {
  getFlameLottieAsset,
  normalizeFlameMode,
  type FlameAnimationMode,
  type FlameLottieState,
} from "../../assets/flames";

export type FlameViewProps = {
  kind: FlameKind;
  /** `lit` (loop), `dim`/`low` (guttering loop), `out` (smoke one-shot), or `ignite` (burst -> `lit` loop). */
  mode?: FlameAnimationMode;
  size?: number;
  /** Force static SVG fallback (e.g. inside share card snapshots). */
  staticOnly?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function FlameView({
  kind,
  mode = "lit",
  size = 88,
  staticOnly = false,
  style,
}: FlameViewProps) {
  const normalized = normalizeFlameMode(mode);
  const [activeMode, setActiveMode] = useState<FlameLottieState>(normalized);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setActiveMode(normalized);
    setFailed(false);
  }, [kind, normalized]);

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (mounted) setReduceMotion(enabled);
      })
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);

  const staticState: FlameState = activeMode === "ignite" ? "lit" : activeMode;
  const fallbackXml = useMemo(() => flameSvg(kind, staticState), [kind, staticState]);
  const showStatic = staticOnly || reduceMotion || failed;
  const source = useMemo(() => getFlameLottieAsset(kind, activeMode), [kind, activeMode]);
  const shouldLoop = activeMode === "lit" || activeMode === "dim";

  return (
    <View accessible={false} style={[styles.frame, { width: size, height: size }, style]}>
      {showStatic ? (
        <SvgXml xml={fallbackXml} width={size} height={size} />
      ) : (
        <LottieView
          key={`${kind}:${activeMode}`}
          source={source}
          autoPlay
          loop={shouldLoop}
          resizeMode="contain"
          style={{ width: size, height: size }}
          onAnimationFailure={() => setFailed(true)}
          onAnimationFinish={(isCancelled) => {
            if (!isCancelled && activeMode === "ignite") {
              setActiveMode("lit");
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: "center",
    justifyContent: "center",
  },
});
