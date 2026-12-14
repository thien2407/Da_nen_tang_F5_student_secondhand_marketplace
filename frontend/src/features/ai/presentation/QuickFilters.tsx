import { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
import { useAppState } from "../../../app/providers/AppProviders";
import { conditions } from "../../listings/presentation/conditions";
import type { Filters } from "./useCatalogResults";
type Option = { name: string; id: string };
export function QuickFilters({
  base,
  current,
  change,
}: {
  base: Filters;
  current?: Filters;
  change: (next?: Filters) => void;
}) {
  const c = usePalette(),
    { api } = useAppState();
  const [menu, open] = useState<"area" | "condition">();
  const [areas, set] = useState<Option[]>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (menu !== "area" || areas) return;
    const task = new AbortController();

    void api
      .get("/areas", { signal: task.signal })
      .then((r) => {
        if (!task.signal.aborted) set(r.data.data.items);
      })
      .catch(() => {
        if (!task.signal.aborted) fail(true);
      });
    return () => task.abort();
  }, [api, menu, areas]);
  const f = current ?? base;
  const chip = (label: string, active: boolean, press: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={press}
      style={{
        backgroundColor: active ? c.primary : c.card,
        borderRadius: 18,
        paddingHorizontal: 12,
        minHeight: 42,
        justifyContent: "center",
        borderWidth: 1,
        borderColor: active ? c.primary : c.line,
      }}
    >
      <Text style={{ color: active ? c.onPrimary : c.ink, fontWeight: "600" }}>
        {label}
      </Text>
    </Pressable>
  );
  const options = menu === "area" ? areas : conditions;
  const key = menu === "area" ? "areaId" : "condition";
  return (
    <View style={{ gap: 6 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 7 }}
      >
        {chip("Phù hợp nhất", !current, () => {
          open(undefined);
          change();
        })}
        {(["price_asc", "price_desc", "newest"] as const).map((sort, i) =>
          chip(
            ["Giá thấp nhất", "Giá cao nhất", "Mới đăng"][i]!,
            current?.sort === sort,
            () => change({ ...f, sort }),
          ),
        )}
      </ScrollView>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {chip(
          (areas?.find((a) => a.id === f.areaId)?.name ?? "Khu vực") + " ▾",
          menu === "area" || !!f.areaId,
          () => {
            fail(false);
            open(menu === "area" ? undefined : "area");
          },
        )}
        {chip(
          (conditions.find((a) => a.id === f.condition)?.name ?? "Tình trạng") +
            " ▾",
          menu === "condition" || !!f.condition,
          () => open(menu === "condition" ? undefined : "condition"),
        )}
        {current &&
          chip("Đặt lại", false, () => {
            open(undefined);
            change();
          })}
      </View>
      {menu && (
        <View style={{ gap: 6, flexDirection: "row", flexWrap: "wrap" }}>
          {chip("Tất cả", !f[key], () => {
            change({ ...f, [key]: undefined });
            open(undefined);
          })}
          {options?.map((o) =>
            chip(o.name, o.id === f[key], () => {
              change({ ...f, [key]: o.id });
              open(undefined);
            }),
          )}
          {!options && (
            <Text style={{ color: c.muted }}>
              {failed
                ? "Không tải được khu vực. Đóng và mở lại để thử lại."
                : "Đang tải…"}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}
