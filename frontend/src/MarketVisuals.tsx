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
    item.photoCell ??
    (item.id === "P14"
      ? 3
      : Math.min(
          11,
          Math.max(0, Number(item.id.replace(/^[PS]/, "")) - 1 || 0),
        ));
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
        backgroundColor: s.dark ? "#25484a" : heading ? "#dff5ef" : "white",
      }}
    >
      {!!heading && (
        <Text style={{ color, fontFamily: "SemiBold", fontSize: 18 }}>
          {heading}
        </Text>
      )}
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

const menuIcons: Record<string, string> = {
  "Thông tin cá nhân": "fba03f36c938c31d",
  "Quản lý tin đăng": "ece3c0c1d1fdbfe2",
  "Sản phẩm yêu thích": "33272561e5ccc973",
  "Sản phẩm đã xem": "084a06a4d01bd9a2",
  "Cài đặt": "2d770aba1ecebdab",
  "Thông báo": "3a10ea241ab717a2",
  "Cài đặt thông báo": "3a10ea241ab717a2",
  "Bảo mật tài khoản": "799c82da9236ffd1",
  "Trợ giúp và hỗ trợ": "972dca3c6f59d0a8",
  "Đăng xuất": "25bcf8668b126eaa",
};
export const adminIcons: Record<number, string> = {
  30596: "63ed913640a40bcc",
  31008: "dbe07274acc42e9e",
  31878: "58c1a1cbaa1e9029",
  32807: "3317b17df44349ea",
  33641: "524f09dcf121f3f9",
};
export function Glyph({
  name,
  color,
  size = 24,
}: {
  name: string;
  color?: string;
  size?: number;
}) {
  return (
    <Image
      source={assets[name + ".svg"]}
      tintColor={color}
      style={{ width: size, height: size }}
    />
  );
}
export function CategoryIcon({ index }: { index: number }) {
  const names = [
    "d97c45e6b6f1ee30",
    "0e14afa371b361cd",
    "10c73db222ffaf9a",
    "c8ed44b81a98f784",
    "87c2644027fd2a92",
    "bfa94fd24603dc13",
    "4995501c9279a692",
    "8dad3532e4919c4b",
    "8fd0d5e817208aed",
  ];
  return (
    <View
      style={{
        backgroundColor:
          [
            "#dff5ef",
            "#e7efff",
            "#fff0d1",
            "#f3e6ff",
            "#ffe5e0",
            "#e2f6fc",
            "#edf1ff",
            "#ffe6f4",
            "#eef9da",
          ][index] ?? "#eef9da",
        width: 54,
        height: 54,
        borderRadius: 16,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Glyph
        name={names[index] ?? names[8]}
        color={
          [
            "#007560",
            "#3363b4",
            "#b46900",
            "#8a3db2",
            "#c15445",
            "#127ba1",
            "#4758af",
            "#bc4181",
            "#587928",
          ][index] ?? "#007560"
        }
      />
    </View>
  );
}
export function MenuRow({
  label,
  icon,
  detail,
  press,
}: {
  label: string;
  icon?: string;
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
      {(icon || menuIcons[label]) && (
        <Glyph
          name={icon || menuIcons[label]}
          color={s.dark ? "#80ebd1" : "#007560"}
        />
      )}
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
          style={{ flex: 1, alignItems: "center", paddingVertical: 9, gap: 4 }}
        >
          <Glyph
            name={adminIcons[n]}
            color={s.dark ? "#80ebd1" : n === id ? "#007560" : "#48616a"}
          />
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
