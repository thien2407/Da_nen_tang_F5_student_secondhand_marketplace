import { campusOptions } from "../../../shared/campus";
import { FocusInput } from "../../../shared/ui/FocusScroll";
import { useState } from "react";
import { Text, View } from "react-native";
import { Button, Sheet } from "./Parts";
import { usePalette } from "../../../shared/theme/usePalette";
export type Choice = { id: string; name: string; detail?: string };
export function Selector({
  title,
  value,
  items,
  apply,
  error,
  loading,
  searchable = true,
  campus = false,
}: {
  title: string;
  value: string;
  items: readonly Choice[];
  apply: (id: string) => void;
  error?: string;
  loading?: boolean;
  searchable?: boolean;
  campus?: boolean;
}) {
  const c = usePalette(),
    [open, set] = useState(false),
    [q, search] = useState(""),
    [selected, pick] = useState(value);
  const rows = campus
    ? campusOptions(items, q)
    : items.filter((x) =>
        x.name.toLowerCase().includes(q.trim().toLowerCase()),
      );
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.ink, fontWeight: "600" }}>{title} *</Text>
      <Button
        kind="light"
        label={
          (items.find((x) => x.id === value)?.name ??
            "Chọn " + title.toLowerCase()) + "    ›"
        }
        onPress={() => {
          search("");
          pick(value);
          set(true);
        }}
      />
      {!!error && <Text style={{ color: c.alert }}>{error}</Text>}
      {open && (
        <Sheet title={"Chọn " + title.toLowerCase()} close={() => set(false)}>
          {searchable && (
            <FocusInput
              accessibilityLabel={"Tìm " + title}
              placeholder="Tìm kiếm…"
              placeholderTextColor={c.muted}
              style={{
                color: c.ink,
                padding: 13,
                backgroundColor: c.paper,
                borderRadius: 12,
              }}
              value={q}
              onChangeText={search}
            />
          )}
          {!rows.length && (
            <Text style={{ color: c.muted }}>
              {loading ? "Đang tải…" : "Không có lựa chọn phù hợp"}
            </Text>
          )}
          {rows.map((x) => (
            <Button
              key={x.id}
              alignStart
              kind={x.id === selected ? "light" : "plain"}
              label={
                (x.id === selected ? "✓  " : "") +
                x.name +
                (x.detail ? "\n" + x.detail : "")
              }
              onPress={() => pick(x.id)}
            />
          ))}
          <Button
            label="Xác nhận"
            disabled={!rows.some((x) => x.id === selected)}
            onPress={() => {
              apply(selected);
              set(false);
            }}
          />
        </Sheet>
      )}
    </View>
  );
}
