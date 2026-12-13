import { View } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
export function HomeSkeleton({ count }: { count: number }) {
  const c = usePalette();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Đang tải sản phẩm"
      style={{ flexDirection: "row", padding: 8, gap: 16 }}
    >
      {Array.from({ length: count }, (_, i) => (
        <View
          key={i}
          style={{
            flex: 1,
            backgroundColor: c.card,
            borderRadius: 18,
            padding: 10,
            gap: 10,
          }}
        >
          <View
            style={{
              aspectRatio: 1,
              backgroundColor: c.search,
              borderRadius: 14,
            }}
          />
          <View
            style={{ height: 16, backgroundColor: c.search, borderRadius: 8 }}
          />
          <View
            style={{
              height: 16,
              width: "60%",
              backgroundColor: c.tint,
              borderRadius: 8,
            }}
          />
        </View>
      ))}
    </View>
  );
}
