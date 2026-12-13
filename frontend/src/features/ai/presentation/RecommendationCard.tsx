import { View, Text } from "react-native";
import type { Item, Result } from "../data/api";
import { Button } from "./AiState";
import { usePalette } from "../../../shared/theme/usePalette";
export function RecommendationCard({
  item,
  reason,
  open,
}: {
  item: Item;
  reason?: Result["advice"]["recommendations"][number];
  open: () => void;
}) {
  const c = usePalette();
  return (
    <View
      style={{
        borderColor: c.tint,
        borderWidth: 2,
        padding: 14,
        gap: 8,
        borderRadius: 16,
      }}
    >
      <Text style={{ fontWeight: "700", color: c.ink }}>{item.title}</Text>
      <Text style={{ color: c.primary }}>
        {item.priceVnd.toLocaleString("vi-VN")} đ
      </Text>
      <Text style={{ color: c.muted }}>
        {[...(reason?.reasons ?? []), ...(reason?.limitations ?? [])].join(
          "\n",
        )}
      </Text>
      <Button label="Xem tin và liên hệ" onPress={open} />
    </View>
  );
}
