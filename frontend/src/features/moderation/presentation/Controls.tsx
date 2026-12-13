import { useState, type ReactNode } from "react";
import { Text, View, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { usePalette } from "../../../shared/theme/usePalette";
import { Action, Field } from "../../../shared/ui/Controls";
import type { Filters } from "../domain/useCases";
export function Line({
  children,
  title = false,
}: {
  children: ReactNode;
  title?: boolean;
}) {
  const p = usePalette();
  return (
    <Text
      selectable
      style={{
        fontSize: title ? 21 : 15,
        lineHeight: title ? 28 : 22,
        fontWeight: title ? "700" : "400",
        color: title ? p.ink : p.muted,
      }}
    >
      {children}
    </Text>
  );
}
export function Box({ children }: { children: ReactNode }) {
  const p = usePalette();
  return (
    <View
      style={{
        padding: 16,
        borderRadius: 16,
        gap: 10,
        backgroundColor: p.card,
      }}
    >
      {children}
    </View>
  );
}
export function Choices({
  options,
  value,
  select,
}: {
  options: Record<string, string>;
  value?: string;
  select: (value: string) => void;
}) {
  const p = usePalette();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
      {Object.entries(options).map(([key, label]) => (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: key === value }}
          key={key}
          onPress={() => select(key)}
          style={{
            paddingHorizontal: 14,
            paddingVertical: 12,
            borderRadius: 22,
            backgroundColor: key === value ? p.primary : p.tint,
          }}
        >
          <Text
            style={{
              color: key === value ? p.onPrimary : p.ink,
              fontWeight: "600",
            }}
          >
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}
export const labels: Record<string, string> = {
  ACTIVE: "Đang hoạt động",
  INACTIVE: "Đã tắt",
  DISABLED: "Vô hiệu hóa",
  PENDING_DELETE: "Chờ xóa",
  DELETED: "Đã xóa",
  SOLD: "Đã bán",
  HIDDEN: "Đã ẩn",
  REMOVED: "Đã gỡ",
  PENDING: "Chờ xử lý",
  IN_REVIEW: "Đang xem xét",
  RESOLVED: "Đã xử lý",
  REJECTED: "Bác bỏ",
};
export const date = (s: string) => new Date(s).toLocaleString("vi-VN");
