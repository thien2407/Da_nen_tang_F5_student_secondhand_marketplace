import { FocusInput } from "../../../shared/ui/FocusScroll";
import { Platform, Text, View } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
export function Entry({
  label,
  value,
  onChange,
  editable,
  error,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  editable: boolean;
  error?: string;
}) {
  const c = usePalette(),
    long = label === "Mô tả",
    price = label.startsWith("Giá");
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontWeight: "600", color: c.ink }}>{label} *</Text>
      <FocusInput
        accessibilityLabel={label}
        editable={editable}
        value={value}
        onChangeText={onChange}
        keyboardType={price ? "number-pad" : "default"}
        multiline={long}
        placeholderTextColor={c.muted}
        placeholder={
          price
            ? "Ví dụ 250000"
            : long
              ? "Mô tả chi tiết sản phẩm, thời gian sử dụng…"
              : "Ví dụ Máy tính Casio FX-570VN Plus"
        }
        style={{
          padding: 13,
          color: c.ink,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: error ? c.alert : c.line,
          minHeight: long ? 116 : 48,
          maxHeight: long && Platform.OS === "android" ? 160 : undefined,
          textAlignVertical: long ? "top" : "center",
        }}
      />
      {!!error && (
        <Text accessibilityRole="alert" style={{ color: c.alert }}>
          {error}
        </Text>
      )}
    </View>
  );
}
