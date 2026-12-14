import { useState } from "react";
import { Text, View, Pressable, useWindowDimensions } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
import type { Result } from "../data/api";
import { useCatalogResults } from "./useCatalogResults";
import { RecommendationCard } from "./RecommendationCard";
import { QuickFilters } from "./QuickFilters";
import { Button } from "./AiState";

export function columnsFor(width: number, scale: number) {
  return Math.max(
    1,
    Math.min(4, Math.floor((width + 12) / (210 * Math.max(1, scale) + 12))),
  );
}
export function SelectProducts({
  result,
  pages,
  showAll,
  selected,
  select,
  compare,
  open,
}: {
  showAll: (f: NonNullable<Result["advice"]["filters"]>) => void;
  pages: ReturnType<typeof useCatalogResults>;
  result: Result["advice"];
  selected: string[];
  select: (ids: string[]) => void;
  compare: () => void;
  open: (id: string) => void;
}) {
  const c = usePalette();
  const { recommendations } = result;

  const items = pages.visible;
  const count = selected.length;
  const [width, measure] = useState(0);
  const columns = Math.min(
    items.length,
    columnsFor(width, useWindowDimensions().fontScale),
  );
  if (!result.items.length) return null;
  return (
    <View style={{ gap: 10 }}>
      {result.filters && (
        <QuickFilters
          base={result.filters}
          current={pages.override}
          change={(next) => {
            select([]);
            pages.filter(next);
          }}
        />
      )}
      {!items.length && !pages.loading && !pages.error && (
        <Text style={{ color: c.ink }}>
          Không có món phù hợp. Hãy đổi bộ lọc.
        </Text>
      )}
      {items.length > 0 && (
        <Text style={{ color: c.ink, fontWeight: "700", fontSize: 17 }}>
          {items.length}
          {pages.total !== undefined && pages.total > items.length
            ? " / " + pages.total
            : ""}{" "}
          món phù hợp
        </Text>
      )}
      <View
        onLayout={(event) => measure(event.nativeEvent.layout.width)}
        style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}
      >
        {items.map((item) => {
          const checked = selected.includes(item.id);
          const disabled = !checked && count >= 3;
          return (
            <View
              key={item.id}
              style={{
                width: width
                  ? Math.floor((width - 12 * (columns - 1)) / columns)
                  : "100%",
                flexShrink: 1,
                minWidth: 0,
              }}
            >
              <RecommendationCard
                item={item}
                reason={
                  pages.override
                    ? undefined
                    : recommendations.find((r) => r.listingId === item.id)
                }
                open={() => open(item.id)}
                selected={checked}
              >
                {items.length > 1 && (
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityLabel={"So sánh " + item.title}
                    accessibilityState={{ checked, disabled }}
                    disabled={disabled}
                    onPress={() =>
                      select(
                        checked
                          ? selected.filter((id) => id !== item.id)
                          : [...selected, item.id],
                      )
                    }
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 9,
                      minHeight: 44,
                      opacity: disabled ? 0.55 : 1,
                    }}
                  >
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 5,
                        borderWidth: 1,
                        borderColor: checked ? c.primary : c.muted,
                        backgroundColor: checked ? c.primary : c.card,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {checked && (
                        <Text style={{ color: c.onPrimary, fontWeight: "700" }}>
                          ✓
                        </Text>
                      )}
                    </View>
                    <Text
                      style={{
                        color: checked ? c.primary : c.ink,
                        flexShrink: 1,
                      }}
                    >
                      {checked ? "Đã chọn so sánh" : "Chọn để so sánh"}
                    </Text>
                  </Pressable>
                )}
              </RecommendationCard>
            </View>
          );
        })}
      </View>
      {items.length > 1 && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <Text
            accessibilityLiveRegion="polite"
            style={{ color: c.muted, flexGrow: 1, flexShrink: 1 }}
          >
            {count === 0
              ? items.length === 2
                ? "Chọn cả hai món để so sánh."
                : "Chọn 2–3 món để so sánh."
              : count === 1
                ? "Đã chọn 1 món. Chọn thêm 1 món để so sánh."
                : count === 3
                  ? "Đã chọn tối đa 3 món."
                  : "Đã chọn 2 món."}
          </Text>
          {count > 0 && (
            <Button label="Bỏ chọn tất cả" onPress={() => select([])} />
          )}
          {count >= 2 && (
            <Button label={"So sánh " + count + " món"} onPress={compare} />
          )}
        </View>
      )}
      {count > 0 && (
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
          {selected.map((id) => {
            const item = items.find((row) => row.id === id);
            return (
              item && (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={"Bỏ chọn " + item.title}
                  onPress={() => select(selected.filter((x) => x !== id))}
                  style={{
                    backgroundColor: c.tint,
                    padding: 12,
                    borderRadius: 14,
                    maxWidth: "100%",
                    minHeight: 44,
                  }}
                >
                  <Text style={{ color: c.primary }}>{item.title} ×</Text>
                </Pressable>
              )
            );
          })}
        </View>
      )}
      {pages.error && (
        <Text accessibilityRole="alert" style={{ color: c.ink }}>
          Chưa tải được kết quả. Hãy thử lại.
        </Text>
      )}
      {(pages.hasMore || pages.error) && (
        <Button
          label={
            pages.loading
              ? "Đang tải…"
              : pages.error
                ? "Thử lại"
                : "Xem thêm " +
                  Math.min(
                    5,
                    Math.max(
                      1,
                      (pages.total ?? items.length + 5) - items.length,
                    ),
                  ) +
                  " món"
          }
          disabled={pages.loading}
          onPress={() => void pages.more()}
        />
      )}
      {result.filters && (
        <Button
          label="Xem tất cả trong Chợ"
          onPress={() => showAll(pages.criteria!)}
        />
      )}
    </View>
  );
}
