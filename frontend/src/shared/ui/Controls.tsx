import { FocusInput, FocusScroll } from "./FocusScroll";
import { ModalFrame } from "./ModalFrame";
import { useRef, useState } from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { usePalette } from "../theme/usePalette";

export function Panel({ children }: { children: React.ReactNode }) {
  const c = usePalette();
  return (
    <FocusScroll
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: c.paper }}
      contentContainerStyle={{
        padding: 20,
        gap: 14,
        maxWidth: 600,
        width: "100%",
        alignSelf: "center",
      }}
    >
      {children}
    </FocusScroll>
  );
}
export function Action({
  label,
  onPress,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const c = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: c.primary,
        minHeight: 48,
        justifyContent: "center",
        padding: 14,
        borderRadius: 14,
        opacity: disabled || pressed ? 0.55 : 1,
      })}
    >
      <Text
        style={{ color: c.onPrimary, fontWeight: "700", textAlign: "center" }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
export function Field({
  label,
  value,
  onChange,
  secure = false,
  editable = true,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  secure?: boolean;
  editable?: boolean;
}) {
  const c = usePalette();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.muted }}>{label}</Text>
      <FocusInput
        editable={editable}
        accessibilityLabel={label}
        autoCapitalize="none"
        secureTextEntry={secure}
        value={value}
        onChangeText={onChange}
        style={{
          backgroundColor: c.card,
          color: c.ink,
          minHeight: 48,
          padding: 14,
          borderRadius: 12,
        }}
      />
    </View>
  );
}
export function useAction() {
  const running = useRef(false);
  const [busy, set] = useState(false),
    [notice, say] = useState("");
  async function run(fn: () => Promise<string | void>) {
    if (running.current) return;
    running.current = true;
    set(true);
    say("");
    try {
      say((await fn()) || "");
    } catch (e) {
      say(
        e instanceof Error && e.message !== "NETWORK"
          ? e.message
          : "Mất kết nối. Hãy thử lại.",
      );
    } finally {
      running.current = false;
      set(false);
    }
  }
  return { busy, notice, run };
}

export function Confirm({
  message,
  cancel,
  confirm,
}: {
  message: string;
  cancel: () => void;
  confirm: () => void;
}) {
  const c = usePalette();
  return (
    <Modal visible transparent onRequestClose={cancel}>
      <ModalFrame>
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            padding: 24,
            backgroundColor: "#0008",
          }}
        >
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{ flexGrow: 0 }}
            contentContainerStyle={{
              padding: 20,
              gap: 16,
              borderRadius: 16,
              backgroundColor: c.card,
            }}
          >
            <Text
              accessibilityRole="alert"
              style={{ color: c.ink, fontSize: 18 }}
            >
              {message}
            </Text>
            <Action label="Hủy" onPress={cancel} />
            <Action label="Xác nhận" onPress={confirm} />
          </ScrollView>
        </View>
      </ModalFrame>
    </Modal>
  );
}
