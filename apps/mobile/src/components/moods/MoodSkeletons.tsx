import { StyleSheet, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { Card, Skeleton } from "../ui";

/** Quiet loading skeleton for the Moods browser screen. */
export function MoodBrowserSkeleton() {
  return (
    <View style={styles.root}>
      <Skeleton width={160} height={14} />
      <Skeleton width="82%" height={30} style={styles.mtXs} />
      <Skeleton width="95%" height={18} style={styles.mtXs} />

      <Skeleton width="100%" height={48} radius={RADII.pill} style={styles.mtMd} />

      <View style={styles.chipsRow}>
        <Skeleton width={90} height={38} radius={RADII.pill} />
        <Skeleton width={96} height={38} radius={RADII.pill} />
        <Skeleton width={110} height={38} radius={RADII.pill} />
        <Skeleton width={88} height={38} radius={RADII.pill} />
      </View>

      <Skeleton width={180} height={20} style={styles.mtLg} />
      <Skeleton width="75%" height={14} style={styles.mtXs} />

      <View style={styles.cards}>
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} padding="md">
            <Skeleton width="55%" height={18} />
            <Skeleton width="92%" height={14} style={styles.mtXs} />
          </Card>
        ))}
      </View>
    </View>
  );
}

/** Quiet loading skeleton for the Mood detail screen. */
export function MoodDetailSkeleton() {
  return (
    <View style={styles.root}>
      <Skeleton width={120} height={28} radius={RADII.pill} />
      <Skeleton width="78%" height={32} style={styles.mtSm} />
      <Skeleton width="90%" height={16} style={styles.mtXs} />
      <Skeleton width="100%" height={68} radius={RADII.md} style={styles.mtMd} />

      <Skeleton width={180} height={14} style={styles.mtLg} />

      {[0, 1].map((i) => (
        <Card key={i} padding="lg" style={styles.mtSm}>
          <View style={styles.cardTop}>
            <Skeleton width={120} height={16} />
            <Skeleton width={82} height={32} radius={RADII.pill} />
          </View>
          <Skeleton width="100%" height={18} style={styles.mtSm} />
          <Skeleton width="94%" height={18} style={styles.mtXs} />
          <Skeleton width="80%" height={14} style={styles.mtSm} />
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingTop: SPACING.md,
  },
  mtXs: {
    marginTop: SPACING.xs,
  },
  mtSm: {
    marginTop: SPACING.sm,
  },
  mtMd: {
    marginTop: SPACING.md,
  },
  mtLg: {
    marginTop: SPACING.lg,
  },
  chipsRow: {
    marginTop: SPACING.lg,
    flexDirection: "row",
    gap: SPACING.xs,
  },
  cards: {
    marginTop: SPACING.sm,
    gap: SPACING.xs + 2,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
