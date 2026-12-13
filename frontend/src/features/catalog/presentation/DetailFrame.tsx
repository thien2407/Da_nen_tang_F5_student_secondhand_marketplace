import { useWindowDimensions, View, ScrollView, Text } from "react-native";
import type { ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePalette } from "../../../shared/theme/usePalette";
import { type } from "../../../shared/theme/typography";
import { detailLayout } from "../domain/detailLayout";
import { BrowseTitle } from "./BrowseUI";
export function CardSection({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const c = usePalette();
  return (
    <View
      style={{
        padding: 16,
        borderRadius: 18,
        backgroundColor: c.card,
        borderWidth: 1,
        borderColor: c.line,
        gap: 12,
      }}
    >
      {title && (
        <Text accessibilityRole="header" style={[type.label, { color: c.ink }]}>
          {title}
        </Text>
      )}
      {children}
    </View>
  );
}
export function DetailFrame({
  fallback,
  media,
  summary,
  children,
  tools,
  actions,
}: {
  fallback: () => void;
  media: ReactNode;
  summary: ReactNode;
  children: ReactNode;
  tools?: ReactNode;
  actions?: ReactNode;
}) {
  const { width, height, fontScale } = useWindowDimensions(),
    { wide, dock, limit } = detailLayout(width, height, fontScale),
    c = usePalette();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <BrowseTitle fallback={fallback} title="Chi tiết sản phẩm">
        {tools}
      </BrowseTitle>
      <ScrollView
        contentContainerStyle={{
          alignSelf: "center",
          maxWidth: limit,
          width: "100%",
          padding: 16,
          gap: 16,
        }}
      >
        <View style={{ flexDirection: wide ? "row" : "column", gap: 16 }}>
          <View style={wide ? { flex: 1.08, minWidth: 0 } : undefined}>
            {media}
          </View>
          <View style={{ flex: wide ? 1 : undefined, minWidth: 0, gap: 16 }}>
            {summary}
            {(wide || !dock) && actions}
          </View>
        </View>
        {children}
      </ScrollView>
      {!wide && dock && actions}
    </SafeAreaView>
  );
}
