import {
  FlatList,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { Feedback } from "../../../shared/ui/Feedback";
import { usePalette } from "../../../shared/theme/usePalette";
import type { ChatMessage, ChatSummary, DraftState } from "../domain/useCases";

type SharedProps = {
  status: "ready" | "loading" | "error";
  source: "mock" | "remote";
  reload: () => void;
};
type Props = SharedProps &
  (
    | {
        mode: "inbox";
        items: readonly ChatSummary[];
        open: (id: string) => void;
        hide: (id: string) => void;
      }
    | {
        mode: "thread";
        messages: readonly ChatMessage[];
        canSend: boolean;
        draft: DraftState;
        editText: (text: string) => void;
        choosePhoto: () => void;
        cancelPhoto: () => void;
        openPhoto: (assetId: string) => void;
        send: () => void;
        older?: () => void;
      }
  );

export function ChatScreen(props: Props) {
  const colors = usePalette();
  const ink = { color: colors.ink };
  const action = { color: colors.primary };
  if (props.status !== "ready")
    return <Feedback status={props.status} retry={props.reload} />;
  return (
    <View
      style={{
        backgroundColor: colors.paper,
        flex: 1,
        marginHorizontal: 16,
        gap: 10,
      }}
    >
      <Text accessibilityRole="header" style={ink}>
        Tin nhắn
      </Text>
      {props.source === "mock" && <Text style={ink}>Dữ liệu mẫu</Text>}
      {props.mode === "inbox" ? (
        <FlatList
          data={props.items}
          keyExtractor={(item) => item.conversationId}
          ListEmptyComponent={<Text style={ink}>Chưa có hội thoại.</Text>}
          renderItem={({ item }) => (
            <View style={{ minHeight: 56, gap: 8, marginBottom: 12 }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => props.open(item.conversationId)}
              >
                <Text style={ink}>
                  Hội thoại · {item.unreadCount} tin chưa đọc
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => props.hide(item.conversationId)}
              >
                <Text style={action}>Ẩn hội thoại</Text>
              </Pressable>
            </View>
          )}
        />
      ) : (
        <>
          {!props.canSend && <Text style={ink}>Hội thoại chỉ đọc</Text>}
          <FlatList
            data={props.messages}
            keyExtractor={(item) => item.messageId}
            ListFooterComponent={
              props.older ? (
                <Pressable accessibilityRole="button" onPress={props.older}>
                  <Text style={action}>Tải tin nhắn cũ</Text>
                </Pressable>
              ) : undefined
            }
            ListEmptyComponent={<Text style={ink}>Chưa có tin nhắn.</Text>}
            renderItem={({ item }) =>
              item.type === "TEXT" ? (
                <Text style={{ ...ink, marginBottom: 10 }}>{item.text}</Text>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => props.openPhoto(item.assetId)}
                >
                  <Text style={action}>Xem ảnh đính kèm</Text>
                </Pressable>
              )
            }
          />
          {props.canSend && (
            <View style={{ paddingVertical: 10, gap: 8 }}>
              {props.draft.photo && (
                <>
                  <Image
                    source={{ uri: props.draft.photo.uri }}
                    style={{ width: 96, height: 96 }}
                    accessibilityLabel="Xem trước ảnh"
                  />
                  <Pressable
                    accessibilityRole="button"
                    disabled={props.draft.phase === "sending"}
                    onPress={props.cancelPhoto}
                  >
                    <Text style={action}>Hủy ảnh</Text>
                  </Pressable>
                </>
              )}
              <TextInput
                value={props.draft.text}
                editable={props.draft.phase !== "sending"}
                onChangeText={props.editText}
                accessibilityLabel="Nhập tin nhắn"
                placeholder="Nhập tin nhắn"
                style={ink}
              />
              <View style={{ flexDirection: "row", gap: 12 }}>
                <Pressable
                  accessibilityRole="button"
                  disabled={props.draft.phase === "sending"}
                  onPress={props.choosePhoto}
                >
                  <Text style={action}>Chọn ảnh</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  disabled={props.draft.phase === "sending"}
                  onPress={props.send}
                >
                  <Text style={action}>
                    {props.draft.phase === "failed"
                      ? "Gửi lại"
                      : props.draft.phase === "sending"
                        ? "Đang gửi…"
                        : "Gửi"}
                  </Text>
                </Pressable>
              </View>
              {props.draft.error && (
                <Text accessibilityLiveRegion="polite" style={ink}>
                  {props.draft.error}
                </Text>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );
}
