import { type } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
import { MarketIcon } from "../../../shared/components/MarketIcon";
import { Text, Pressable, View, useWindowDimensions } from "react-native";
import { surface, radius } from "../../../shared/theme/layout";
import type { Category } from "../domain/CatalogRepository";
import type { Glyph } from "../../../shared/components/MarketIcon";
const themes: [RegExp, Glyph, string][] = [
  [/sách|giáo trình/i, "Book1", "#d9f6ec"],
  [/điện tử|thiết bị|công nghệ/i, "Devices1", "#dfebff"],
  [/học|văn phòng/i, "Edit", "#fff2cf"],
  [/thời trang|quần áo/i, "Checkroom", "#f2e5ff"],
  [/nội thất|bàn ghế/i, "Chair", "#ffe3e0"],
  [/gia dụng|bếp/i, "Kitchen", "#d7f5f9"],
  [/xe|phương tiện/i, "DirectionsBike", "#e3f3da"],
  [/.*/, "Category", "#eceeff"],
];
export function CategoryGrid({
  items,
  more,
  full = false,
  select,
}: {
  items: readonly Category[];
  more?: () => void;
  full?: boolean;
  select: (id: string) => void;
}) {
  const c = usePalette(),
    { width, fontScale } = useWindowDimensions();
  const columns = full
    ? Math.max(2, Math.min(6, Math.floor(width / fontScale / 120)))
    : width / fontScale < 340
      ? 3
      : width >= 960
        ? 8
        : 4;
  if (!items.length) return null;
  return (
    <View style={{ gap: 16 }}>
      {!full && (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            minHeight: 48,
          }}
        >
          <Text
            accessibilityRole="header"
            style={[type.title, { color: c.ink }]}
          >
            Danh mục
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={more}
            style={{ minHeight: 48, justifyContent: "center" }}
          >
            <Text style={[type.label, { color: c.primary }]}>Xem tất cả</Text>
          </Pressable>
        </View>
      )}
      <View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          marginHorizontal: -8,
          rowGap: 16,
        }}
      >
        {(full ? items : items.slice(0, 8)).map((item) => {
          const [, icon, bg] = themes.find(([re]) => re.test(item.name))!;
          return (
            <View
              key={item.id}
              style={{
                width: (100 / columns + "%") as `${number}%`,
                paddingHorizontal: full ? 12 : 8,
              }}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => select(item.id)}
                style={({ pressed }) => ({
                  ...surface(c.shadow),
                  borderRadius: radius.card,
                  minHeight: 112,
                  justifyContent: "center",
                  alignItems: "center",
                  paddingHorizontal: 3,
                  paddingVertical: 10,
                  gap: 7,
                  backgroundColor: pressed ? c.tint : c.card,
                  borderWidth: 1,
                  borderColor: c.line,
                })}
              >
                <View
                  style={{
                    width: 48,
                    height: 48,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: full ? c.tint : bg,
                    borderRadius: 15,
                  }}
                >
                  <MarketIcon name={icon} tint={full ? c.primary : undefined} />
                </View>
                <Text
                  style={[type.small, { color: c.ink, textAlign: "center" }]}
                >
                  {item.name}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
