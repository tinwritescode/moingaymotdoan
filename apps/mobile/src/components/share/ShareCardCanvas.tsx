import { initialOf } from "@moingaymotdoan/core/profile";
import type { FlameKind, ShareTemplate } from "@moingaymotdoan/core/streak";
import { getReadingFont, UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useEffect, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from "react-native-svg";
import { FlameView } from "../ui/FlameView";
import {
  archSvgPath,
  CELESTIAL_STARS,
  fourPointStarPoints,
  getShareTemplateSpec,
  SHARE_DIMENSIONS,
  SITE_HOST,
  type ShareSize,
  type ShareTemplateArtSpec,
} from "./share-card-themes";

const SERIF = getReadingFont("source-serif").nativeFamily;
const SANS = UI_FONT_FAMILIES.native;

export type ShareCardIdentity = {
  name: string;
  avatar: string | null;
};

export type ShareCardCanvasProps = {
  size: ShareSize;
  template: ShareTemplate;
  days: number;
  flame: FlameKind;
  last30: readonly boolean[];
  /** Formatted date string, e.g. 29.11.2026. */
  date: string;
  site: string;
  tagline: string;
  verse: string;
  verseRef: string;
  identity?: ShareCardIdentity | null;
  /** Rendered width in dp; height follows 4:5 (post) or 9:16 (story) cleanly without transforms. */
  width: number;
};

type IdentityBadgeProps = {
  identity: ShareCardIdentity | null | undefined;
  site: string;
  spec: ShareTemplateArtSpec;
  s: number;
  align?: "center" | "left";
  pill?: boolean;
  compact?: boolean;
};

function IdentityBadge({
  identity,
  site,
  spec,
  s,
  align = "center",
  pill = false,
  compact = false,
}: IdentityBadgeProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [identity?.avatar]);

  const avatarSize = Math.round((compact ? 18 : 22) * s);
  const fontSize = (compact ? 10 : 11) * s;

  if (!identity) {
    if (pill) {
      return (
        <View
          style={[
            styles.identityPill,
            {
              backgroundColor: spec.surface,
              borderColor: spec.rule,
              paddingHorizontal: 12 * s,
              paddingVertical: 5 * s,
              borderRadius: 999,
            },
          ]}
        >
          <Text
            numberOfLines={1}
            style={{
              fontFamily: SANS.medium,
              fontSize,
              color: spec.accent,
            }}
          >
            {site}
          </Text>
        </View>
      );
    }
    return (
      <Text
        numberOfLines={1}
        style={{
          fontFamily: spec.layout === "monochrome" ? SANS.semibold : SANS.medium,
          fontSize,
          color: spec.layout === "dawn" ? "#7a6332" : spec.accent,
          textAlign: align,
        }}
      >
        {site}
      </Text>
    );
  }

  const content = (
    <View
      style={[
        styles.identityRow,
        {
          justifyContent: align === "center" ? "center" : "flex-start",
          gap: 6 * s,
        },
      ]}
    >
      <View
        style={{
          width: avatarSize + 4 * s,
          height: avatarSize + 4 * s,
          borderRadius: 999,
          borderWidth: Math.max(1, 1.3 * s),
          borderColor: spec.layout === "dawn" ? "#c9962f" : spec.accent,
          backgroundColor: spec.ringGap,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: avatarSize,
            height: avatarSize,
            borderRadius: 999,
            backgroundColor: spec.avatarFill,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {identity.avatar && !imgFailed ? (
            <Image
              source={{ uri: identity.avatar }}
              onError={() => setImgFailed(true)}
              style={{ width: avatarSize, height: avatarSize, borderRadius: 999 }}
              resizeMode="cover"
            />
          ) : (
            <Text
              style={{
                fontFamily: SERIF.semibold,
                fontSize: avatarSize * 0.54,
                color:
                  spec.layout === "dawn"
                    ? "#8b6f26"
                    : spec.layout === "moss"
                      ? "#f4f2eb"
                      : spec.accent,
              }}
            >
              {initialOf(identity.name)}
            </Text>
          )}
        </View>
      </View>
      <Text
        numberOfLines={1}
        style={{
          fontFamily: SANS.medium,
          fontSize,
          color: spec.ink,
          maxWidth: (compact ? 145 : 220) * s,
        }}
      >
        {identity.name}
      </Text>
    </View>
  );

  if (pill) {
    return (
      <View
        style={[
          styles.identityPill,
          {
            backgroundColor: spec.surface,
            borderColor: spec.rule,
            paddingHorizontal: 10 * s,
            paddingVertical: 4 * s,
            borderRadius: 999,
          },
        ]}
      >
        {content}
      </View>
    );
  }

  return content;
}

function DotsGrid3x10({
  last30,
  onColor,
  offColor,
  s,
  dotSize = 9,
  gap = 8,
  glowColor,
  outlineOffColor,
  shape = "circle",
  checkmarks = false,
  stars = false,
}: {
  last30: readonly boolean[];
  onColor: string;
  offColor: string;
  s: number;
  dotSize?: number;
  gap?: number;
  glowColor?: string;
  outlineOffColor?: string;
  shape?: "circle" | "square";
  checkmarks?: boolean;
  stars?: boolean;
}) {
  const size = dotSize * s;
  const g = gap * s;
  const rows = [last30.slice(0, 10), last30.slice(10, 20), last30.slice(20, 30)];

  return (
    <View style={{ gap: g, alignItems: "center" }}>
      {rows.map((row, rIdx) => (
        <View key={rIdx} style={{ flexDirection: "row", gap: g, alignItems: "center" }}>
          {row.map((on, cIdx) => {
            if (stars) {
              return (
                <View
                  key={cIdx}
                  style={{
                    width: size,
                    height: size,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Svg width={size} height={size} viewBox="0 0 16 16">
                    {on ? (
                      <>
                        <Circle cx={8} cy={8} r={7.2} fill="rgba(235, 208, 130, 0.22)" />
                        <Polygon points={fourPointStarPoints(8, 8, 6.4)} fill={onColor} />
                      </>
                    ) : (
                      <Circle cx={8} cy={8} r={2.8} fill={offColor} />
                    )}
                  </Svg>
                </View>
              );
            }

            if (checkmarks) {
              return (
                <View
                  key={cIdx}
                  style={{
                    width: size,
                    height: size,
                    borderRadius: 3.5 * s,
                    backgroundColor: on ? onColor : offColor,
                    borderWidth: on ? 0 : Math.max(0.8, 0.9 * s),
                    borderColor: outlineOffColor ?? offColor,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {on ? (
                    <Svg width={size * 0.72} height={size * 0.72} viewBox="0 0 14 14">
                      <Path
                        d="M3 7.3 L5.8 10.1 L11 4.4"
                        fill="none"
                        stroke="#fbfaf6"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  ) : null}
                </View>
              );
            }

            const radius = shape === "circle" ? size / 2 : 3.2 * s;
            return (
              <View
                key={cIdx}
                style={{
                  width: size,
                  height: size,
                  borderRadius: radius,
                  backgroundColor: on ? onColor : offColor,
                  borderWidth: !on && outlineOffColor ? Math.max(0.8, 0.8 * s) : 0,
                  borderColor: outlineOffColor,
                  shadowColor: on && glowColor ? glowColor : "transparent",
                  shadowOpacity: on && glowColor ? 0.75 : 0,
                  shadowRadius: 3 * s,
                  shadowOffset: { width: 0, height: 0 },
                }}
              />
            );
          })}
        </View>
      ))}
    </View>
  );
}

function FooterRow({
  date,
  dateColor,
  hostColor,
  s,
  boldHost = false,
}: {
  date: string;
  dateColor: string;
  hostColor: string;
  s: number;
  boldHost?: boolean;
}) {
  return (
    <View style={styles.footerRow}>
      <Text style={{ fontFamily: SANS.regular, fontSize: 9.5 * s, color: dateColor }}>{date}</Text>
      <Text
        style={{
          fontFamily: boldHost ? SANS.semibold : SANS.medium,
          fontSize: 9.5 * s,
          color: hostColor,
        }}
      >
        {SITE_HOST}
      </Text>
    </View>
  );
}

function CrosshairDivider({
  width,
  lineColor,
  diamondColor,
  s,
}: {
  width: number;
  lineColor: string;
  diamondColor: string;
  s: number;
}) {
  const h = 10 * s;
  const cy = h / 2;
  const cx = width / 2;
  const d = 2.6 * s;
  return (
    <Svg width={width} height={h}>
      <Line x1={0} y1={cy} x2={cx - 8 * s} y2={cy} stroke={lineColor} strokeWidth={1} />
      <Line x1={cx + 8 * s} y1={cy} x2={width} y2={cy} stroke={lineColor} strokeWidth={1} />
      <Polygon
        points={`${cx},${cy - d} ${cx + d},${cy} ${cx},${cy + d} ${cx - d},${cy}`}
        fill={diamondColor}
      />
    </Svg>
  );
}

/**
 * Pure React Native + SVG share card canvas implementing all 11 templates from
 * `@moingaymotdoan/core/streak` across Post (4:5) and Story (9:16) ratios.
 * Designed for crisp live preview AND frame-exact `react-native-view-shot` capture.
 */
export function ShareCardCanvas(props: ShareCardCanvasProps) {
  const { size, template, days, flame, last30, date, site, tagline, verse, verseRef, identity, width } =
    props;
  const dims = SHARE_DIMENSIONS[size];
  const s = width / dims.baseWidth;
  const height = dims.baseHeight * s;
  const story = size === "story";
  const spec = getShareTemplateSpec(template);
  const quotedVerse = verse.startsWith("“") ? verse : `“${verse}”`;
  const activeCount = last30.filter(Boolean).length;

  const renderTemplateBody = () => {
    switch (template) {
      case "paper": {
        const medallion = (story ? 116 : 104) * s;
        return (
          <View
            style={[
              styles.fill,
              {
                backgroundColor: spec.bg,
                paddingHorizontal: 26 * s,
                paddingTop: (story ? 64 : 26) * s,
                paddingBottom: (story ? 28 : 18) * s,
                justifyContent: "space-between",
                alignItems: "center",
              },
            ]}
          >
            <IdentityBadge identity={identity} site={site} spec={spec} s={s} />

            <View style={{ alignItems: "center", gap: (story ? 14 : 9) * s }}>
              <View
                style={{
                  width: medallion,
                  height: medallion,
                  borderRadius: medallion / 2,
                  backgroundColor: spec.medallionBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FlameView kind={flame} mode="lit" size={Math.round(medallion * 0.72)} staticOnly />
              </View>

              <View style={{ alignItems: "center" }}>
                <Text
                  style={{
                    fontFamily: SERIF.semibold,
                    fontSize: (story ? 76 : 68) * s,
                    lineHeight: (story ? 82 : 74) * s,
                    color: spec.ink,
                  }}
                >
                  {days}
                </Text>
                <Text
                  style={{
                    fontFamily: SANS.regular,
                    fontSize: 13.5 * s,
                    color: spec.ink,
                    marginTop: 2 * s,
                  }}
                >
                  {tagline}
                </Text>
              </View>

              <View style={{ marginTop: 4 * s }}>
                <DotsGrid3x10
                  last30={last30}
                  onColor={spec.accent}
                  offColor={spec.dotOff}
                  s={s}
                  dotSize={9.5}
                  gap={8}
                />
              </View>
            </View>

            <View style={{ alignItems: "center", gap: 6 * s, paddingHorizontal: 8 * s }}>
              <Text
                numberOfLines={3}
                style={{
                  fontFamily: SERIF.italic,
                  fontSize: (story ? 13.5 : 12.2) * s,
                  lineHeight: (story ? 19.5 : 17.5) * s,
                  color: spec.ink,
                  textAlign: "center",
                }}
              >
                {quotedVerse}
              </Text>
              <Text style={{ fontFamily: SANS.regular, fontSize: 10 * s, color: spec.muted }}>
                {verseRef}
              </Text>
            </View>

            <FooterRow date={date} dateColor={spec.footerDate} hostColor={spec.footerHost} s={s} />
          </View>
        );
      }

      case "night": {
        const medallion = (story ? 106 : 92) * s;
        const outer = 14 * s;
        const inner = 19 * s;
        const lanternCy = story ? height * 0.3 : height * 0.25;
        return (
          <View style={styles.fill}>
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="nightBg" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#171d19" />
                  <Stop offset="0.55" stopColor="#121714" />
                  <Stop offset="1" stopColor="#0d110f" />
                </LinearGradient>
                <RadialGradient id="nightGlow" cx="50%" cy={`${(lanternCy / height) * 100}%`} r="46%">
                  <Stop offset="0" stopColor="#e0b352" stopOpacity="0.34" />
                  <Stop offset="0.5" stopColor="#e0b352" stopOpacity="0.1" />
                  <Stop offset="1" stopColor="#e0b352" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Rect width={width} height={height} fill="url(#nightBg)" />
              <Rect width={width} height={height} fill="url(#nightGlow)" />
              <Rect
                x={outer}
                y={outer}
                width={width - outer * 2}
                height={height - outer * 2}
                fill="none"
                stroke="rgba(224, 181, 83, 0.3)"
                strokeWidth={1}
              />
              <Rect
                x={inner}
                y={inner}
                width={width - inner * 2}
                height={height - inner * 2}
                fill="none"
                stroke="rgba(224, 181, 83, 0.14)"
                strokeWidth={0.8}
              />
              {[
                [outer, outer],
                [width - outer, outer],
                [outer, height - outer],
                [width - outer, height - outer],
              ].map(([cx, cy], idx) => (
                <Polygon
                  key={idx}
                  points={`${cx},${cy - 3 * s} ${cx + 3 * s},${cy} ${cx},${cy + 3 * s} ${cx - 3 * s},${cy}`}
                  fill="#e0b553"
                />
              ))}
            </Svg>

            <View
              style={[
                styles.fill,
                {
                  paddingHorizontal: 30 * s,
                  paddingTop: (story ? 74 : 30) * s,
                  paddingBottom: (story ? 36 : 26) * s,
                  justifyContent: "space-between",
                  alignItems: "center",
                },
              ]}
            >
              <IdentityBadge identity={identity} site={site} spec={spec} s={s} />

              <View style={{ alignItems: "center", gap: (story ? 14 : 9) * s }}>
                <View
                  style={{
                    width: medallion + 14 * s,
                    height: medallion + 14 * s,
                    borderRadius: 999,
                    borderWidth: 1.2 * s,
                    borderColor: "rgba(224, 181, 83, 0.45)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: medallion,
                      height: medallion,
                      borderRadius: medallion / 2,
                      backgroundColor: spec.medallionBg,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FlameView kind={flame} mode="lit" size={Math.round(medallion * 0.74)} staticOnly />
                  </View>
                </View>

                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      fontFamily: SERIF.semibold,
                      fontSize: (story ? 76 : 64) * s,
                      lineHeight: (story ? 82 : 70) * s,
                      color: spec.ink,
                    }}
                  >
                    {days}
                  </Text>
                  <Text style={{ fontFamily: SANS.regular, fontSize: 13 * s, color: spec.muted }}>
                    {tagline}
                  </Text>
                </View>

                <CrosshairDivider
                  width={150 * s}
                  lineColor="rgba(224, 181, 83, 0.34)"
                  diamondColor="#e0b553"
                  s={s}
                />

                <DotsGrid3x10
                  last30={last30}
                  onColor={spec.secondaryAccent}
                  offColor={spec.dotOff}
                  glowColor="#e6bd5c"
                  s={s}
                  dotSize={8.5}
                  gap={8}
                />
              </View>

              <View style={{ alignItems: "center", gap: 5 * s, paddingHorizontal: 6 * s }}>
                <Text
                  numberOfLines={3}
                  style={{
                    fontFamily: SERIF.italic,
                    fontSize: (story ? 13 : 11.8) * s,
                    lineHeight: (story ? 18.5 : 16.8) * s,
                    color: spec.ink,
                    textAlign: "center",
                  }}
                >
                  {quotedVerse}
                </Text>
                <Text style={{ fontFamily: SANS.regular, fontSize: 9.5 * s, color: spec.accent }}>
                  {verseRef}
                </Text>
              </View>

              <FooterRow date={date} dateColor={spec.footerDate} hostColor={spec.footerHost} s={s} />
            </View>
          </View>
        );
      }

      case "moss": {
        const medallion = (story ? 104 : 88) * s;
        const emblemCy = story ? height * 0.28 : height * 0.24;
        return (
          <View style={styles.fill}>
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
              <Defs>
                <RadialGradient id="mossBg" cx="50%" cy="32%" r="76%">
                  <Stop offset="0" stopColor="#355341" />
                  <Stop offset="0.55" stopColor="#284133" />
                  <Stop offset="1" stopColor="#1e3227" />
                </RadialGradient>
              </Defs>
              <Rect width={width} height={height} fill="url(#mossBg)" />
              {[medallion * 0.82, medallion * 1.24, medallion * 1.68].map((r, idx) => (
                <Circle
                  key={idx}
                  cx={width / 2}
                  cy={emblemCy}
                  r={r}
                  fill="none"
                  stroke="rgba(244, 242, 235, 0.07)"
                  strokeWidth={1.2}
                />
              ))}
            </Svg>

            <View
              style={[
                styles.fill,
                {
                  paddingHorizontal: 24 * s,
                  paddingTop: (story ? 64 : 24) * s,
                  paddingBottom: (story ? 30 : 20) * s,
                  justifyContent: "space-between",
                  alignItems: "center",
                },
              ]}
            >
              <IdentityBadge identity={identity} site={site} spec={spec} s={s} pill />

              <View style={{ alignItems: "center", gap: (story ? 14 : 9) * s }}>
                <View
                  style={{
                    width: medallion + 16 * s,
                    height: medallion + 16 * s,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Svg
                    width={medallion + 16 * s}
                    height={medallion + 16 * s}
                    style={StyleSheet.absoluteFill}
                  >
                    <Circle
                      cx={(medallion + 16 * s) / 2}
                      cy={(medallion + 16 * s) / 2}
                      r={medallion / 2 + 6.5 * s}
                      fill="none"
                      stroke="rgba(230, 200, 122, 0.55)"
                      strokeWidth={1.3}
                      strokeDasharray={`${3.5 * s} ${5 * s}`}
                    />
                  </Svg>
                  <View
                    style={{
                      width: medallion,
                      height: medallion,
                      borderRadius: medallion / 2,
                      backgroundColor: spec.medallionBg,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FlameView kind={flame} mode="lit" size={Math.round(medallion * 0.74)} staticOnly />
                  </View>
                </View>

                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      fontFamily: SERIF.semibold,
                      fontSize: (story ? 76 : 64) * s,
                      lineHeight: (story ? 82 : 70) * s,
                      color: spec.ink,
                    }}
                  >
                    {days}
                  </Text>
                  <Text style={{ fontFamily: SANS.regular, fontSize: 13 * s, color: spec.muted }}>
                    {tagline}
                  </Text>
                </View>

                {/* 30-day vertical capsule tick strip */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 3.4 * s,
                    height: (story ? 22 : 18) * s,
                  }}
                >
                  {last30.map((on, i) => (
                    <View
                      key={i}
                      style={{
                        width: 5.8 * s,
                        height: (on ? (story ? 20 : 16) : (story ? 11 : 9)) * s,
                        borderRadius: 999,
                        backgroundColor: on ? spec.accent : spec.dotOff,
                      }}
                    />
                  ))}
                </View>
              </View>

              {/* Frosted botanical verse card */}
              <View
                style={{
                  width: "100%",
                  borderRadius: 14 * s,
                  borderWidth: 1,
                  borderColor: spec.rule,
                  backgroundColor: spec.surface,
                  paddingHorizontal: 16 * s,
                  paddingVertical: (story ? 18 : 13) * s,
                  alignItems: "center",
                  gap: 6 * s,
                }}
              >
                <Text
                  numberOfLines={3}
                  style={{
                    fontFamily: SERIF.italic,
                    fontSize: (story ? 13 : 11.8) * s,
                    lineHeight: (story ? 18.5 : 16.8) * s,
                    color: spec.ink,
                    textAlign: "center",
                  }}
                >
                  {quotedVerse}
                </Text>
                <Text style={{ fontFamily: SANS.medium, fontSize: 9.5 * s, color: spec.accent }}>
                  {verseRef}
                </Text>
              </View>

              <FooterRow date={date} dateColor={spec.footerDate} hostColor={spec.footerHost} s={s} />
            </View>
          </View>
        );
      }

      case "manuscript": {
        const fx = 15 * s;
        const fy = (story ? 42 : 15) * s;
        const fw = width - fx * 2;
        const fh = height - fy * 2;
        const corner = 9 * s;
        const nicheW = (story ? 94 : 88) * s;
        const nicheH = (story ? 112 : 98) * s;
        return (
          <View style={[styles.fill, { backgroundColor: spec.bg }]}>
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
              <Rect
                x={fx}
                y={fy}
                width={fw}
                height={fh}
                fill="none"
                stroke="#c8bba0"
                strokeWidth={1.3}
              />
              <Rect
                x={fx + 4.5 * s}
                y={fy + 4.5 * s}
                width={fw - 9 * s}
                height={fh - 9 * s}
                fill="none"
                stroke="#dfd5be"
                strokeWidth={0.8}
              />
              {[
                `M ${fx + corner} ${fy} L ${fx} ${fy} L ${fx} ${fy + corner}`,
                `M ${fx + fw - corner} ${fy} L ${fx + fw} ${fy} L ${fx + fw} ${fy + corner}`,
                `M ${fx + corner} ${fy + fh} L ${fx} ${fy + fh} L ${fx} ${fy + fh - corner}`,
                `M ${fx + fw - corner} ${fy + fh} L ${fx + fw} ${fy + fh} L ${fx + fw} ${fy + fh - corner}`,
              ].map((d, idx) => (
                <Path key={idx} d={d} fill="none" stroke={spec.accent} strokeWidth={1.8} />
              ))}
            </Svg>

            <View
              style={[
                styles.fill,
                {
                  paddingHorizontal: 32 * s,
                  paddingTop: fy + 16 * s,
                  paddingBottom: fy + 14 * s,
                  justifyContent: "space-between",
                },
              ]}
            >
              {/* Header row inside bookplate */}
              <View>
                <View style={styles.splitRow}>
                  <IdentityBadge identity={identity} site={site} spec={spec} s={s} align="left" compact />
                  <Text style={{ fontFamily: SANS.regular, fontSize: 9.5 * s, color: "#636a62" }}>
                    {date}
                  </Text>
                </View>
                <View style={{ height: 1, backgroundColor: spec.rule, marginTop: 10 * s }} />
              </View>

              {/* Split hero: giant serif numeral left, arched niche right */}
              <View>
                <View style={styles.splitHeroRow}>
                  <View style={{ flex: 1, paddingRight: 10 * s }}>
                    <Text
                      style={{
                        fontFamily: SERIF.semibold,
                        fontSize: (days >= 100 ? (story ? 64 : 56) : story ? 78 : 68) * s,
                        lineHeight: (story ? 82 : 70) * s,
                        color: spec.ink,
                      }}
                    >
                      {days}
                    </Text>
                    <Text
                      style={{
                        fontFamily: SANS.regular,
                        fontSize: (story ? 13 : 11.8) * s,
                        lineHeight: (story ? 18 : 16) * s,
                        color: spec.muted,
                        marginTop: 4 * s,
                      }}
                    >
                      {tagline}
                    </Text>
                  </View>

                  <View
                    style={{
                      width: nicheW,
                      height: nicheH,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Svg width={nicheW} height={nicheH} style={StyleSheet.absoluteFill}>
                      <Path
                        d={archSvgPath(1, 1, nicheW - 2, nicheH - 2, 8 * s)}
                        fill="#ede3ca"
                        stroke="#cbb98f"
                        strokeWidth={1.2}
                      />
                    </Svg>
                    <FlameView kind={flame} mode="lit" size={Math.round(nicheW * 0.74)} staticOnly />
                  </View>
                </View>
                <View style={{ height: 1, backgroundColor: spec.rule, marginTop: (story ? 18 : 12) * s }} />
              </View>

              {/* 3×10 folio squares */}
              <View style={{ alignItems: "center" }}>
                <DotsGrid3x10
                  last30={last30}
                  onColor={spec.secondaryAccent}
                  offColor={spec.dotOff}
                  outlineOffColor="#d7ccb4"
                  shape="square"
                  s={s}
                  dotSize={17}
                  gap={7}
                />
                <View
                  style={{
                    width: "100%",
                    height: 1,
                    backgroundColor: spec.rule,
                    marginTop: (story ? 20 : 12) * s,
                  }}
                />
              </View>

              {/* Editorial left-aligned scripture callout */}
              <View style={{ flexDirection: "row", gap: 10 * s, paddingVertical: 4 * s }}>
                <View style={{ width: 2.2 * s, backgroundColor: spec.accent, borderRadius: 2 }} />
                <View style={{ flex: 1, gap: 5 * s }}>
                  <Text
                    style={{
                      fontFamily: SERIF.semibold,
                      fontSize: 24 * s,
                      lineHeight: 20 * s,
                      color: "rgba(139, 111, 38, 0.32)",
                    }}
                  >
                    “
                  </Text>
                  <Text
                    numberOfLines={3}
                    style={{
                      fontFamily: SERIF.italic,
                      fontSize: (story ? 13.5 : 12) * s,
                      lineHeight: (story ? 19.5 : 17) * s,
                      color: spec.ink,
                    }}
                  >
                    {quotedVerse}
                  </Text>
                  <Text style={{ fontFamily: SANS.medium, fontSize: 10 * s, color: spec.accent }}>
                    {verseRef}
                  </Text>
                </View>
              </View>
            </View>

            {/* Centered URL tucked into bottom border break */}
            <View
              style={{
                position: "absolute",
                bottom: fy - 7 * s,
                alignSelf: "center",
                backgroundColor: spec.bg,
                paddingHorizontal: 10 * s,
              }}
            >
              <Text style={{ fontFamily: SANS.medium, fontSize: 9.5 * s, color: spec.footerHost }}>
                {SITE_HOST}
              </Text>
            </View>
          </View>
        );
      }

      case "dawn": {
        const archX = 28 * s;
        const archW = width - archX * 2;
        const archY = (story ? 102 : 48) * s;
        const archBottom = height - (story ? 44 : 26) * s;
        const archH = archBottom - archY;
        const medallion = (story ? 96 : 80) * s;
        return (
          <View style={styles.fill}>
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#f5e2c6" />
                  <Stop offset="0.45" stopColor="#f4efe2" />
                  <Stop offset="1" stopColor="#dde8df" />
                </LinearGradient>
                <RadialGradient id="dawnSun" cx="50%" cy={story ? "19%" : "16%"} r="46%">
                  <Stop offset="0" stopColor="#fff9eb" stopOpacity="0.9" />
                  <Stop offset="0.6" stopColor="#f6d69e" stopOpacity="0.25" />
                  <Stop offset="1" stopColor="#f6d69e" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Rect width={width} height={height} fill="url(#dawnSky)" />
              <Rect width={width} height={height} fill="url(#dawnSun)" />
              <Path
                d={archSvgPath(archX, archY, archW, archH, 14 * s)}
                fill="#fbfaf6"
                stroke="rgba(201, 150, 47, 0.28)"
                strokeWidth={1.2}
              />
            </Svg>

            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: archY,
                alignItems: "center",
                justifyContent: "center",
                paddingTop: (story ? 16 : 4) * s,
              }}
            >
              <IdentityBadge identity={identity} site={site} spec={spec} s={s} />
            </View>

            <View
              style={{
                position: "absolute",
                top: archY,
                left: archX,
                width: archW,
                height: archH,
                paddingHorizontal: 22 * s,
                paddingTop: (story ? 38 : 22) * s,
                paddingBottom: (story ? 24 : 16) * s,
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View
                style={{
                  width: medallion,
                  height: medallion,
                  borderRadius: medallion / 2,
                  backgroundColor: spec.medallionBg,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <FlameView kind={flame} mode="lit" size={Math.round(medallion * 0.74)} staticOnly />
              </View>

              <View style={{ alignItems: "center" }}>
                <Text
                  style={{
                    fontFamily: SERIF.semibold,
                    fontSize: (story ? 74 : 62) * s,
                    lineHeight: (story ? 78 : 66) * s,
                    color: spec.accent,
                  }}
                >
                  {days}
                </Text>
                <Text style={{ fontFamily: SANS.regular, fontSize: 12.5 * s, color: spec.ink }}>
                  {tagline}
                </Text>
              </View>

              <DotsGrid3x10
                last30={last30}
                onColor="#4d7059"
                offColor={spec.dotOff}
                s={s}
                dotSize={8.2}
                gap={7.5}
              />

              <CrosshairDivider
                width={120 * s}
                lineColor={spec.rule}
                diamondColor={spec.secondaryAccent}
                s={s}
              />

              <View style={{ alignItems: "center", gap: 4 * s }}>
                <Text
                  numberOfLines={2}
                  style={{
                    fontFamily: SERIF.italic,
                    fontSize: (story ? 12.5 : 11.2) * s,
                    lineHeight: (story ? 17.5 : 15.8) * s,
                    color: spec.ink,
                    textAlign: "center",
                  }}
                >
                  {quotedVerse}
                </Text>
                <Text style={{ fontFamily: SANS.regular, fontSize: 9.2 * s, color: "#7a6332" }}>
                  {verseRef}
                </Text>
              </View>
            </View>

            <View
              style={{
                position: "absolute",
                top: archBottom,
                bottom: 0,
                left: 0,
                right: 0,
                paddingHorizontal: 30 * s,
                justifyContent: "center",
              }}
            >
              <FooterRow date={date} dateColor={spec.footerDate} hostColor={spec.footerHost} s={s} />
            </View>
          </View>
        );
      }

      case "editorial": {
        const padX = 28 * s;
        const badge = (story ? 56 : 48) * s;
        const rows15 = [last30.slice(0, 15), last30.slice(15, 30)];
        return (
          <View style={[styles.fill, { backgroundColor: spec.bg }]}>
            {/* Deep-pine edge ribbon at top */}
            <View style={{ height: (story ? 7 : 5.5) * s, backgroundColor: spec.accent }} />

            {/* Upper alabaster canvas */}
            <View
              style={{
                flex: story ? 58 : 60,
                paddingHorizontal: padX,
                paddingTop: (story ? 52 : 22) * s,
                paddingBottom: (story ? 24 : 16) * s,
                justifyContent: "space-between",
              }}
            >
              <View style={styles.splitRow}>
                <IdentityBadge identity={identity} site={site} spec={spec} s={s} align="left" />
                <View
                  style={{
                    width: badge,
                    height: badge,
                    borderRadius: badge / 2,
                    backgroundColor: spec.medallionBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <FlameView kind={flame} mode="lit" size={Math.round(badge * 0.74)} staticOnly />
                </View>
              </View>

              <View>
                <Text
                  style={{
                    fontFamily: SERIF.semibold,
                    fontSize: (story ? 98 : 82) * s,
                    lineHeight: (story ? 102 : 86) * s,
                    color: spec.ink,
                  }}
                >
                  {days}
                </Text>
                <View style={[styles.splitRow, { marginTop: 4 * s }]}>
                  <Text style={{ fontFamily: SANS.medium, fontSize: 13.5 * s, color: spec.accent }}>
                    {tagline}
                  </Text>
                  <Text style={{ fontFamily: SANS.medium, fontSize: 10.5 * s, color: spec.muted }}>
                    {`${activeCount}/30`}
                  </Text>
                </View>
              </View>

              {/* 2 × 15 horizontal progress chips */}
              <View style={{ gap: 5 * s }}>
                {rows15.map((row, rIdx) => (
                  <View key={rIdx} style={{ flexDirection: "row", gap: 4 * s }}>
                    {row.map((on, cIdx) => (
                      <View
                        key={cIdx}
                        style={{
                          flex: 1,
                          height: (story ? 12 : 10) * s,
                          borderRadius: 3 * s,
                          backgroundColor: on ? spec.accent : spec.dotOff,
                        }}
                      />
                    ))}
                  </View>
                ))}
              </View>
            </View>

            {/* Lower sage-stone band */}
            <View
              style={{
                flex: story ? 42 : 40,
                backgroundColor: spec.surface,
                borderTopWidth: 1,
                borderTopColor: spec.rule,
                paddingHorizontal: padX,
                paddingTop: (story ? 26 : 18) * s,
                paddingBottom: (story ? 26 : 16) * s,
                justifyContent: "space-between",
              }}
            >
              <View style={{ gap: (story ? 14 : 10) * s }}>
                <View
                  style={{
                    width: 22 * s,
                    height: 2.5 * s,
                    borderRadius: 99,
                    backgroundColor: spec.accent,
                  }}
                />
                <Text
                  numberOfLines={3}
                  style={{
                    fontFamily: SERIF.italic,
                    fontSize: (story ? 14 : 12.6) * s,
                    lineHeight: (story ? 20.5 : 18) * s,
                    color: spec.ink,
                  }}
                >
                  {quotedVerse}
                </Text>
                <Text style={{ fontFamily: SANS.medium, fontSize: 10 * s, color: spec.accent }}>
                  {verseRef}
                </Text>
              </View>

              <FooterRow date={date} dateColor={spec.footerDate} hostColor={spec.footerHost} s={s} />
            </View>
          </View>
        );
      }

      case "postcard": {
        const stampW = (story ? 68 : 62) * s;
        const stampH = (story ? 78 : 70) * s;
        return (
          <View
            style={[
              styles.fill,
              {
                backgroundColor: spec.bg,
                paddingHorizontal: 22 * s,
                paddingTop: (story ? 56 : 20) * s,
                paddingBottom: (story ? 24 : 12) * s,
                justifyContent: "space-between",
                alignItems: "center",
              },
            ]}
          >
            {/* Outer woven stone frame */}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                top: 10 * s,
                left: 10 * s,
                right: 10 * s,
                bottom: 10 * s,
                borderWidth: 1,
                borderColor: "rgba(125, 117, 102, 0.24)",
              }}
            />

            {/* Floating white keepsake postcard */}
            <View
              style={{
                width: "100%",
                flex: 1,
                backgroundColor: spec.surface,
                borderRadius: 10 * s,
                borderWidth: 1,
                borderColor: spec.rule,
                padding: 20 * s,
                justifyContent: "space-between",
                marginBottom: (story ? 16 : 8) * s,
              }}
            >
              {/* Top row: identity + date left, perforated stamp right */}
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                <View style={{ flex: 1, paddingRight: 8 * s, gap: 4 * s }}>
                  <IdentityBadge identity={identity} site={site} spec={spec} s={s} align="left" compact />
                  <Text style={{ fontFamily: SANS.regular, fontSize: 9 * s, color: spec.muted }}>
                    {date}
                  </Text>
                </View>

                <View
                  style={{
                    width: stampW,
                    height: stampH,
                    backgroundColor: spec.medallionBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Svg width={stampW} height={stampH} style={StyleSheet.absoluteFill}>
                    <Rect
                      x={5 * s}
                      y={5 * s}
                      width={stampW - 10 * s}
                      height={stampH - 10 * s}
                      fill="none"
                      stroke="rgba(142, 74, 49, 0.34)"
                      strokeWidth={0.9}
                    />
                    {Array.from({ length: 7 }, (_, i) => {
                      const nx = (i * stampW) / 6;
                      return (
                        <G key={`h-${i}`}>
                          <Circle cx={nx} cy={0} r={2.3 * s} fill="#ffffff" />
                          <Circle cx={nx} cy={stampH} r={2.3 * s} fill="#ffffff" />
                        </G>
                      );
                    })}
                    {Array.from({ length: 6 }, (_, i) => {
                      const ny = ((i + 1) * stampH) / 7;
                      return (
                        <G key={`v-${i}`}>
                          <Circle cx={0} cy={ny} r={2.3 * s} fill="#ffffff" />
                          <Circle cx={stampW} cy={ny} r={2.3 * s} fill="#ffffff" />
                        </G>
                      );
                    })}
                  </Svg>
                  <FlameView kind={flame} mode="lit" size={Math.round(stampW * 0.72)} staticOnly />
                </View>
              </View>

              {/* Hero clay numeral + tagline */}
              <View>
                <Text
                  style={{
                    fontFamily: SERIF.semibold,
                    fontSize: (story ? 82 : 68) * s,
                    lineHeight: (story ? 86 : 72) * s,
                    color: spec.accent,
                  }}
                >
                  {days}
                </Text>
                <Text style={{ fontFamily: SANS.regular, fontSize: 13 * s, color: spec.ink }}>
                  {tagline}
                </Text>
              </View>

              {/* 3×10 stamped rings */}
              <DotsGrid3x10
                last30={last30}
                onColor={spec.accent}
                offColor={spec.dotOff}
                outlineOffColor="#d9d0c1"
                s={s}
                dotSize={9.5}
                gap={10}
              />

              {/* Ruled postcard verse lines */}
              <View style={{ gap: 5 * s }}>
                <View style={{ borderBottomWidth: 1, borderBottomColor: "#ebe4d6", paddingBottom: 6 * s }}>
                  <Text
                    numberOfLines={3}
                    style={{
                      fontFamily: SERIF.italic,
                      fontSize: (story ? 13 : 11.8) * s,
                      lineHeight: (story ? 19.5 : 17.5) * s,
                      color: spec.ink,
                    }}
                  >
                    {quotedVerse}
                  </Text>
                </View>
                <Text style={{ fontFamily: SANS.medium, fontSize: 9.5 * s, color: spec.accent }}>
                  {`— ${verseRef}`}
                </Text>
              </View>
            </View>

            <Text style={{ fontFamily: SANS.medium, fontSize: 9.5 * s, color: spec.footerHost }}>
              {SITE_HOST}
            </Text>
          </View>
        );
      }

      case "celestial": {
        const medallion = (story ? 102 : 88) * s;
        const moonCy = story ? height * 0.29 : height * 0.25;
        return (
          <View style={styles.fill}>
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="celestialSky" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#101a2e" />
                  <Stop offset="0.5" stopColor="#192947" />
                  <Stop offset="1" stopColor="#0d1526" />
                </LinearGradient>
                <RadialGradient id="moonAura" cx="50%" cy={`${(moonCy / height) * 100}%`} r="45%">
                  <Stop offset="0" stopColor="#ebd082" stopOpacity="0.3" />
                  <Stop offset="0.5" stopColor="#94b4e8" stopOpacity="0.1" />
                  <Stop offset="1" stopColor="#101a2e" stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Rect width={width} height={height} fill="url(#celestialSky)" />
              <Rect width={width} height={height} fill="url(#moonAura)" />
              {[medallion * 0.68, medallion * 0.98, medallion * 1.38].map((r, idx) => (
                <Circle
                  key={idx}
                  cx={width / 2}
                  cy={moonCy}
                  r={r}
                  fill="none"
                  stroke="rgba(235, 208, 130, 0.16)"
                  strokeWidth={0.9}
                />
              ))}
              {CELESTIAL_STARS.map(([nx, ny, r, alpha, sparkle], idx) => {
                const sx = nx * width;
                const sy = ny * height;
                const fill = `rgba(245, 231, 186, ${alpha})`;
                return sparkle ? (
                  <Polygon key={idx} points={fourPointStarPoints(sx, sy, r * 0.8 * s)} fill={fill} />
                ) : (
                  <Circle key={idx} cx={sx} cy={sy} r={r * 0.5 * s} fill={fill} />
                );
              })}
            </Svg>

            <View
              style={[
                styles.fill,
                {
                  paddingHorizontal: 26 * s,
                  paddingTop: (story ? 66 : 24) * s,
                  paddingBottom: (story ? 28 : 18) * s,
                  justifyContent: "space-between",
                  alignItems: "center",
                },
              ]}
            >
              <IdentityBadge identity={identity} site={site} spec={spec} s={s} />

              <View style={{ alignItems: "center", gap: (story ? 14 : 9) * s }}>
                <View
                  style={{
                    width: medallion,
                    height: medallion,
                    borderRadius: medallion / 2,
                    backgroundColor: spec.medallionBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <FlameView kind={flame} mode="lit" size={Math.round(medallion * 0.74)} staticOnly />
                </View>

                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      fontFamily: SERIF.semibold,
                      fontSize: (story ? 76 : 64) * s,
                      lineHeight: (story ? 82 : 70) * s,
                      color: spec.ink,
                    }}
                  >
                    {days}
                  </Text>
                  <Text style={{ fontFamily: SANS.regular, fontSize: 13 * s, color: spec.muted }}>
                    {tagline}
                  </Text>
                </View>

                <CrosshairDivider
                  width={140 * s}
                  lineColor="rgba(235, 208, 130, 0.3)"
                  diamondColor="#ebd082"
                  s={s}
                />

                <DotsGrid3x10
                  last30={last30}
                  onColor={spec.accent}
                  offColor={spec.dotOff}
                  stars
                  s={s}
                  dotSize={12}
                  gap={7}
                />
              </View>

              <View style={{ alignItems: "center", gap: 5 * s, paddingHorizontal: 8 * s }}>
                <Text
                  numberOfLines={3}
                  style={{
                    fontFamily: SERIF.italic,
                    fontSize: (story ? 13 : 11.8) * s,
                    lineHeight: (story ? 18.5 : 16.8) * s,
                    color: spec.ink,
                    textAlign: "center",
                  }}
                >
                  {quotedVerse}
                </Text>
                <Text style={{ fontFamily: SANS.regular, fontSize: 9.5 * s, color: spec.accent }}>
                  {verseRef}
                </Text>
              </View>

              <FooterRow date={date} dateColor={spec.footerDate} hostColor={spec.footerHost} s={s} />
            </View>
          </View>
        );
      }

      case "terracotta": {
        const medallion = (story ? 94 : 76) * s;
        return (
          <View style={styles.fill}>
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="terraBg" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor="#b66749" />
                  <Stop offset="1" stopColor="#8e472f" />
                </LinearGradient>
              </Defs>
              <Rect width={width} height={height} fill="url(#terraBg)" />
            </Svg>

            <View
              style={[
                styles.fill,
                {
                  paddingHorizontal: 18 * s,
                  paddingTop: (story ? 34 : 16) * s,
                  paddingBottom: (story ? 24 : 14) * s,
                  justifyContent: "space-between",
                },
              ]}
            >
              {/* Upper limestone card */}
              <View
                style={{
                  backgroundColor: spec.surface,
                  borderRadius: 18 * s,
                  paddingHorizontal: 18 * s,
                  paddingVertical: (story ? 24 : 16) * s,
                  alignItems: "center",
                  gap: (story ? 12 : 8) * s,
                }}
              >
                <IdentityBadge identity={identity} site={site} spec={spec} s={s} />

                <View
                  style={{
                    width: medallion,
                    height: medallion,
                    borderRadius: medallion / 2,
                    backgroundColor: spec.medallionBg,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <FlameView kind={flame} mode="lit" size={Math.round(medallion * 0.74)} staticOnly />
                </View>

                <View style={{ alignItems: "center" }}>
                  <Text
                    style={{
                      fontFamily: SERIF.semibold,
                      fontSize: (story ? 74 : 60) * s,
                      lineHeight: (story ? 78 : 64) * s,
                      color: spec.ink,
                    }}
                  >
                    {days}
                  </Text>
                  <Text style={{ fontFamily: SANS.regular, fontSize: 12.5 * s, color: spec.muted }}>
                    {tagline}
                  </Text>
                </View>

                <DotsGrid3x10
                  last30={last30}
                  onColor={spec.accent}
                  offColor={spec.dotOff}
                  s={s}
                  dotSize={8.5}
                  gap={7.5}
                />
              </View>

              {/* Lower terracotta scripture stage */}
              <View style={{ alignItems: "center", gap: 6 * s, paddingHorizontal: 12 * s }}>
                <Text
                  numberOfLines={3}
                  style={{
                    fontFamily: SERIF.italic,
                    fontSize: (story ? 13.5 : 12.2) * s,
                    lineHeight: (story ? 19.5 : 17.5) * s,
                    color: "#fbf6ee",
                    textAlign: "center",
                  }}
                >
                  {quotedVerse}
                </Text>
                <Text
                  style={{
                    fontFamily: SANS.medium,
                    fontSize: 10 * s,
                    color: spec.secondaryAccent,
                  }}
                >
                  {verseRef}
                </Text>
              </View>

              <View style={{ paddingHorizontal: 8 * s }}>
                <FooterRow date={date} dateColor={spec.footerDate} hostColor={spec.footerHost} s={s} />
              </View>
            </View>
          </View>
        );
      }

      case "journal": {
        const marginX = 25 * s;
        const stickerW = (story ? 82 : 74) * s;
        const stickerH = (story ? 88 : 80) * s;
        const dotStep = 14 * s;
        const dotCols = Math.floor(width / dotStep);
        const dotRows = Math.floor(height / dotStep);
        const dotSegments: string[] = [];
        for (let r = 1; r <= dotRows; r++) {
          const y = (r * dotStep).toFixed(1);
          for (let c = 1; c <= dotCols; c++) {
            const x = (c * dotStep).toFixed(1);
            dotSegments.push(`M${x} ${y}h0.1`);
          }
        }
        return (
          <View style={[styles.fill, { backgroundColor: spec.bg }]}>
            <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
              <Path
                d={dotSegments.join(" ")}
                stroke="rgba(99, 106, 98, 0.24)"
                strokeWidth={1.7 * s}
                strokeLinecap="round"
                fill="none"
              />
              <Line
                x1={marginX}
                y1={0}
                x2={marginX}
                y2={height}
                stroke="rgba(182, 92, 74, 0.36)"
                strokeWidth={1.1}
              />
            </Svg>

            <View
              style={[
                styles.fill,
                {
                  paddingLeft: 38 * s,
                  paddingRight: 22 * s,
                  paddingTop: (story ? 58 : 24) * s,
                  paddingBottom: (story ? 26 : 16) * s,
                  justifyContent: "space-between",
                },
              ]}
            >
              {/* Top row: identity + date pill */}
              <View style={styles.splitRow}>
                <IdentityBadge identity={identity} site={site} spec={spec} s={s} align="left" compact />
                <View
                  style={{
                    backgroundColor: "#efe8d6",
                    borderRadius: 999,
                    paddingHorizontal: 9 * s,
                    paddingVertical: 3 * s,
                  }}
                >
                  <Text style={{ fontFamily: SANS.medium, fontSize: 8.8 * s, color: spec.muted }}>
                    {date}
                  </Text>
                </View>
              </View>

              {/* Hero row: highlighter numeral left + taped tilted sticker right */}
              <View style={styles.splitHeroRow}>
                <View style={{ flex: 1, paddingRight: 10 * s }}>
                  <View style={{ alignSelf: "flex-start" }}>
                    <View
                      style={{
                        position: "absolute",
                        left: -3 * s,
                        right: -6 * s,
                        bottom: 4 * s,
                        height: 20 * s,
                        borderRadius: 6 * s,
                        backgroundColor: spec.secondaryAccent,
                      }}
                    />
                    <Text
                      style={{
                        fontFamily: SERIF.semibold,
                        fontSize: (days >= 100 ? (story ? 62 : 54) : story ? 76 : 66) * s,
                        lineHeight: (story ? 80 : 68) * s,
                        color: spec.ink,
                      }}
                    >
                      {days}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: SANS.regular,
                      fontSize: 12 * s,
                      lineHeight: 16.5 * s,
                      color: "#485048",
                      marginTop: 4 * s,
                    }}
                  >
                    {tagline}
                  </Text>
                </View>

                <View
                  style={{
                    width: stickerW,
                    height: stickerH,
                    backgroundColor: "#ffffff",
                    borderRadius: 7 * s,
                    borderWidth: 1,
                    borderColor: "#ded8c8",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: [{ rotate: "-2.5deg" }],
                  }}
                >
                  <View
                    style={{
                      position: "absolute",
                      top: -5 * s,
                      width: 30 * s,
                      height: 9 * s,
                      backgroundColor: "rgba(232, 201, 118, 0.6)",
                    }}
                  />
                  <FlameView kind={flame} mode="lit" size={Math.round(stickerW * 0.74)} staticOnly />
                </View>
              </View>

              {/* 3×10 habit tracker checkboxes */}
              <View style={{ alignItems: "flex-start" }}>
                <DotsGrid3x10
                  last30={last30}
                  onColor={spec.accent}
                  offColor={spec.dotOff}
                  outlineOffColor="#d5d0c3"
                  checkmarks
                  s={s}
                  dotSize={19}
                  gap={6.5}
                />
              </View>

              {/* Sage-highlighted annotation card */}
              <View
                style={{
                  backgroundColor: spec.surface,
                  borderColor: spec.rule,
                  borderWidth: 1,
                  borderRadius: 10 * s,
                  padding: 12 * s,
                  gap: 7 * s,
                }}
              >
                <Text
                  numberOfLines={3}
                  style={{
                    fontFamily: SERIF.italic,
                    fontSize: (story ? 13 : 11.8) * s,
                    lineHeight: (story ? 18.5 : 16.8) * s,
                    color: spec.ink,
                  }}
                >
                  {quotedVerse}
                </Text>
                <View
                  style={{
                    alignSelf: "flex-start",
                    backgroundColor: "#d9e7d6",
                    borderRadius: 4 * s,
                    paddingHorizontal: 7 * s,
                    paddingVertical: 2.5 * s,
                  }}
                >
                  <Text style={{ fontFamily: SANS.medium, fontSize: 9.2 * s, color: "#365642" }}>
                    {verseRef}
                  </Text>
                </View>
              </View>

              <Text
                style={{
                  fontFamily: SANS.medium,
                  fontSize: 9.5 * s,
                  color: spec.footerHost,
                  textAlign: "right",
                }}
              >
                {SITE_HOST}
              </Text>
            </View>
          </View>
        );
      }

      case "monochrome": {
        const fx = 15 * s;
        const fy = (story ? 40 : 15) * s;
        const borderW = Math.max(1.2, 1.4 * s);
        const aperture = (story ? 84 : 74) * s;
        return (
          <View
            style={[
              styles.fill,
              {
                backgroundColor: spec.bg,
                paddingHorizontal: fx,
                paddingVertical: fy,
              },
            ]}
          >
            <View style={{ flex: 1, borderWidth: borderW, borderColor: spec.ink }}>
              {/* Row 1: Identity | Date */}
              <View
                style={{
                  flexDirection: "row",
                  borderBottomWidth: borderW,
                  borderBottomColor: spec.ink,
                  minHeight: (story ? 38 : 32) * s,
                }}
              >
                <View
                  style={{
                    flex: 68,
                    paddingHorizontal: 12 * s,
                    justifyContent: "center",
                    borderRightWidth: borderW,
                    borderRightColor: spec.ink,
                  }}
                >
                  <IdentityBadge identity={identity} site={site} spec={spec} s={s} align="left" compact />
                </View>
                <View style={{ flex: 32, alignItems: "center", justifyContent: "center" }}>
                  <Text style={{ fontFamily: SANS.medium, fontSize: 9.2 * s, color: spec.ink }}>
                    {date}
                  </Text>
                </View>
              </View>

              {/* Row 2: Giant numeral + tagline | Inverted pure-ink gallery tile with white flame aperture */}
              <View
                style={{
                  flexDirection: "row",
                  borderBottomWidth: borderW,
                  borderBottomColor: spec.ink,
                  flex: story ? 36 : 38,
                }}
              >
                <View
                  style={{
                    flex: 60,
                    paddingHorizontal: 14 * s,
                    justifyContent: "center",
                    borderRightWidth: borderW,
                    borderRightColor: spec.ink,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: SERIF.semibold,
                      fontSize: (days >= 100 ? (story ? 64 : 54) : story ? 86 : 70) * s,
                      lineHeight: (story ? 90 : 74) * s,
                      color: spec.ink,
                    }}
                  >
                    {days}
                  </Text>
                  <Text
                    style={{
                      fontFamily: SANS.medium,
                      fontSize: 12 * s,
                      lineHeight: 16 * s,
                      color: "#3a3c39",
                      marginTop: 4 * s,
                    }}
                  >
                    {tagline}
                  </Text>
                </View>
                <View
                  style={{
                    flex: 40,
                    backgroundColor: spec.surface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <View
                    style={{
                      width: aperture,
                      height: aperture,
                      borderRadius: aperture / 2,
                      backgroundColor: spec.medallionBg,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <FlameView kind={flame} mode="lit" size={Math.round(aperture * 0.74)} staticOnly />
                  </View>
                </View>
              </View>

              {/* Row 3: 30 crisp vertical monochrome ink bars + ratio */}
              <View
                style={{
                  borderBottomWidth: borderW,
                  borderBottomColor: spec.ink,
                  paddingHorizontal: 14 * s,
                  paddingVertical: (story ? 12 : 9) * s,
                  gap: 6 * s,
                }}
              >
                <Text
                  style={{
                    fontFamily: SANS.semibold,
                    fontSize: 9.2 * s,
                    color: spec.ink,
                    textAlign: "right",
                  }}
                >
                  {`${activeCount} / 30`}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    gap: 3 * s,
                    height: (story ? 28 : 22) * s,
                  }}
                >
                  {last30.map((on, i) => (
                    <View
                      key={i}
                      style={{
                        flex: 1,
                        height: on ? "100%" : "52%",
                        backgroundColor: on ? spec.ink : spec.dotOff,
                      }}
                    />
                  ))}
                </View>
              </View>

              {/* Row 4: Gallery scripture compartment */}
              <View
                style={{
                  flex: story ? 36 : 34,
                  borderBottomWidth: borderW,
                  borderBottomColor: spec.ink,
                  paddingHorizontal: 18 * s,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6 * s,
                }}
              >
                <Text
                  numberOfLines={3}
                  style={{
                    fontFamily: SERIF.italic,
                    fontSize: (story ? 13.5 : 12.2) * s,
                    lineHeight: (story ? 19.5 : 17.5) * s,
                    color: spec.ink,
                    textAlign: "center",
                  }}
                >
                  {quotedVerse}
                </Text>
                <Text style={{ fontFamily: SANS.medium, fontSize: 9.5 * s, color: spec.muted }}>
                  {verseRef}
                </Text>
              </View>

              {/* Row 5: Centered colophon URL */}
              <View
                style={{
                  minHeight: (story ? 30 : 25) * s,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text style={{ fontFamily: SANS.semibold, fontSize: 9.5 * s, color: spec.footerHost }}>
                  {SITE_HOST}
                </Text>
              </View>
            </View>
          </View>
        );
      }

      default: {
        const _exhaustive: never = template;
        return _exhaustive;
      }
    }
  };

  return (
    <View style={{ width, height, overflow: "hidden" }} collapsable={false}>
      {renderTemplateBody()}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  identityRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  identityPill: {
    borderWidth: 1,
    alignSelf: "center",
  },
  footerRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  splitRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  splitHeroRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
