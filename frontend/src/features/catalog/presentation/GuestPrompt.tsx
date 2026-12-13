import { Text } from "react-native";
import { Action } from "./BrowseUI";
import { Sheet } from "./Sheet";
import { usePalette } from "../../../shared/theme/usePalette";
import { type } from "../../../shared/theme/typography";
export function GuestPrompt({
  close,
  go,
}: {
  close: () => void;
  go: (mode: "login" | "register") => void;
}) {
  const c = usePalette();
  return (
    <Sheet center title="Đăng nhập để tiếp tục" close={close}>
      <Text style={[type.body, { color: c.muted }]}>
        Đăng nhập để lưu sản phẩm yêu thích, đăng bán và trò chuyện với người
        bán.
      </Text>
      <Action label="Đăng nhập" press={() => go("login")} />
      <Action kind="soft" label="Đăng ký" press={() => go("register")} />
      <Action kind="plain" label="Để sau" press={close} />
    </Sheet>
  );
}
