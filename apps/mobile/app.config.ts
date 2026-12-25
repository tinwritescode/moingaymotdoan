import type { ConfigContext, ExpoConfig } from "expo/config";
import { THEME_PALETTES } from "@moingaymotdoan/tokens/themes";

const LIGHT_PAPER = THEME_PALETTES.light.paper;
const DARK_PAPER = THEME_PALETTES.dark.paper;
const LIGHT_ACCENT = THEME_PALETTES.light.accent;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Mỗi Ngày Một Đoạn",
  slug: "moingaymotdoan",
  scheme: "moingaymotdoan",
  version: "0.1.0",
  orientation: "default",
  userInterfaceStyle: "automatic",
  icon: "./assets/icon.png",
  backgroundColor: LIGHT_PAPER,
  ios: {
    bundleIdentifier: "xyz.moingaymotdoan.app",
    supportsTablet: true,
    associatedDomains: ["applinks:moingaymotdoan.xyz"],
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: "xyz.moingaymotdoan.app",
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: LIGHT_PAPER,
    },
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        data: [
          {
            scheme: "https",
            host: "moingaymotdoan.xyz",
            pathPrefix: "/",
          },
        ],
        category: ["BROWSABLE", "DEFAULT"],
      },
    ],
  },
  plugins: [
    ["expo-router", { origin: "https://moingaymotdoan.xyz" }],
    "expo-font",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        imageWidth: 160,
        resizeMode: "contain",
        backgroundColor: LIGHT_PAPER,
        dark: {
          image: "./assets/splash-icon.png",
          backgroundColor: DARK_PAPER,
        },
      },
    ],
    ["expo-sqlite", { enableFTS: true }],
    "expo-secure-store",
    [
      "expo-notifications",
      {
        icon: "./assets/notification-icon.png",
        color: LIGHT_ACCENT,
        defaultChannel: "reading-reminders",
      },
    ],
    "expo-web-browser",
    [
      "expo-audio",
      {
        microphonePermission: false,
        recordAudioAndroid: false,
        enableBackgroundPlayback: true,
      },
    ],
    [
      "expo-image-picker",
      {
        photosPermission: "Cho phép chọn ảnh đại diện cho thẻ chia sẻ.",
        cameraPermission: false,
        microphonePermission: false,
      },
    ],
  ],
  experiments: {
    typedRoutes: true,
  },
});
