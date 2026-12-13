import { View } from "react-native";
import type { Item } from "../data/api";
import { Button } from "./AiState";
export function SelectProducts({
  items,
  selected,
  select,
  compare,
}: {
  items: Item[];
  selected: string[];
  select: (ids: string[]) => void;
  compare: () => void;
}) {
  if (items.length < 2) return null;
  return (
    <View>
      {items.map((i) => {
        const on = selected.includes(i.id);
        return (
          <Button
            key={i.id}
            label={(on ? "✓ " : "+ ") + i.title}
            disabled={!on && selected.length >= 3}
            onPress={() =>
              select(
                on ? selected.filter((id) => id !== i.id) : [...selected, i.id],
              )
            }
          />
        );
      })}
      <Button
        label="So sánh 2–3 món"
        disabled={selected.length < 2 || selected.length > 3}
        onPress={compare}
      />
    </View>
  );
}
