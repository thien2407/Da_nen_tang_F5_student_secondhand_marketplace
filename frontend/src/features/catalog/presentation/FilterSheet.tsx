import { FocusInput } from "../../../shared/ui/FocusScroll";
import { LookupSheet } from "./LookupSheet";
import { useState } from "react";
import { View, Text } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
import { type } from "../../../shared/theme/typography";
import { Action } from "./BrowseUI";
import { Sheet, Radios, type Option } from "./Sheet";
import { type FilterValues, priceProblem } from "../domain/filterDraft";
export function FilterSheet({
  initial,
  defaults,
  categories,
  conditions,
  areas,
  schools,
  close,
  apply,
  retry,
}: {
  initial: FilterValues;
  defaults: FilterValues;
  categories: readonly Option[];
  conditions: Option[];
  areas: readonly Option[];
  schools: readonly Option[];
  close: () => void;
  apply: (f: FilterValues) => void;
  retry?: () => void;
}) {
  const c = usePalette(),
    [draft, set] = useState(initial);
  const reset = () =>
    set({ ...defaults, search: initial.search, sort: initial.sort });
  const [picker, pick] = useState<"area" | "school">();
  if (picker)
    return (
      <LookupSheet
        school={picker === "school"}
        items={picker === "school" ? schools : areas}
        value={draft[picker]}
        retry={retry}
        close={() => pick(undefined)}
        choose={(id) => {
          set({ ...draft, [picker]: id });
          pick(undefined);
        }}
      />
    );
  const problem = priceProblem(draft);
  const heading = (title: string) => (
    <Text style={[type.label, { color: c.ink }]}>{title}</Text>
  );
  return (
    <Sheet
      title="Bộ lọc"
      close={close}
      extra={<Action label="Đặt lại" kind="plain" press={reset} />}
      footer={
        <View style={{ gap: 8 }}>
          {!!problem && (
            <Text
              accessibilityRole="alert"
              style={[type.label, { color: c.dark ? "#ffafb5" : c.alert }]}
            >
              {problem}
            </Text>
          )}
          <View style={{ flexDirection: "row", gap: 16 }}>
            <View style={{ flex: 3 }}>
              <Action label="Đặt lại" kind="soft" press={reset} />
            </View>
            <View style={{ flex: 5 }}>
              <Action
                label="Áp dụng"
                disabled={!!problem}
                press={() => apply(draft)}
              />
            </View>
          </View>
        </View>
      }
    >
      {retry && <Action label="Thử tải lại bộ lọc" kind="soft" press={retry} />}
      {heading("Danh mục")}
      <Radios
        label="Danh mục"
        items={[{ id: "", name: "Tất cả" }, ...categories]}
        value={draft.categoryId}
        choose={(v) => set({ ...draft, categoryId: v || null })}
      />
      {heading("Khoảng giá (₫)")}
      <View style={{ flexDirection: "row", gap: 10 }}>
        {(["minPrice", "maxPrice"] as const).map((k, i) => (
          <FocusInput
            key={k}
            accessibilityLabel={i ? "Giá tối đa" : "Giá tối thiểu"}
            value={draft[k]}
            onChangeText={(v) => set({ ...draft, [k]: v })}
            keyboardType="number-pad"
            placeholder={i ? "Đến (₫)" : "Từ (₫)"}
            placeholderTextColor={c.muted}
            style={[
              type.body,
              {
                flex: 1,
                minWidth: 0,
                padding: 12,
                minHeight: 48,
                borderRadius: 12,
                color: c.ink,
                backgroundColor: c.search,
              },
            ]}
          />
        ))}
      </View>
      {heading("Tình trạng")}
      <Radios
        label="Tình trạng"
        items={[{ id: "", name: "Mọi tình trạng" }, ...conditions]}
        value={draft.condition}
        choose={(v) => set({ ...draft, condition: v })}
      />
      {heading("Khu vực")}
      <Action
        kind="soft"
        label={areas.find((i) => i.id === draft.area)?.name ?? "Chọn khu vực"}
        press={() => pick("area")}
      />
      {heading("Trường học")}
      <Action
        kind="soft"
        label={
          schools.find((i) => i.id === draft.school)?.name ?? "Chọn trường học"
        }
        press={() => pick("school")}
      />
    </Sheet>
  );
}
