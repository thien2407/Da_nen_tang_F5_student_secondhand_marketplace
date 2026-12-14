import { useState } from "react";
import { conditions } from "../../listings/presentation/conditions";
import { money } from "../../../shared/marketFormat";
import { Image } from "expo-image";
import { appConfig } from "../../../core/config/environment";
import { View, Text } from "react-native";
import type { Item, Result } from "../data/api";
import { Button } from "./AiState";
import { usePalette } from "../../../shared/theme/usePalette";
export function RecommendationCard({
  item,
  reason,
  open,
  children,
  selected,
}: {
  item: Item;
  reason?: Result["advice"]["recommendations"][number];
  open: () => void;
  children?: React.ReactNode;
  selected?: boolean;
}) {
  const c = usePalette();
  const [failed, fail] = useState<string>();
  return (
    <View
      style={{
        flexGrow: 1,
        borderColor: selected ? c.primary : c.line,
        borderWidth: 2,
        padding: 14,
        gap: 8,
        borderRadius: 16,
      }}
    >
      {item.coverId && failed !== item.coverId ? (
        <Image
          accessibilityLabel={"Ảnh bìa " + item.title}
          source={appConfig.apiOrigin + "/api/v1/media/images/" + item.coverId}
          recyclingKey={item.coverId}
          contentFit="cover"
          style={{ height: 140, borderRadius: 10 }}
          onError={() => fail(item.coverId)}
        />
      ) : (
        <Text style={{ color: c.muted }}>Chưa có ảnh hiển thị</Text>
      )}
      <Text style={{ fontWeight: "700", color: c.ink }}>{item.title}</Text>
      <Text style={{ color: c.primary }}>{money(item.priceVnd)}</Text>
      <Text style={{ color: c.muted }}>
        {reason
          ? [...reason.reasons, ...reason.limitations].join("\n")
          : (conditions.find((c) => c.id === item.condition)?.name ??
            item.condition)}
      </Text>
      <Button label="Xem tin và liên hệ" onPress={open} />
      {children}
    </View>
  );
}
