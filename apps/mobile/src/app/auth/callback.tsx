import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Screen } from "../../components/ui";
import { useTheme } from "../../providers";

/**
 * Handles `moingaymotdoan://auth/callback` deep-link returns from WorkOS AuthKit PKCE
 * so Expo Router never flashes an Unmatched Route screen while the auth session completes.
 */
export default function AuthCallbackScreen() {
  const router = useRouter();
  const { palette } = useTheme();

  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
    router.replace("/(tabs)/account");
  }, [router]);

  return (
    <Screen edges={["top", "left", "right", "bottom"]}>
      <View style={styles.center}>
        <ActivityIndicator size="large" color={palette.accent} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
