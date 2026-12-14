import {
  composerSpace,
  narrowControls,
  useAndroidKeyboard,
} from "../../../shared/ui/mobileLayout";
import {
  useWindowDimensions,
  Platform,
  FlatList,
  Image,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { useState } from "react";
import { Banner, Ask, Pill } from "../../../shared/ui/Flow";

import { Feedback } from "../../../shared/ui/Feedback";
import { usePalette } from "../../../shared/theme/usePalette";
import type { ChatMessage, ChatSummary, DraftState } from "../domain/useCases";

function stamp(value?: string) {
  return value
    ? new Date(value).toLocaleString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
}
const readVisibility = {
  itemVisiblePercentThreshold: 50,
  minimumViewTime: 250,
};
type SharedProps = {
  media?: (id: string, size: number) => React.ReactNode;
  status: "ready" | "loading" | "error";
  source: "mock" | "remote";
  reload: () => void;
};
type Props = SharedProps &
  (
    | {
        mode: "inbox";
        explore?: () => void;
        items: readonly ChatSummary[];
        open: (id: string) => void;
        hide: (id: string) => void;
      }
    | {
        mode: "thread";
        report?: () => void;
        detail?: () => void;
        accountId?: string;
        context?: ChatSummary["context"];
        onVisible?: (info: {
          viewableItems: {
            index?: number | null;
            isViewable: boolean;
            item: ChatMessage;
          }[];
        }) => void;
        messages: readonly ChatMessage[];
        canSend: boolean;
        draft: DraftState;
        editText: (text: string) => void;
        choosePhoto: (camera?: boolean) => void;
        cancelPhoto: () => void;
        openPhoto: (assetId: string) => void;
        send: () => void;
        older?: () => void;
      }
  );

export function ChatScreen(props: Props) {
  const colors = usePalette();
  const [query, search] = useState("");
  const match = query.trim().normalize("NFC").toLocaleLowerCase("vi");
  const [zoom, preview] = useState(false);
  const [menu, options] = useState(false);
  const [picker, pick] = useState(false);
  const [hiding, hide] = useState("");
  const { height, width, fontScale } = useWindowDimensions();
  const keyboard = useAndroidKeyboard();
  const { tight, tiny, limit } = composerSpace(keyboard, height);
  const compact = tight || keyboard !== null;
  const narrow = Platform.OS === "android" && narrowControls(width, fontScale);
  const ink = { color: colors.ink };
  const action = { color: colors.primary };
  function identity(c?: ChatSummary["context"]) {
    if (!c) return null;
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          paddingVertical: 8,
        }}
      >
        {c.avatarId && props.media ? (
          props.media(c.avatarId, 42)
        ) : (
          <Text style={{ ...action, fontSize: 21, fontWeight: "700" }}>
            {c.name.slice(0, 1)}
          </Text>
        )}
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={{ ...ink, fontWeight: "700" }}>
            {c.name} · {c.buying ? "Người bán" : "Người mua"}
          </Text>
          <Text numberOfLines={1} style={ink}>
            {c.title ?? "Tin không còn khả dụng"}
          </Text>
          <Text style={action}>
            {c.status === "SOLD"
              ? "Đã bán"
              : c.price
                ? Number(c.price).toLocaleString("vi-VN") + " đ"
                : ""}
          </Text>
        </View>
        {c.coverId && props.media?.(c.coverId, 50)}
      </View>
    );
  }
  if (props.status !== "ready")
    return <Feedback status={props.status} retry={props.reload} />;
  const draftNotice =
    props.mode === "thread" && props.canSend ? (
      <>
        {props.draft.phase === "failed" && (
          <Text
            accessibilityRole="alert"
            style={{
              ...ink,
              padding: tiny ? 2 : 12,
              borderRadius: 14,
              backgroundColor: colors.tint,
              alignSelf: "flex-end",
            }}
          >
            {tiny
              ? "Tin chưa gửi"
              : "Tin chưa gửi · Kiểm tra kết nối trước khi gửi lại."}
          </Text>
        )}
        {props.draft.error && (
          <Text accessibilityLiveRegion="polite" style={ink}>
            {props.draft.error}
          </Text>
        )}
      </>
    ) : null;
  return (
    <View
      style={{
        backgroundColor: colors.paper,
        flex: 1,
        alignSelf: "center",
        width: "100%",
        maxWidth: 840,
        paddingHorizontal: 14,
        gap: 10,
      }}
    >
      {props.source === "mock" && <Text style={ink}>Dữ liệu mẫu</Text>}
      {props.mode === "inbox" && hiding !== "" && (
        <Ask title="Ẩn hội thoại?" close={() => hide("")}>
          <Text style={ink}>
            Chỉ ẩn khỏi hộp thư của bạn. Người kia vẫn giữ lịch sử.
          </Text>
          <Pill
            active
            label="Xác nhận ẩn"
            run={() => {
              if (props.items.some((i) => i.conversationId === hiding))
                props.hide(hiding);
              hide("");
            }}
          />
        </Ask>
      )}
      {props.mode === "inbox" ? (
        <FlatList
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View style={{ gap: 10, paddingVertical: 12 }}>
              <Banner
                title="Tin nhắn"
                hint={
                  props.items.reduce((n, i) => n + i.unreadCount, 0) +
                  " tin chưa đọc trong danh sách"
                }
              />
              <TextInput
                value={query}
                onChangeText={search}
                accessibilityLabel="Tìm hội thoại"
                placeholder="Tìm người hoặc sản phẩm"
                placeholderTextColor={colors.muted}
                style={{
                  ...ink,
                  padding: 12,
                  borderRadius: 22,
                  backgroundColor: colors.search,
                }}
              />
            </View>
          }
          data={props.items.filter((i) =>
            [i.context?.name, i.context?.title, i.preview]
              .join(" ")
              .normalize("NFC")
              .toLocaleLowerCase("vi")
              .includes(match),
          )}
          keyExtractor={(item) => item.conversationId}
          ListEmptyComponent={
            <View style={{ gap: 12 }}>
              <Text style={ink}>
                {match ? "Không tìm thấy hội thoại." : "Chưa có hội thoại."}
              </Text>
              {match ? (
                <Pill label="Xóa tìm kiếm" run={() => search("")} />
              ) : (
                props.explore && (
                  <Pill active label="Khám phá sản phẩm" run={props.explore} />
                )
              )}
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={{
                padding: 14,
                backgroundColor: item.unreadCount ? colors.tint : colors.card,
                borderRadius: 18,
                minHeight: 56,
                gap: 8,
                marginBottom: 12,
              }}
            >
              <Pressable
                accessibilityRole="button"
                onPress={() => props.open(item.conversationId)}
              >
                {identity(item.context)}
                <Text
                  style={{
                    ...ink,
                    fontWeight: item.unreadCount ? "700" : "400",
                  }}
                  numberOfLines={1}
                >
                  {item.preview ?? "Chưa có tin nhắn"}
                </Text>
                <Text style={ink}>{stamp(item.activityAt)}</Text>
                <Text style={item.unreadCount ? action : ink}>
                  Hội thoại · {item.unreadCount} tin chưa đọc
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => hide(item.conversationId)}
              >
                <Text style={action}>Ẩn hội thoại</Text>
              </Pressable>
            </View>
          )}
        />
      ) : (
        <View style={{ flex: 1 }}>
          <View
            style={{
              backgroundColor: colors.card,
              borderRadius: 16,
              paddingHorizontal: 10,
              display:
                tiny && keyboard !== null && props.canSend && !menu
                  ? "none"
                  : "flex",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1 }}>
                {compact ? (
                  <Text numberOfLines={1} style={ink}>
                    {props.context?.name} · {props.context?.title}
                  </Text>
                ) : (
                  identity(props.context)
                )}
              </View>
              <Pill label="•••" run={() => options(true)} />
            </View>
            {menu && (
              <Ask title="Tùy chọn hội thoại" close={() => options(false)}>
                {props.report && (
                  <Pill
                    label="Báo cáo tin đăng"
                    run={() => {
                      options(false);
                      props.report?.();
                    }}
                  />
                )}
                {props.detail ? (
                  <Pill
                    label="Xem tin đăng"
                    run={() => {
                      options(false);
                      props.detail?.();
                    }}
                  />
                ) : (
                  <Text style={ink}>Chưa có tin khả dụng</Text>
                )}
                <Text style={ink}>
                  Bạn có thể ẩn hội thoại từ danh sách tin nhắn.
                </Text>
              </Ask>
            )}
          </View>
          {!props.canSend && <Text style={ink}>Hội thoại chỉ đọc</Text>}
          <FlatList
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            testID="thread-messages"
            ListHeaderComponent={compact && draftNotice ? draftNotice : undefined}
            onViewableItemsChanged={props.onVisible}
            viewabilityConfig={readVisibility}
            inverted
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
            renderItem={({ item }) => {
              const mine = item.senderId === props.accountId;
              return (
                <View
                  style={{
                    alignSelf: mine ? "flex-end" : "flex-start",
                    maxWidth: "84%",
                    borderRadius: 16,
                    padding: 12,
                    marginBottom: 10,
                    borderWidth: 1,
                    backgroundColor: mine ? colors.tint : colors.card,
                    borderColor: colors.line,
                    gap: 4,
                  }}
                >
                  <Text style={{ ...action, fontWeight: "600" }}>
                    {mine ? "Bạn" : (props.context?.name ?? "Người trò chuyện")}
                  </Text>
                  {item.type === "TEXT" ? (
                    <Text style={ink}>{item.text}</Text>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => props.openPhoto(item.assetId)}
                    >
                      {props.media?.(item.assetId, 150)}
                      <Text style={action}>Xem ảnh đính kèm</Text>
                    </Pressable>
                  )}
                  <Text style={{ ...ink, fontSize: 11 }}>
                    {stamp(item.createdAt)}
                  </Text>
                </View>
              );
            }}
          />
          {props.canSend && (
            <View
              style={{
                paddingVertical: compact ? 4 : 10,
                gap: compact ? 4 : 8,
                backgroundColor: colors.paper,
              }}
            >
              {picker && (
                <Ask title="Thêm hình ảnh" close={() => pick(false)}>
                  <Text style={ink}>
                    Chọn một ảnh JPEG, PNG hoặc WebP tối đa 5 MB. Bạn có thể xem
                    lại trước khi gửi.
                  </Text>
                  {Platform.OS !== "web" && (
                    <Text style={ink}>
                      Chụp ảnh cần quyền camera. Bạn có thể cấp lại trong cài
                      đặt.
                    </Text>
                  )}
                  {Platform.OS !== "web" && (
                    <Pill
                      label="Chụp ảnh"
                      run={() => {
                        pick(false);
                        props.choosePhoto(true);
                      }}
                    />
                  )}
                  <Pill
                    label="Thư viện ảnh"
                    run={() => {
                      pick(false);
                      props.choosePhoto(false);
                    }}
                  />
                </Ask>
              )}
              {props.draft.photo && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  {zoom && (
                    <Ask title="Xem trước ảnh" close={() => preview(false)}>
                      <Image
                        source={{ uri: props.draft.photo.uri }}
                        resizeMode="contain"
                        style={{ height: 300 }}
                      />
                      <Pill
                        label="Bỏ ảnh"
                        run={() => {
                          preview(false);
                          props.cancelPhoto();
                        }}
                      />
                    </Ask>
                  )}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Phóng to ảnh"
                    disabled={props.draft.phase === "sending"}
                    onPress={() => preview(true)}
                  >
                    <Image
                      source={{ uri: props.draft.photo.uri }}
                      style={{
                        width: compact ? 48 : 96,
                        height: compact ? 48 : 96,
                      }}
                      accessibilityLabel="Xem trước ảnh"
                    />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={props.draft.phase === "sending"}
                    style={{ minHeight: 48, justifyContent: "center" }}
                    onPress={props.cancelPhoto}
                  >
                    <Text style={action}>Hủy ảnh</Text>
                  </Pressable>
                </View>
              )}
              <View
                style={{ flexDirection: "row", gap: 6, alignItems: "center" }}
              >
                <TextInput
                  value={props.draft.text}
                  editable={props.draft.phase !== "sending"}
                  onChangeText={props.editText}
                  accessibilityLabel="Nhập tin nhắn"
                  placeholder="Nhập tin nhắn"
                  placeholderTextColor={colors.muted}
                  multiline
                  style={{
                    ...ink,
                    flex: 1,
                    maxHeight: compact ? Math.min(limit, 62) : 100,
                    minHeight: 48,
                    backgroundColor: colors.card,
                    borderRadius: 20,
                    paddingHorizontal: 10,
                    paddingVertical: compact ? 5 : 12,
                  }}
                />
                <View style={{ flexDirection: "row", gap: 6 }}>
                  <Pressable
                    accessibilityRole="button"
                    disabled={props.draft.phase === "sending"}
                    style={{
                      padding: 8,
                      minWidth: 48,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: colors.tint,
                      borderRadius: 18,
                      minHeight: 48,
                    }}
                    accessibilityLabel="Chọn ảnh"
                    onPress={() => pick(true)}
                  >
                    <Text style={action}>{narrow ? "+" : "Chọn ảnh"}</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    disabled={props.draft.phase === "sending"}
                    style={{
                      padding: 8,
                      minWidth: 48,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: colors.primary,
                      borderRadius: 18,
                      minHeight: 48,
                    }}
                    onPress={props.send}
                  >
                    <Text
                      style={{ color: colors.onPrimary, fontWeight: "700" }}
                    >
                      {props.draft.phase === "failed"
                        ? "Gửi lại"
                        : props.draft.phase === "sending"
                          ? "Đang gửi…"
                          : "Gửi"}
                    </Text>
                  </Pressable>
                </View>
              </View>
              {!compact && draftNotice}
            </View>
          )}
        </View>
      )}
    </View>
  );
}
