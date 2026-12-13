import { ScrollView, FlatList, Pressable, Text, View } from "react-native";

import { useState } from "react";
import { Banner, Pill, Ask } from "../../../shared/ui/Flow";

import { usePalette } from "../../../shared/theme/usePalette";
import { Feedback } from "../../../shared/ui/Feedback";
import { noticeTypes, noticeTitle, type Notice } from "../domain/useCases";

type Props = {
  items: readonly Notice[];
  selected: Notice | null;
  kind?: string;
  filter?: (kind: string) => void;
  unreadOnly: boolean;
  status: "ready" | "loading" | "error";
  source: "mock" | "remote";
  more: boolean;
  setUnreadOnly: (enabled: boolean) => void;
  select: (notice: Notice | null) => void;
  retryRead?: boolean;
  readAll: () => void;
  loadMore: () => void;
  openTarget?: () => void;
  reload: () => void;
};

export function NotificationScreen(props: Props) {
  const [localKind, setLocal] = useState("");
  const [expanded, expand] = useState(false);
  const kind = props.kind ?? localKind,
    filter = props.filter ?? setLocal;
  const rows = props.items.filter((i) => !kind || i.type === kind);
  const [confirm, ask] = useState(false);
  const colors = usePalette();
  const textStyle = { color: colors.ink };
  const { selected } = props;
  if (selected)
    return (
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          gap: 14,
          width: "100%",
          maxWidth: 740,
          alignSelf: "center",
        }}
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
        <Banner
          title={noticeTitle(selected.type)}
          hint={
            props.openTarget
              ? "Mở nội dung liên quan để xem chi tiết."
              : "Thông báo này không có liên kết khả dụng."
          }
        />
        <Text style={textStyle}>
          {new Date(selected.createdAt).toLocaleString("vi-VN")}
        </Text>
        {!selected.readAt && props.retryRead && (
          <Pill
            label="Thử lại đánh dấu đã đọc"
            run={() => props.select(selected)}
          />
        )}
        {props.openTarget && (
          <Pill active label="Mở nội dung liên quan" run={props.openTarget} />
        )}
      </ScrollView>
    );
  if (props.status !== "ready")
    return <Feedback status={props.status} retry={props.reload} />;
  return (
    <View
      style={{ backgroundColor: colors.paper, flex: 1, padding: 16, gap: 12 }}
    >
      {confirm && (
        <Ask title="Đọc tất cả thông báo?" close={() => ask(false)}>
          <Text style={textStyle}>
            Áp dụng cho toàn bộ tài khoản, kể cả các thông báo ngoài bộ lọc.
          </Text>
          <Pill
            label="Xác nhận đọc tất cả"
            active
            run={() => {
              ask(false);
              props.readAll();
            }}
          />
        </Ask>
      )}
      <FlatList
        contentContainerStyle={{
          width: "100%",
          maxWidth: 780,
          alignSelf: "center",
          gap: 10,
          paddingBottom: 20,
        }}
        ListHeaderComponent={
          <View style={{ gap: 10 }}>
            <Banner
              title="Thông báo"
              hint={props.source === "mock" ? "Dữ liệu mẫu" : undefined}
            />
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              <Pill
                label="Tất cả"
                active={!props.unreadOnly}
                run={() => {
                  filter("");
                  props.setUnreadOnly(false);
                }}
              />
              <Pill
                label="Chưa đọc"
                active={props.unreadOnly}
                run={() => props.setUnreadOnly(true)}
              />
              <Pill label="Làm mới" run={props.reload} />
              <Pill label="Đọc tất cả" run={() => ask(true)} />
            </View>
            <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
              {!!props.filter && (
                <Pill
                  label={expanded ? "Thu gọn bộ lọc" : "Tất cả loại"}
                  run={() => expand(!expanded)}
                />
              )}
              {[
                ...new Set([
                  kind,
                  ...props.items.map((i) => i.type),
                  ...(expanded ? noticeTypes : []),
                ]),
              ]
                .filter(Boolean)
                .map((k) => (
                  <Pill
                    key={k}
                    label={"Lọc · " + noticeTitle(k)}
                    active={k === kind}
                    run={() => filter(k === kind ? "" : k)}
                  />
                ))}
            </View>
          </View>
        }
        data={rows}
        keyExtractor={(item) => item.notificationId}
        ListEmptyComponent={
          <Text style={textStyle}>
            {kind
              ? "Không có thông báo thuộc loại này."
              : props.unreadOnly
                ? "Bạn đã đọc hết thông báo."
                : "Không có thông báo."}
          </Text>
        }
        ListFooterComponent={
          props.more ? (
            <Pressable accessibilityRole="button" onPress={props.loadMore}>
              <Text style={textStyle}>Tải thêm</Text>
            </Pressable>
          ) : undefined
        }
        renderItem={({ item, index }) => (
          <View style={{ gap: 6 }}>
            {(!index ||
              new Date(rows[index - 1].createdAt).toDateString() !==
                new Date(item.createdAt).toDateString()) && (
              <Text style={{ color: colors.muted, fontWeight: "600" }}>
                {new Date(item.createdAt).toLocaleDateString("vi-VN")}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              onPress={() => props.select(item)}
              style={{
                backgroundColor: item.readAt ? colors.card : colors.tint,
                padding: 15,
                borderRadius: 16,
                minHeight: 48,
                justifyContent: "center",
              }}
            >
              <Text style={textStyle}>
                {noticeTitle(item.type)}
                {item.readAt ? "" : " · Chưa đọc"}
              </Text>
              <Text style={textStyle}>
                {new Date(item.createdAt).toLocaleString("vi-VN")}
              </Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}
