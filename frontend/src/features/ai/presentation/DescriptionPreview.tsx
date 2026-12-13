import { View, Text } from "react-native";
import { Button } from "./AiState";
import { usePalette } from "../../../shared/theme/usePalette";
import type { Result } from "../data/api";
import { useDescription, type Fields } from "./useDescription";
export function DescriptionPreview({
  draft,
  categories,
  apply,
  cancel,
}: {
  draft: Result["describe"];
  categories: readonly { id: string; name: string }[];
  apply: (f: Fields) => void;
  cancel: () => void;
}) {
  const c = usePalette(),
    category = categories.find((i) => i.id === draft.categoryId);
  const { chosen, toggle, all } = useDescription(draft, !!category);
  return (
    <View style={{ gap: 8, padding: 12, backgroundColor: c.card }}>
      <Text style={{ color: c.ink }}>Xem trước · Chọn trường muốn thay</Text>
      {(["title", "description", "categoryId"] as const).map((k) =>
        k === "categoryId" && !category ? null : (
          <Button
            key={k}
            label={
              (chosen[k] ? "✓ " : "○ ") +
              (k === "categoryId" ? category?.name : draft[k])
            }
            onPress={() => toggle(k)}
          />
        ),
      )}
      <Text style={{ color: c.muted }}>{draft.warnings.join("\n")}</Text>
      <Button label="Chọn tất cả" onPress={all} />
      <Button
        label="Áp dụng vào bản nháp"
        disabled={!Object.keys(chosen).length}
        onPress={() => apply(chosen)}
      />
      <Button label="Giữ nguyên bản nháp" onPress={cancel} />
    </View>
  );
}
