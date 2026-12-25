import { StyleSheet, View } from "react-native";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { Card, Skeleton } from "../ui";

/** Quiet loading skeleton for Reading History while local storage hydrates. */
export function HistorySkeleton() {
  return (
    <View style={styles.root}>
      <Card padding="lg" style={styles.mtMd}>
        <View style={styles.continueTop}>
          <Skeleton width={70} height={70} radius={RADII.pill} />
          <View style={styles.flexCol}>
            <Skeleton width={130} height={12} />
            <Skeleton width="76%" height={20} style={styles.mtXs} />
            <Skeleton width="55%" height={14} style={styles.mtXs} />
          </View>
        </View>
        <View style={styles.btnRow}>
          <Skeleton width={132} height={44} radius={RADII.pill} />
          <Skeleton width={144} height={44} radius={RADII.pill} />
        </View>
      </Card>

      <View style={styles.statsGrid}>
        {[0, 1, 2].map((i) => (
          <Card key={i} padding="sm" style={styles.statCell}>
            <Skeleton width={38} height={24} />
            <Skeleton width="75%" height={12} style={styles.mtXs} />
          </Card>
        ))}
      </View>

      <View style={styles.tabsRow}>
        <Skeleton width={78} height={38} radius={RADII.pill} />
        <Skeleton width={98} height={38} radius={RADII.pill} />
        <Skeleton width={88} height={38} radius={RADII.pill} />
        <Skeleton width={84} height={38} radius={RADII.pill} />
      </View>

      <View style={styles.rows}>
        {[0, 1, 2, 3].map((i) => (
          <Card key={i} padding="md">
            <Skeleton width={150} height={12} />
            <Skeleton width="72%" height={18} style={styles.mtXs} />
          </Card>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingBottom: SPACING.xl,
  },
  mtXs: {
    marginTop: SPACING.xs,
  },
  mtMd: {
    marginTop: SPACING.md,
  },
  continueTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  flexCol: {
    flex: 1,
  },
  btnRow: {
    marginTop: SPACING.md,
    flexDirection: "row",
    gap: SPACING.xs,
  },
  statsGrid: {
    marginTop: SPACING.sm,
    flexDirection: "row",
    gap: SPACING.xs,
  },
  statCell: {
    flex: 1,
  },
  tabsRow: {
    marginTop: SPACING.lg,
    flexDirection: "row",
    gap: SPACING.xs,
  },
  rows: {
    marginTop: SPACING.lg,
    gap: SPACING.xs,
  },
});
