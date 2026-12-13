import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { usePalette } from "../theme/usePalette";

type Props = { status: "loading" | "empty" | "error"; retry?: () => void };
export function Feedback({ status, retry }: Props) {
  const colors = usePalette();
  return (
    <View
      accessibilityLiveRegion="polite"
      style={{
        flex: 1,
        padding: 24,
        gap: 12,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: colors.paper,
      }}
    >
      {status === "loading" && <ActivityIndicator color={colors.primary} />}
      <Text style={{ color: colors.ink, textAlign: "center" }}>
        {status === "error"
          ? "Không thể tải dữ liệu."
          : status === "empty"
            ? "Không tìm thấy sản phẩm."
            : "Đang tải…"}
      </Text>
      {status === "error" && retry && (
        <Pressable
          accessibilityRole="button"
          onPress={retry}
          style={{
            padding: 16,
            borderRadius: 12,
            backgroundColor: colors.primary,
          }}
        >
          <Text style={{ color: colors.onPrimary }}>Thử lại</Text>
        </Pressable>
      )}
    </View>
  );
}
