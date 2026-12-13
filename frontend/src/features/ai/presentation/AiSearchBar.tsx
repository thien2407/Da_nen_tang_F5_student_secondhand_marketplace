import { View, Text } from "react-native";
import { useState } from "react";
import { useAppState } from "../../../app/providers/AppProviders";
import { useAi, Button } from "./AiState";
import type { Result } from "../data/api";
import { conditions } from "../../listings/presentation/conditions";
import { money } from "../../../shared/marketFormat";
export function AiSearchBar({
  question,
  edit,
}: {
  question: string;
  edit: (preferredAreaId?: string) => void;
}) {
  const { filters } = useAppState();
  const ai = useAi();
  const [preview, set] = useState<Result["search"]>();
  const f = preview?.filters;
  return (
    <View style={{ gap: 6 }}>
      <Button
        label="Hiểu câu tìm kiếm bằng AI"
        disabled={!question.trim() || ai.busy}
        onPress={() => {
          set(undefined);
          void ai.run("search", { question }, set);
        }}
      />
      {ai.state}
      {f && (
        <>
          <Text style={{ color: ai.c.ink }}>
            {preview.notice ??
              [
                f.keyword,
                f.minPrice != null ? "Từ " + money(f.minPrice) : "",
                f.maxPrice != null ? "Đến " + money(f.maxPrice) : "",
                conditions.find((item) => item.id === f.condition)?.name,
                f.schoolId ? "Theo trường" : "",
                f.areaId
                  ? "Theo khu vực"
                  : preview.preferredAreaId
                    ? "Ưu tiên khu vực"
                    : "",
                f.categoryId ? "Theo danh mục" : "",
              ]
                .filter(Boolean)
                .join(" · ")}
          </Text>
          {!preview.notice && (
            <Button
              label="Áp dụng và sửa bộ lọc"
              onPress={() => {
                filters.setState({
                  search: f.keyword ?? "",
                  minPrice: f.minPrice?.toString() ?? "",
                  maxPrice: f.maxPrice?.toString() ?? "",
                  area: f.areaId ?? "",
                  school: f.schoolId ?? "",
                  categoryId: f.categoryId ?? "",
                  condition: f.condition ?? "",
                  sort: f.sort ?? "newest",
                });
                edit(preview.preferredAreaId);
              }}
            />
          )}
        </>
      )}
    </View>
  );
}
