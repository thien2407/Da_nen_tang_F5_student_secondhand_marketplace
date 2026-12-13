import { useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { Feedback } from "../../../shared/ui/Feedback";
import { usePalette } from "../../../shared/theme/usePalette";
import type { ListingSnapshot } from "../domain/useCases";

type Favorite = {
  blocked?: boolean;
  availability?: string | null;
  listingId: string;
  present: boolean;
  snapshot: ListingSnapshot | null;
  status: "SYNCED" | "PENDING" | "ERROR";
  error: string | null;
  operationId: string | null;
};

type Props = {
  online?: boolean;
  items: readonly Favorite[];
  viewed: readonly ListingSnapshot[];
  status: "loading" | "error" | "ready";
  source: "mock" | "local";
  onOpen: (id: string) => void;
  onToggle: (id: string, present: boolean) => void;
  busyId?: string;
  onAccept?: (id: string) => void;
  onRetry: (id: string) => void;
  refresh: () => void;
};

export function FavoritesScreen({
  online = true,
  items,
  viewed,
  status,
  source,
  onOpen,
  onToggle,
  busyId,
  onAccept,
  onRetry,
  refresh,
}: Props) {
  const colors = usePalette();
  const [tab, setTab] = useState<"favorites" | "viewed">("favorites");
  const [query, setQuery] = useState("");
  const phrase = query.trim().normalize("NFC").toLocaleLowerCase("vi");
  const conflict = items.find(
    (i) => (i.blocked || i.error === "VERSION_CONFLICT") && i.operationId,
  );
  const byListing = new Map(items.map((item) => [item.listingId, item]));
  const rows = (
    tab === "favorites"
      ? items
      : viewed.map((snapshot) => ({
          ...byListing.get(snapshot.id),
          availability:
            snapshot.availability ?? byListing.get(snapshot.id)?.availability,
          listingId: snapshot.id,
          snapshot,
          present: byListing.get(snapshot.id)?.present ?? false,
        }))
  ).filter(
    ({ snapshot }) =>
      !phrase ||
      snapshot?.title.normalize("NFC").toLocaleLowerCase("vi").includes(phrase),
  );
  const textStyle = { color: colors.ink };
  if (status !== "ready") return <Feedback status={status} retry={refresh} />;
  return (
    <View
      style={{
        flex: 1,
        gap: 12,
        paddingHorizontal: 16,
        backgroundColor: colors.paper,
      }}
    >
      {!online && <Text style={textStyle}>Đang ngoại tuyến</Text>}
      {source === "mock" && <Text style={textStyle}>Dữ liệu mẫu</Text>}
      <View style={{ flexDirection: "row", gap: 16 }}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === "favorites" }}
          onPress={() => setTab("favorites")}
        >
          <Text style={textStyle}>Yêu thích</Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: tab === "viewed" }}
          onPress={() => setTab("viewed")}
        >
          <Text style={textStyle}>Đã xem</Text>
        </Pressable>
      </View>
      {conflict && (
        <View style={{ gap: 10 }}>
          <Text accessibilityRole="alert" style={textStyle}>
            Đồng bộ đang chờ bạn xử lý thay đổi ·{" "}
            {conflict.snapshot?.title ?? conflict.listingId}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => onAccept?.(conflict.operationId!)}
          >
            <Text style={{ color: colors.primary }}>
              Giữ trạng thái máy chủ
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => onRetry(conflict.operationId!)}
          >
            <Text style={{ color: colors.primary }}>
              Áp dụng thay đổi của tôi
            </Text>
          </Pressable>
        </View>
      )}
      <TextInput
        placeholder="Tìm trong dữ liệu đã lưu"
        accessibilityLabel="Tìm trong dữ liệu đã lưu"
        value={query}
        onChangeText={setQuery}
        style={{
          ...textStyle,
          borderWidth: 1,
          borderColor: colors.primary,
          padding: 10,
        }}
      />
      <FlatList
        data={rows}
        keyExtractor={(item) => item.listingId}
        ListEmptyComponent={
          <Text style={textStyle}>
            {phrase
              ? "Không tìm thấy tin phù hợp."
              : !online
                ? "Cần kết nối Internet lần đầu để tải dữ liệu."
                : "Chưa có tin trong danh sách."}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={{ minHeight: 58, gap: 6, paddingVertical: 10 }}>
            <Pressable
              accessibilityRole="button"
              disabled={!!item.availability && item.availability !== "ACTIVE"}
              onPress={() => onOpen(item.listingId)}
            >
              <Text style={textStyle}>
                {item.availability === "SOLD"
                  ? item.snapshot
                    ? item.snapshot.title + " · Đã bán"
                    : "Đã bán"
                  : item.availability === "UNAVAILABLE"
                    ? "Tin không còn khả dụng"
                    : (item.snapshot?.title ?? "Tin không còn dữ liệu cục bộ")}
              </Text>
              {item.snapshot && (
                <Text style={textStyle}>
                  {item.snapshot.priceVnd.toLocaleString("vi-VN")} đ
                </Text>
              )}
            </Pressable>
            {"status" in item && item.status !== "SYNCED" && (
              <Text accessibilityLiveRegion="polite" style={textStyle}>
                {item.status === "ERROR" ? "Đồng bộ lỗi" : "Chờ đồng bộ"}
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              disabled={
                busyId === item.listingId ||
                (!item.present && item.availability === "SOLD")
              }
              onPress={() => onToggle(item.listingId, !item.present)}
            >
              <Text style={{ color: colors.primary }}>
                {item.present ? "Bỏ yêu thích" : "Lưu yêu thích"}
              </Text>
            </Pressable>
            {"status" in item &&
              item.status === "ERROR" &&
              !item.blocked &&
              item.error !== "VERSION_CONFLICT" &&
              item.operationId && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onRetry(item.operationId!)}
                >
                  <Text style={{ color: colors.primary }}>Thử lại</Text>
                </Pressable>
              )}
          </View>
        )}
      />
    </View>
  );
}
