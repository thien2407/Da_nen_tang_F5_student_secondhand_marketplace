import { useState } from "react";
import { Text } from "react-native";
import { Action, Input } from "./AccountUI";
import { Sheet } from "../../catalog/presentation/Sheet";
import { usePalette } from "../../../shared/theme/usePalette";
export function School({
  options,
  value,
  select,
}: {
  options: { id: string; name: string }[];
  value: string;
  select: (id: string) => void;
}) {
  const c = usePalette(),
    [open, set] = useState(false),
    [term, search] = useState("");
  const rows = options.filter((o) =>
    o.name.toLowerCase().includes(term.trim().toLowerCase()),
  );
  return (
    <>
      <Action
        label={options.find((o) => o.id === value)?.name ?? "Chọn trường học"}
        onPress={() => {
          search("");
          set(true);
        }}
      />
      {open && (
        <Sheet title="Chọn trường học" close={() => set(false)}>
          <Input
            label="Tìm trường học"
            secure={false}
            value={term}
            onChange={search}
          />
          {!rows.length && (
            <Text style={{ color: c.muted }}>
              Không tìm thấy trường. Bạn có thể để trống và chọn lại sau.
            </Text>
          )}
          {rows.map((o) => (
            <Action
              key={o.id}
              label={(value === o.id ? "✓ " : "") + o.name}
              onPress={() => {
                select(o.id);
                set(false);
              }}
            />
          ))}
          <Action
            label="Để trống"
            onPress={() => {
              select("");
              set(false);
            }}
          />
        </Sheet>
      )}
    </>
  );
}
