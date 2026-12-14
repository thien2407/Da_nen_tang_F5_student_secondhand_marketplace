import { useState } from "react";
import { FocusInput } from "../../../shared/ui/FocusScroll";
import { campusOptions, schoolLabel } from "../../../shared/campus";
import { Text } from "react-native";
import { Sheet, type Option } from "./Sheet";
import { Action } from "./BrowseUI";
import { usePalette } from "../../../shared/theme/usePalette";
export function LookupSheet({
  school = false,
  items,
  value,
  choose,
  close,
  retry,
}: {
  school?: boolean;
  items: readonly Option[];
  value: string;
  choose: (id: string) => void;
  close: () => void;
  retry?: () => void;
}) {
  const c = usePalette();
  const [term, search] = useState("");
  const rows = campusOptions(items, term);
  return (
    <Sheet title={school ? "Chọn trường học" : "Chọn khu vực"} close={close}>
      {items.length > 0 && (
        <FocusInput
          accessibilityLabel={school ? "Tìm trường học" : "Tìm khu vực"}
          placeholder="Nhập tên hoặc mã trường, ví dụ DUT"
          placeholderTextColor={c.muted}
          autoCorrect={false}
          value={term}
          onChangeText={search}
          style={{
            minHeight: 48,
            backgroundColor: c.paper,
            color: c.ink,
            padding: 12,
            borderRadius: 12,
          }}
        />
      )}
      {retry ? (
        <Action label="Thử tải lại" kind="soft" press={retry} />
      ) : !items.length ? (
        <Text style={{ color: c.muted }}>Chưa có lựa chọn.</Text>
      ) : !rows.length ? (
        <Text style={{ color: c.muted }}>Không tìm thấy lựa chọn phù hợp.</Text>
      ) : null}
      {[
        { id: "", name: school ? "Tất cả trường" : "Tất cả khu vực" },
        ...rows,
      ].map((i) => (
        <Action
          key={i.id}
          kind={value === i.id ? "soft" : "plain"}
          label={school && i.id ? schoolLabel(i.name) : i.name}
          press={() => choose(i.id)}
        />
      ))}
      {school && (
        <Text style={{ color: c.muted }}>
          Lọc theo trường của người bán. Khu vực giao dịch được chọn riêng.
        </Text>
      )}
    </Sheet>
  );
}
