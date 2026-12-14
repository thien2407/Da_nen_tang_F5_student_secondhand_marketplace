import { ModalFrame } from "./ModalFrame";
import { Modal, Pressable, Text, View, ScrollView } from "react-native";
import { usePalette } from "../theme/usePalette";
export function Banner({
  title,
  hint,
  warn = false,
}: {
  title: string;
  hint?: string;
  warn?: boolean;
}) {
  const c = usePalette();
  return (
    <View
      style={{
        padding: 16,
        gap: 5,
        borderRadius: 18,
        backgroundColor: warn ? (c.dark ? "#493819" : "#fff2ca") : c.tint,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{
          fontSize: 19,
          fontWeight: "700",
          color: warn ? c.ink : c.primary,
        }}
      >
        {title}
      </Text>
      {!!hint && <Text style={{ color: c.ink, lineHeight: 21 }}>{hint}</Text>}
    </View>
  );
}
export function Pill({
  label,
  active = false,
  disabled = false,
  run,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  run: () => void;
}) {
  const c = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      accessibilityState={{ disabled, selected: active }}
      onPress={run}
      style={{
        minHeight: 44,
        maxWidth: "100%",
        justifyContent: "center",
        paddingHorizontal: 15,
        borderRadius: 22,
        backgroundColor: active ? c.primary : c.card,
        borderWidth: 1,
        borderColor: active ? c.primary : c.line,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <Text
        style={{ color: active ? c.onPrimary : c.primary, fontWeight: "600" }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Ask({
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
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <ModalFrame>
        <View
          style={{
            flex: 1,
            backgroundColor: "#071e2780",
            justifyContent: "center",
            alignItems: "center",
            padding: 16,
          }}
        >
          <View
            accessibilityViewIsModal
            style={{
              width: "100%",
              maxWidth: 440,
              maxHeight: "92%",
              backgroundColor: c.paper,
              borderRadius: 22,
            }}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: 20, gap: 12 }}
            >
              <Text
                accessibilityRole="header"
                style={{ color: c.ink, fontWeight: "700", fontSize: 20 }}
              >
                {title}
              </Text>
              {children}
              <Pill label="Đóng" run={close} />
            </ScrollView>
          </View>
        </View>
      </ModalFrame>
    </Modal>
  );
}
