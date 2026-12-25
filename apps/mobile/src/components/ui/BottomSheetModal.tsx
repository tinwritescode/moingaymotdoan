import { X } from "lucide-react-native";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RADII, SPACING } from "@moingaymotdoan/tokens/motion";
import { UI_FONT_FAMILIES } from "@moingaymotdoan/tokens/typography";
import { useTheme } from "../../providers/ThemeProvider";

export type BottomSheetModalProps = {
  visible: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  scroll?: boolean;
  maxHeightPercent?: `${number}%`;
};

export function BottomSheetModal({
  visible,
  onClose,
  title,
  subtitle,
  children,
  scroll = true,
  maxHeightPercent = "86%",
}: BottomSheetModalProps) {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const parsedPercent = Number.parseFloat(maxHeightPercent);
  const ratio =
    Number.isFinite(parsedPercent) && parsedPercent > 0 && parsedPercent <= 100
      ? parsedPercent / 100
      : 0.86;
  const maxSheetHeight = Math.round(windowHeight * ratio);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={styles.backdrop}
          onPress={onClose}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.sheetAnchor}
          pointerEvents="box-none"
        >
          <View
            style={[
              styles.sheet,
              {
                backgroundColor: palette.paper,
                borderColor: palette.rule,
                maxHeight: maxSheetHeight,
                paddingBottom: Math.max(insets.bottom, SPACING.lg),
              },
            ]}
          >
            <View style={styles.handleRow}>
              <View style={[styles.handle, { backgroundColor: palette.rule }]} />
            </View>
            {title ? (
              <View style={[styles.header, { borderBottomColor: palette.rule }]}>
                <View style={styles.headerText}>
                  <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
                  {subtitle ? (
                    <Text style={[styles.subtitle, { color: palette.muted }]}>{subtitle}</Text>
                  ) : null}
                </View>
                <Pressable
                  onPress={onClose}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  style={({ pressed }) => [
                    styles.closeBtn,
                    { backgroundColor: palette.card, borderColor: palette.rule },
                    pressed && styles.pressed,
                  ]}
                >
                  <X size={18} color={palette.muted} />
                </Pressable>
              </View>
            ) : null}
            {scroll ? (
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.body}
              >
                {children}
              </ScrollView>
            ) : (
              <View style={styles.body}>{children}</View>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(0, 0, 0, 0.42)",
  },
  sheetAnchor: {
    width: "100%",
    maxWidth: SPACING.readerMaxWidth + SPACING.pageGutter * 2,
    alignSelf: "center",
  },
  sheet: {
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: "hidden",
  },
  handleRow: {
    alignItems: "center",
    paddingTop: SPACING.xs,
    paddingBottom: SPACING.xxs,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: RADII.pill,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.pageGutter,
    paddingVertical: SPACING.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: SPACING.sm,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontFamily: UI_FONT_FAMILIES.native.semibold,
    fontSize: 17,
  },
  subtitle: {
    fontFamily: UI_FONT_FAMILIES.native.regular,
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.75,
  },
  body: {
    paddingHorizontal: SPACING.pageGutter,
    paddingTop: SPACING.md,
  },
});
