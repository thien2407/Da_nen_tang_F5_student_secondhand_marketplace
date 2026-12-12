import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { usePalette } from "../theme/usePalette";

export function Panel({ children }: { children: React.ReactNode }) {
  const c = usePalette();
  return (
    <ScrollView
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
    </ScrollView>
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
      <TextInput
        editable={editable}
        accessibilityLabel={label}
        autoCapitalize="none"
        secureTextEntry={secure}
        value={value}
        onChangeText={onChange}
        style={{
          backgroundColor: c.card,
          color: c.ink,
          padding: 14,
          borderRadius: 12,
        }}
      />
    </View>
  );
}
export function useAction() {
  const [busy, set] = useState(false),
    [notice, say] = useState("");
  async function run(fn: () => Promise<string | void>) {
    if (busy) return;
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
      set(false);
    }
  }
  return { busy, notice, run };
}
