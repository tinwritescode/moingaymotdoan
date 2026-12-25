import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useTheme } from "../../providers/ThemeProvider";

export type ProgressRingProps = {
  radius: number;
  percent: number;
  strokeWidth?: number;
  trackColor?: string;
  progressColor?: string;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function ProgressRing({
  radius,
  percent,
  strokeWidth,
  trackColor,
  progressColor,
  children,
  style,
}: ProgressRingProps) {
  const { palette } = useTheme();
  const sw = strokeWidth ?? (radius > 20 ? 5.5 : 3.2);
  const size = radius * 2 + sw * 2;
  const center = size / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percent));
  const offset = circumference * (1 - clamped / 100);

  return (
    <View style={[styles.container, { width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={trackColor ?? palette.rule}
          strokeWidth={sw}
        />
        <Circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={progressColor ?? palette.accent}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          rotation={-90}
          origin={`${center}, ${center}`}
        />
      </Svg>
      {children ? <View style={styles.center}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
});
