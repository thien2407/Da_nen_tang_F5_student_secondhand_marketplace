import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { assets } from "./layouts";
import type { Item } from "./market";
import { useMarket } from "./MarketStore";

// The catalogue photo is a 4 × 3 sprite sheet. Decode the cell, not the entire sheet.
export function ProductPhoto({
  item,
  index = 0,
  height = 156,
  width,
}: {
  item: Item;
  index?: number;
  height?: number;
  width?: number;
}) {
  const file = item.photos[index] ?? item.photos[0];
  const sheet = file === "20e5639ece4cc98f.png";
  const cell =
    item.id === "P14"
      ? 3
      : Math.min(
          11,
          Math.max(0, Number(item.id.replace(/^[PS]/, "")) - 1 || 1),
        );
  return (
    <View
      style={{
        width: width ?? "100%",
        height,
        borderRadius: 12,
        overflow: "hidden",
        backgroundColor: "#f4f8f7",
      }}
    >
      <Image
        source={assets[file]}
        contentFit={sheet ? "fill" : "contain"}
        style={
          sheet
            ? {
                position: "absolute",
                width: "400%",
                height: "300%",
                left: `-${(cell % 4) * 100}%`,
                top: `-${Math.floor(cell / 4) * 100}%`,
              }
            : StyleSheet.absoluteFill
        }
      />
    </View>
  );
}
export function Summary({
  heading,
  detail,
  stats,
}: {
  heading: string;
  detail?: string;
  stats?: [string, number][];
}) {
  const { s } = useMarket();
  const color = s.dark ? "#c4fff1" : "#064f45";
  return (
    <View
      style={{
        padding: 16,
        gap: 8,
        borderRadius: 16,
        backgroundColor: s.dark ? "#25484a" : "#dff5ef",
      }}
    >
      <Text style={{ color, fontFamily: "SemiBold", fontSize: 18 }}>
        {heading}
      </Text>
      {detail && (
        <Text
          style={{ color, fontFamily: "Regular", lineHeight: 20, fontSize: 13 }}
        >
          {detail}
        </Text>
      )}
      {stats && (
        <View style={{ flexDirection: "row" }}>
          {stats.map(([label, value]) => (
            <View style={{ flex: 1, gap: 4 }} key={label}>
              <Text style={{ color, fontFamily: "Bold", fontSize: 19 }}>
                {value}
              </Text>
              <Text style={{ color, fontFamily: "Medium", fontSize: 12 }}>
                {label}
              </Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
export function MenuRow({
  label,
  detail,
  press,
}: {
  label: string;
  detail?: string;
  press: () => void;
}) {
  const { s } = useMarket();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={press}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        borderRadius: 14,
        backgroundColor: s.dark ? "#19373b" : "white",
        opacity: pressed ? 0.65 : 1,
        minHeight: 56,
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 12,
      })}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Text
          style={{
            fontSize: 15,
            fontFamily: "SemiBold",
            color: s.dark ? "white" : "#142e35",
          }}
        >
          {label}
        </Text>
        {detail && (
          <Text
            style={{
              fontSize: 13,
              fontFamily: "Regular",
              color: s.dark ? "#c3d7d3" : "#48616a",
            }}
          >
            {detail}
          </Text>
        )}
      </View>
      <Text style={{ fontSize: 22, color: s.dark ? "#80ebd1" : "#48616a" }}>
        ›
      </Text>
    </Pressable>
  );
}
export function AdminTabs({ id, go }: { id: number; go: (n: number) => void }) {
  const { s } = useMarket();
  const choices: [number, string][] = [
    [30596, "Tổng quan"],
    [31008, "Người dùng"],
    [31878, "Tin đăng"],
    [32807, "Báo cáo"],
    [33641, "Danh mục"],
  ];
  if (!choices.some(([n]) => id === n)) return null;
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: s.dark ? "#19373b" : "white",
        borderTopWidth: 1,
        borderColor: "#d7e6e2",
      }}
    >
      {choices.map(([n, label]) => (
        <Pressable
          key={n}
          accessibilityRole="tab"
          accessibilityState={{ selected: n === id }}
          onPress={() => {
            if (id !== n) go(n);
          }}
          style={{ flex: 1, alignItems: "center", paddingVertical: 12, gap: 6 }}
        >
          <Text
            style={{ color: n === id ? "#007560" : "#77918c", fontSize: 20 }}
          >
            {
              (
                {
                  30596: "▦",
                  31008: "♙",
                  31878: "▤",
                  32807: "⚑",
                  33641: "☷",
                } as Record<number, string>
              )[n]
            }
          </Text>
          <Text
            style={{
              fontFamily: "Medium",
              fontSize: 11,
              color: s.dark ? "white" : n === id ? "#007560" : "#48616a",
            }}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
