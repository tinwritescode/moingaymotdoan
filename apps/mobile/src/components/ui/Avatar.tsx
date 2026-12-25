import { initialOf } from "@moingaymotdoan/core/profile";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { RADII } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";

export type AvatarProps = {
  name?: string | null;
  uri?: string | null;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function Avatar({ name, uri, size = 44, style }: AvatarProps) {
  const { palette } = useTheme();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [uri]);

  const initial = name ? initialOf(name) : "•";

  return (
    <View
      style={[
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: RADII.pill,
          backgroundColor: palette.side,
          borderColor: palette.rule,
        },
        style,
      ]}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          onError={() => setFailed(true)}
          style={{ width: size, height: size, borderRadius: RADII.pill }}
          resizeMode="cover"
        />
      ) : (
        <Text
          style={{
            fontFamily: UI_FONT_FAMILIES.native.semibold,
            fontSize: Math.round(size * 0.42),
            color: palette.accent,
          }}
        >
          {initial}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
  },
});
