import { type } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
import { MarketIcon } from "../../../shared/components/MarketIcon";
import { Text, View, Pressable, useWindowDimensions } from "react-native";
import { Image } from "expo-image";
import { radius, space, surface } from "../../../shared/theme/layout";
export function HomeBanner({ explore }: { explore: () => void }) {
  const c = usePalette(),
    { fontScale, width } = useWindowDimensions();
  const compact = width < 370 || fontScale > 1.1;
  return (
    <View
      style={{
        borderRadius: radius.hero,
        backgroundColor: c.dark ? c.tint : "#c9f5e9",
        overflow: "hidden",
        gap: 6,
        padding: space.lg,
        minHeight: 192,
        justifyContent: "center",
      }}
    >
      <Image
        source={require("../../../../assets/home/MarketplaceIntroBanner.png")}
        accessible={false}
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          height: 192,
          width: 358,
          opacity: compact ? 0.18 : 1,
        }}
        contentFit="contain"
      />
      <Text
        style={[
          type.hero,
          { color: c.dark ? c.ink : "#005246", fontSize: compact ? 21 : 24 },
        ]}
      >
        {"Đồ cũ chất lượng,\ngiá sinh viên."}
      </Text>
      <Text style={[type.body, { color: c.ink }]}>Tiết kiệm mỗi ngày.</Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: width > 560 ? "flex-start" : "space-between",
          gap: 8,
        }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={explore}
          style={({ pressed }) => ({
            ...surface(c.shadow),
            opacity: pressed ? 0.8 : 1,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: c.primary,
            minHeight: 52,
            width: compact ? "65%" : 192,
            maxWidth: "67%",
            borderRadius: 16,
          })}
        >
          <Text style={[type.label, { color: c.onPrimary }]}>
            Khám phá ngay
          </Text>
        </Pressable>
        <View
          style={{
            flexDirection: "row",
            paddingHorizontal: 10,
            paddingVertical: 16,
            gap: 4,
            borderRadius: 12,
            backgroundColor: c.card,
          }}
        >
          <MarketIcon name="Book" tint={c.primary} />
          <MarketIcon name="Devices" tint={c.primary} />
        </View>
      </View>
    </View>
  );
}
