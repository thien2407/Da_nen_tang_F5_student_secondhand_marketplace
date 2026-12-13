import { type } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
import { MarketIcon } from "../../../shared/components/MarketIcon";
import { Pressable, TextInput, View } from "react-native";
import type { ReactNode } from "react";
export function HomeSearch({
  value,
  change,
  submit,
  expanded,
  filter,
  children,
}: {
  value: string;
  change: (s: string) => void;
  submit: () => void;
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
        gap: 16,
      }}
    >
      <MarketIcon name="Search" tint={c.ink} />
      <TextInput
        accessibilityLabel="Tìm sản phẩm"
        placeholder="Bạn đang tìm gì?"
        returnKeyType="search"
        style={[
          type.body,
          { minWidth: 0, flex: 1, minHeight: 46, color: c.ink },
        ]}
        placeholderTextColor={c.muted}
        value={value}
        onChangeText={change}
        onSubmitEditing={submit}
      />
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
