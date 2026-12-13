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
export function Search({
  label,
  current,
  apply,
}: {
  label: string;
  current?: string;
  apply: (text: string) => void;
}) {
  const [value, set] = useState(current ?? "");
  return (
    <>
      <Field label={label} value={value} onChange={set} />
      <Action label="Áp dụng" onPress={() => apply(value.trim())} />
    </>
  );
}
export function List<T extends { id: string }>({
  name,
  filters,
  load,
  render,
}: {
  name: string;
  filters: Filters;
  load: (q: Filters) => Promise<{ items: T[]; next: string | null }>;
  render: (row: T) => ReactNode;
}) {
  const [path, setPath] = useState<string[]>([]);
  const params = { ...filters, cursor: path.at(-1) };
  const result = useQuery({
    queryKey: ["moderation", name, params],
    queryFn: () => load(params),
    gcTime: 0,
  });
  if (result.error)
    return <Failure error={result.error} retry={result.refetch} />;
  if (!result.data) return <Line>Đang tải…</Line>;
  const { items, next } = result.data;
  return (
    <>
      {!items.length && <Line>Không có kết quả phù hợp.</Line>}
      {items.map((row) => (
        <Box key={row.id}>{render(row)}</Box>
      ))}
      {path.length > 0 && (
        <Action
          label="Trang trước"
          onPress={() => setPath(path.slice(0, -1))}
        />
      )}
      {next && (
        <Action label="Trang tiếp" onPress={() => setPath([...path, next])} />
      )}
      <Action label="Tải lại" onPress={() => void result.refetch()} />
    </>
  );
}
export function friendly(error: unknown) {
  const e = error as { status?: number; message?: string };
  if (e?.status === 401) return "Phiên đã hết hạn. Vui lòng đăng nhập lại.";
  if (e?.status === 403)
    return e.message || "Bạn không có quyền thực hiện thao tác này.";
  if (e?.status === 404) return "Nội dung không còn khả dụng.";
  return !e?.message || e.message === "NETWORK"
    ? "Mất kết nối. Hãy thử lại."
    : e.message;
}
export function Failure({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <Box>
      <Line>{friendly(error)}</Line>
      <Action label="Thử lại" onPress={retry} />
    </Box>
  );
}
