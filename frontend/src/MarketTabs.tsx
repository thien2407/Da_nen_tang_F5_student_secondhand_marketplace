import React from "react";
import { View, Pressable, Text, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { assets } from "./layouts";
import { useMarket } from "./MarketStore";
const tabs = [
  [1683, "Trang chủ", "a9e27573bca1761a.svg"],
  [9734, "Yêu thích", "135cbabf7b96c96a.svg"],
  [2927, "Đăng bán", "e129c1e3aa1e3b75.svg"],
  [11196, "Tin nhắn", "3db9c3bdbc5d0968.svg"],
  [26480, "Cá nhân", "9ed25a66d2bfb814.svg"],
] as const;
export function MarketTabs({
  id,
  go,
}: {
  id: number;
  go: (id: number) => void;
}) {
  const { s, set } = useMarket();
  if (!tabs.some((t) => t[0] === id) || id === 2927) return null;
  return (
    <View
      style={[styles.bar, { backgroundColor: s.dark ? "#19373b" : "white" }]}
    >
      {tabs.map(([dest, name, file]) => {
        const active = dest === id;
        const color = s.dark
          ? active
            ? "#80ebd1"
            : "#c3d7d3"
          : active
            ? "#007560"
            : "#48616a";
        return (
          <Pressable
            key={dest}
            accessibilityLabel={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={styles.tab}
            onPress={() => {
              if (dest === 2927) set({ editing: null });
              go(dest);
            }}
          >
            <Image
              source={assets[file]}
              tintColor={color}
              style={styles.icon}
            />
            <Text
              numberOfLines={1}
              style={{
                fontFamily: active ? "SemiBold" : "Regular",
                fontSize: 11,
                color,
              }}
            >
              {name}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
const styles = StyleSheet.create({
  bar: { flexDirection: "row", borderTopWidth: 1, borderTopColor: "#d7e6e2" },
  tab: { flex: 1, paddingVertical: 9, gap: 4, alignItems: "center" },
  icon: { height: 23, width: 23 },
});
