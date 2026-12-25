import { describe, expect, it } from "vitest";
import { redirectSystemPath } from "./native-intent";

describe("redirectSystemPath (Universal Links / App Links web-to-mobile translation)", () => {
  it("translates Vietnamese and English Bible chapter web paths and full URLs", () => {
    expect(redirectSystemPath({ path: "/thi-thien/23" })).toBe("/chapter/thi-thien/23");
    expect(redirectSystemPath({ path: "/en/psalms/23" })).toBe("/chapter/psalms/23");
    expect(redirectSystemPath({ path: "https://moingaymotdoan.xyz/sang-the-ky/1" })).toBe(
      "/chapter/sang-the-ky/1",
    );
    expect(redirectSystemPath({ path: "https://moingaymotdoan.xyz/en/genesis/1/" })).toBe(
      "/chapter/genesis/1",
    );
  });

  it("translates Vietnamese and English mood, history, worship, account, settings, ebook, and legal paths", () => {
    expect(redirectSystemPath({ path: "/cam-xuc" })).toBe("/(tabs)/moods");
    expect(redirectSystemPath({ path: "/en/moods" })).toBe("/(tabs)/moods");
    expect(redirectSystemPath({ path: "/cam-xuc/lo-au" })).toBe("/mood/lo-au");
    expect(redirectSystemPath({ path: "/en/moods/anxiety" })).toBe("/mood/anxiety");
    expect(redirectSystemPath({ path: "/lich-su" })).toBe("/(tabs)/history");
    expect(redirectSystemPath({ path: "/en/history" })).toBe("/(tabs)/history");
    expect(redirectSystemPath({ path: "/tho-phuong" })).toBe("/(tabs)/worship");
    expect(redirectSystemPath({ path: "/en/worship" })).toBe("/(tabs)/worship");
    expect(redirectSystemPath({ path: "/tai-khoan" })).toBe("/(tabs)/account");
    expect(redirectSystemPath({ path: "/en/account" })).toBe("/(tabs)/account");
    expect(redirectSystemPath({ path: "/tuy-chinh" })).toBe("/settings");
    expect(redirectSystemPath({ path: "/en/settings" })).toBe("/settings");
    expect(redirectSystemPath({ path: "/ebook" })).toBe("/settings?section=ebook");
    expect(redirectSystemPath({ path: "/en/ebook" })).toBe("/settings?section=ebook");
    expect(redirectSystemPath({ path: "/quyen-rieng-tu" })).toBe("/legal?tab=privacy");
    expect(redirectSystemPath({ path: "/en/privacy" })).toBe("/legal?tab=privacy");
    expect(redirectSystemPath({ path: "/dieu-khoan" })).toBe("/legal?tab=terms");
    expect(redirectSystemPath({ path: "/en/terms" })).toBe("/legal?tab=terms");
    expect(redirectSystemPath({ path: "/lien-he" })).toBe("/legal?tab=contact");
    expect(redirectSystemPath({ path: "/en/contact" })).toBe("/legal?tab=contact");
  });

  it("preserves native Expo Router routes and WorkOS PKCE auth callbacks verbatim", () => {
    expect(
      redirectSystemPath({ path: "moingaymotdoan://auth/callback?code=abc&state=xyz" }),
    ).toBe("/auth/callback?code=abc&state=xyz");
    expect(redirectSystemPath({ path: "moingaymotdoan:///settings" })).toBe("/settings");
    expect(redirectSystemPath({ path: "moingaymotdoan:///tuy-chinh" })).toBe("/settings");
    expect(redirectSystemPath({ path: "moingaymotdoan:///thi-thien/23" })).toBe(
      "/chapter/thi-thien/23",
    );
    expect(redirectSystemPath({ path: "///settings" })).toBe("/settings");
    expect(redirectSystemPath({ path: "/chapter/giang/3" })).toBe("/chapter/giang/3");
    expect(redirectSystemPath({ path: "/mood/vui-mung" })).toBe("/mood/vui-mung");
    expect(redirectSystemPath({ path: "/(tabs)/worship" })).toBe("/(tabs)/worship");
    expect(redirectSystemPath({ path: "/settings?section=ebook" })).toBe(
      "/settings?section=ebook",
    );
    expect(redirectSystemPath({ path: "/" })).toBe("/(tabs)");
    expect(redirectSystemPath({ path: "/en" })).toBe("/(tabs)");
    expect(redirectSystemPath({ path: "/unknown-book/99" })).toBe("/(tabs)");
  });
});
