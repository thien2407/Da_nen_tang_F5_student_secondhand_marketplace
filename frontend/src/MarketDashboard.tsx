import React, { useState } from "react";
import { Text, View, Pressable, StyleSheet } from "react-native";
import { useMarket, type State } from "./MarketStore";
import { adminIcons, Glyph, MenuRow } from "./MarketVisuals";

export function listingStats(s: State) {
  const listed = s.items.filter((i) => i.status !== "DELETED");
  const groups = ["ACTIVE", "SOLD", "HIDDEN", "REMOVED"].map((status, i) => ({
    label: ["Đang bán", "Đã bán", "Bị ẩn", "Bị gỡ"][i],
    count: listed.filter((x) => x.status === status).length,
    color: ["#007560", "#397ce1", "#e89835", "#c74a4a"][i],
  }));
  return {
    total: listed.length,
    groups,
    summary: groups
      .filter((g) => g.count)
      .map((g) => g.label + " " + g.count)
      .join("  ·  "),
  };
}
export function MarketDashboard({ go }: { go: (id: number) => void }) {
  const { s, set } = useMarket();
  const [now] = useState(Date.now);
  const [monthly, toggle] = useState(false);
  const ink = s.dark ? "#f1faf8" : "#142e35",
    muted = s.dark ? "#c3d7d3" : "#48616a",
    accent = s.dark ? "#80ebd1" : "#007560";
  const panel = [
    styles.panel,
    {
      backgroundColor: s.dark ? "#19373b" : "white",
      borderColor: s.dark ? "#25484a" : "#d7e6e2",
    },
  ];
  const stats = listingStats(s);
  const pending = s.tickets.filter((t) => t.status === "PENDING");
  const cards: [string, number, number][] = [
    [
      "Tổng người dùng",
      new Set(s.items.filter((i) => !i.mine).map((i) => i.seller)).size,
      31008,
    ],
    ["Tổng tin đăng", stats.total, 31878],
    ["Báo cáo chờ xử lý", pending.length, 32807],
    [
      "Tài khoản bị hạn chế",
      Object.values(s.restrictions).filter((v) => v > now).length,
      31008,
    ],
  ];
  const values = monthly ? [12, 18, 24, 42] : [4, 6, 3, 8, 5, 9, 7];
  return (
    <>
      <View
        style={{
          borderRadius: 20,
          padding: 16,
          gap: 5,
          backgroundColor: s.dark ? "#25484a" : "#a9e9d9",
        }}
      >
        <Text style={[styles.big, { color: ink }]}>Tổng quan hệ thống</Text>
        <Text
          style={{
            fontSize: 14,
            lineHeight: 20,
            fontFamily: "Regular",
            color: ink,
          }}
        >
          Theo dõi hoạt động và quản lý Chợ Sinh Viên.
        </Text>
        <Text style={[styles.small, { color: muted }]}>
          Cập nhật 11/12/2026 · Dữ liệu mẫu
        </Text>
      </View>
      {[0, 2].map((start) => (
        <View key={start} style={styles.row}>
          {cards.slice(start, start + 2).map(([label, value, target]) => (
            <Pressable
              key={label}
              accessibilityRole="button"
              accessibilityLabel={label + " " + value}
              onPress={() => {
                if (label === "Tài khoản bị hạn chế")
                  set({ restrictedOnly: true });
                go(target);
              }}
              style={[panel, { flex: 1, gap: 6 }]}
            >
              <View style={styles.row}>
                <Glyph name={adminIcons[target]} color={accent} />
                <Text style={[styles.big, { color: ink }]}>{value}</Text>
              </View>
              <Text style={[styles.small, { color: muted }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      ))}
      <View style={panel}>
        <Text style={[styles.title, { color: ink }]}>
          Người dùng đăng ký mới
        </Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={5}
          onPress={() => toggle(!monthly)}
          style={[styles.row, { alignSelf: "flex-start", minHeight: 40 }]}
        >
          <Glyph name="d9b272801ca48ec5" color={accent} size={18} />
          <Text style={[styles.small, { color: accent }]}>
            {monthly ? "4 tuần qua" : "7 ngày qua"} ▾
          </Text>
        </Pressable>
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          {values.map((v, i) => (
            <View key={i} style={{ flex: 1, alignItems: "center", gap: 4 }}>
              <Text style={[styles.small, { color: ink }]}>{v}</Text>
              <View
                style={{
                  width: 24,
                  height: v * (monthly ? 1.7 : 8),
                  borderRadius: 4,
                  backgroundColor: accent,
                }}
              />
              <Text style={[styles.small, { color: muted }]}>
                {monthly
                  ? "Tuần " + (i + 1)
                  : ["T2", "T3", "T4", "T5", "T6", "T7", "CN"][i]}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View style={panel}>
        <Text style={[styles.title, { color: ink }]}>Trạng thái tin đăng</Text>
        <View
          style={{
            height: 10,
            flexDirection: "row",
            borderRadius: 5,
            overflow: "hidden",
          }}
        >
          {stats.groups.map((g) =>
            g.count ? (
              <View
                key={g.label}
                style={{ flex: g.count, backgroundColor: g.color }}
              />
            ) : null,
          )}
        </View>
        <Text style={[styles.small, { color: muted }]}>{stats.summary}</Text>
      </View>
      <Text style={[styles.title, { color: ink }]}>Thao tác nhanh</Text>
      <View style={styles.row}>
        {["Người dùng", "Tin đăng", "Báo cáo", "Danh mục"].map((label, i) => {
          const target = [31008, 31878, 32807, 33641][i];
          return (
            <Pressable
              key={label}
              accessibilityRole="button"
              style={{
                flex: 1,
                alignItems: "center",
                gap: 6,
                paddingVertical: 8,
              }}
              onPress={() => go(target)}
            >
              <Glyph name={adminIcons[target]} color={accent} />
              <Text style={[styles.small, { color: ink }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[styles.title, { color: ink }]}>Báo cáo cần xử lý</Text>
      {s.tickets
        .filter((t) => ["PENDING", "IN_REVIEW"].includes(t.status))
        .slice(0, 3)
        .map((t) => (
          <MenuRow
            key={t.id}
            label={t.id + " · " + s.items.find((i) => i.id === t.item)?.title}
            detail={
              t.reason +
              " · " +
              (t.status === "PENDING" ? "Chờ xử lý" : "Đang xem xét")
            }
            press={() => {
              set({ ticket: t.id, selected: t.item });
              go(33229);
            }}
          />
        ))}
    </>
  );
}
const styles = StyleSheet.create({
  panel: { padding: 14, gap: 9, borderWidth: 1, borderRadius: 18 },
  row: { flexDirection: "row", gap: 10, alignItems: "center" },
  big: { fontFamily: "Bold", fontSize: 24, lineHeight: 34 },
  title: { fontFamily: "SemiBold", fontSize: 16, lineHeight: 23 },
  small: { fontFamily: "Medium", fontSize: 12, lineHeight: 17 },
});
