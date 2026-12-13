import { useState } from "react";
import { type } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
import { MarketIcon } from "../../../shared/components/MarketIcon";
import { Image } from "expo-image";
import { Text, View, Pressable } from "react-native";
import { radius, surface } from "../../../shared/theme/layout";
import type { ReactNode } from "react";
import type { Card } from "../domain/Browse";
export function ProductCard({
  item,
  photo,
  condition,
  area,
  open,
  children,
}: {
  item: Card;
  photo?: string;
  condition?: string;
  area?: string;
  open: (id: string) => void;
  children: ReactNode;
}) {
  const [failed, setFailed] = useState<string>();
  const c = usePalette();
  return (
    <View
      style={{
        ...surface(c.shadow),
        flex: 1,
        backgroundColor: c.card,
        borderRadius: radius.card,
        borderColor: c.line,
        borderWidth: 1,
      }}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => open(item.id)}
        style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.75 : 1 })}
      >
        <View
          style={{
            borderTopLeftRadius: radius.card,
            borderTopRightRadius: radius.card,
            overflow: "hidden",
            backgroundColor: c.tint,
            aspectRatio: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {photo && photo !== failed ? (
            <Image
              source={photo}
              onError={() => setFailed(photo)}
              cachePolicy="memory-disk"
              recyclingKey={item.coverId}
              style={{ width: "100%", height: "100%" }}
              contentFit="cover"
            />
          ) : (
            <MarketIcon name="Category" tint={c.muted} />
          )}
        </View>
        <View style={{ padding: 12, gap: 5 }}>
          <Text numberOfLines={2} style={[type.label, { color: c.ink }]}>
            {item.title}
          </Text>
          <Text style={[type.price, { color: c.primary }]}>
            {item.priceVnd.toLocaleString("vi-VN")} ₫
          </Text>
          {condition && (
            <Text style={[type.small, { color: c.muted }]}>{condition}</Text>
          )}
          {area && (
            <Text numberOfLines={1} style={[type.caption, { color: c.muted }]}>
              {area}
            </Text>
          )}
          {item.createdAt && Number.isFinite(Date.parse(item.createdAt)) && (
            <Text style={[type.caption, { color: c.muted }]}>
              {new Date(item.createdAt).toLocaleDateString("vi-VN")}
            </Text>
          )}
        </View>
      </Pressable>
      <View style={{ position: "absolute", right: 7, top: 7, maxWidth: "90%" }}>
        {children}
      </View>
    </View>
  );
}
