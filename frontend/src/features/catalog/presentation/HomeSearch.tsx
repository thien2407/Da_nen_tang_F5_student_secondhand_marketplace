import { type } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
import { MarketIcon } from "../../../shared/components/MarketIcon";
import { Pressable, Text, View } from "react-native";
import type { ReactNode } from "react";
export function HomeSearch({
  value,
  open,
  expanded,
  filter,
  children,
}: {
  value: string;
  open: () => void;
  expanded: boolean;
  filter: () => void;
  children?: ReactNode;
}) {
  const c = usePalette();
  return (
    <View
      style={{
        backgroundColor: c.search,
        borderRadius: 30,
        minHeight: 56,
        flexDirection: "row",
        alignItems: "center",
        paddingLeft: 16,
        paddingRight: 4,
        gap: value ? 2 : 16,
      }}
    >
      <MarketIcon name="Search" tint={c.ink} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? "Sửa tìm kiếm" : "Tìm sản phẩm"}
        onPress={open}
        style={{ flex: 1, minHeight: 48, justifyContent: "center" }}
      >
        <Text
          numberOfLines={1}
          style={[type.body, { color: value ? c.ink : c.muted }]}
        >
          {value || "Bạn đang tìm gì?"}
        </Text>
      </Pressable>
      {children}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Bộ lọc"
        aria-expanded={expanded}
        accessibilityState={{ expanded }}
        onPress={filter}
        style={{
          width: 46,
          height: 46,
          borderRadius: 24,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: expanded ? c.primary : undefined,
        }}
      >
        <MarketIcon name="FilterList" tint={expanded ? c.onPrimary : c.ink} />
      </Pressable>
    </View>
  );
}
