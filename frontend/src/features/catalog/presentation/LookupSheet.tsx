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
  return (
    <Sheet title={school ? "Chọn trường học" : "Chọn khu vực"} close={close}>
      {retry ? (
        <Action label="Thử tải lại" kind="soft" press={retry} />
      ) : !items.length ? (
        <Text style={{ color: c.muted }}>Chưa có lựa chọn.</Text>
      ) : null}
      {[
        { id: "", name: school ? "Tất cả trường" : "Tất cả khu vực" },
        ...items,
      ].map((i) => (
        <Action
          key={i.id}
          kind={value === i.id ? "soft" : "plain"}
          label={i.name}
          press={() => choose(i.id)}
        />
      ))}
      {school && (
        <Text style={{ color: c.muted }}>
          Dùng chung danh sách trường với hồ sơ xác thực.
        </Text>
      )}
    </Sheet>
  );
}
