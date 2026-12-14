import { FocusScroll } from "../../../shared/ui/FocusScroll";
import { ModalFrame } from "../../../shared/ui/ModalFrame";
import { View, Text, Pressable, Modal } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
export function Button({
  label,
  onPress,
  disabled,
  kind = "primary",
  alignStart = false,
  compact = false,
  hint,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  kind?: "primary" | "light" | "plain" | "danger";
  alignStart?: boolean;
  compact?: boolean;
  hint?: string;
}) {
  const c = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint ?? label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: 44,
        justifyContent: "center",
        flexGrow: compact ? 1 : 0,
        paddingHorizontal: compact ? 5 : 13,
        paddingVertical: 9,
        borderRadius: 13,
        opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        backgroundColor: {
          primary: c.primary,
          light: c.tint,
          plain: "transparent",
          danger: c.alert,
        }[kind],
      })}
    >
      <Text
        style={{
          fontSize: compact ? 12 : 14,
          fontWeight: "700",
          textAlign: alignStart ? "left" : "center",
          color:
            kind === "primary"
              ? c.onPrimary
              : kind === "danger"
                ? "white"
                : c.primary,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Box({
  children,
  tint = false,
}: {
  children: React.ReactNode;
  tint?: boolean;
}) {
  const c = usePalette();
  return (
    <View
      style={{
        backgroundColor: tint ? c.tint : c.card,
        padding: 16,
        gap: 10,
        borderRadius: 18,
      }}
    >
      {children}
    </View>
  );
}
export function Line({ children }: { children: React.ReactNode }) {
  return (
    <View
      style={{
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 7,
      }}
    >
      {children}
    </View>
  );
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const c = usePalette();
  return (
    <Modal transparent visible animationType="fade" onRequestClose={close}>
      <ModalFrame>
        <View
          style={{
            flex: 1,
            justifyContent: "flex-end",
            alignItems: "center",
            backgroundColor: "#001a2280",
          }}
        >
          <Pressable
            accessibilityLabel="Đóng"
            style={{ flex: 1, width: "100%" }}
            onPress={close}
          />
          <View
            style={{
              maxHeight: "90%",
              maxWidth: 540,
              width: "100%",
              padding: 18,
              paddingBottom: 18,
              backgroundColor: c.card,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
            }}
          >
            <Line>
              <Text
                style={{
                  flex: 1,
                  fontWeight: "700",
                  fontSize: 18,
                  color: c.ink,
                }}
              >
                {title}
              </Text>
              <Button
                kind="plain"
                label="×"
                hint="Đóng cửa sổ"
                onPress={close}
              />
            </Line>
            <FocusScroll
              keyboardShouldPersistTaps="handled"

              contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
            >
              {children}
            </FocusScroll>
          </View>
        </View>
      </ModalFrame>
    </Modal>
  );
}
