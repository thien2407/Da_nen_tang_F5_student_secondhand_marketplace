import { useState } from "react";
import { Text, View } from "react-native";
import { Sheet } from "./Sheet";
import { Action } from "./BrowseUI";
import { usePalette } from "../../../shared/theme/usePalette";
import { type } from "../../../shared/theme/typography";
export function ConnectionError({ retry }: { retry: () => void }) {
  const [open, show] = useState(true),
    c = usePalette();
  return open ? (
    <Sheet center title="Không thể kết nối" close={() => show(false)}>
      <Text style={[type.body, { color: c.muted }]}>
        Kiểm tra kết nối Internet và thử lại nhé.
      </Text>
      <Action label="Thử lại" press={retry} />
      <Action label="Đóng" kind="plain" press={() => show(false)} />
    </Sheet>
  ) : (
    <View style={{ padding: 16, gap: 12 }}>
      <Text accessibilityRole="alert" style={[type.body, { color: c.ink }]}>
        Chưa tải được sản phẩm.
      </Text>
      <Action label="Thử lại" kind="soft" press={retry} />
    </View>
  );
}
