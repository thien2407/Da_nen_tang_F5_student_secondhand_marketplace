import { FlatList, Pressable, Text, View } from "react-native";
import { usePalette } from "../../../shared/theme/usePalette";
import { Feedback } from "../../../shared/ui/Feedback";
import { noticeTitle, type Notice } from "../domain/useCases";

type Props = {
  items: readonly Notice[];
  selected: Notice | null;
  unreadOnly: boolean;
  status: "ready" | "loading" | "error";
  source: "mock" | "remote";
  more: boolean;
  setUnreadOnly: (enabled: boolean) => void;
  select: (notice: Notice | null) => void;
  readAll: () => void;
  loadMore: () => void;
  openTarget?: () => void;
  reload: () => void;
};

export function NotificationScreen(props: Props) {
  const colors = usePalette();
  const textStyle = { color: colors.ink };
  const { selected } = props;
  if (selected)
    return (
      <View
        style={{ backgroundColor: colors.paper, flex: 1, padding: 16, gap: 12 }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => props.select(null)}
        >
          <Text style={textStyle}>Quay lại</Text>
        </Pressable>
        <Text accessibilityRole="header" style={textStyle}>
          Chi tiết thông báo
        </Text>
        <Text style={textStyle}>{noticeTitle(selected.type)}</Text>
        <Text style={textStyle}>
          {new Date(selected.createdAt).toLocaleString("vi-VN")}
        </Text>
        {props.openTarget && (
          <Pressable accessibilityRole="button" onPress={props.openTarget}>
            <Text style={textStyle}>Mở nội dung liên quan</Text>
          </Pressable>
        )}
      </View>
    );
  if (props.status !== "ready")
    return <Feedback status={props.status} retry={props.reload} />;
  return (
    <View
      style={{ backgroundColor: colors.paper, flex: 1, padding: 16, gap: 12 }}
    >
      <Text accessibilityRole="header" style={textStyle}>
        Thông báo
      </Text>
      {props.source === "mock" && <Text style={textStyle}>Dữ liệu mẫu</Text>}
      <View style={{ flexDirection: "row", gap: 14 }}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: !props.unreadOnly }}
          onPress={() => props.setUnreadOnly(false)}
        >
          <Text style={textStyle}>Tất cả</Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: props.unreadOnly }}
          onPress={() => props.setUnreadOnly(true)}
        >
          <Text style={textStyle}>Chưa đọc</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={props.readAll}>
          <Text style={textStyle}>Đọc tất cả</Text>
        </Pressable>
      </View>
      <FlatList
        data={props.items}
        keyExtractor={(item) => item.notificationId}
        ListEmptyComponent={<Text style={textStyle}>Không có thông báo.</Text>}
        ListFooterComponent={
          props.more ? (
            <Pressable accessibilityRole="button" onPress={props.loadMore}>
              <Text style={textStyle}>Tải thêm</Text>
            </Pressable>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => props.select(item)}
            style={{ minHeight: 48, justifyContent: "center" }}
          >
            <Text style={textStyle}>
              {noticeTitle(item.type)}
              {item.readAt ? "" : " · Chưa đọc"}
            </Text>
            <Text style={textStyle}>
              {new Date(item.createdAt).toLocaleString("vi-VN")}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}
