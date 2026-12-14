import {
  Image,
  useWindowDimensions,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

import { Banner, Pill, Ask } from "../../../shared/ui/Flow";
import { useState } from "react";

import { Feedback } from "../../../shared/ui/Feedback";
import { usePalette } from "../../../shared/theme/usePalette";
import type { ListingSnapshot } from "../domain/useCases";

export function Cover({ uri }: { uri?: string }) {
  const [failed, fail] = useState("");
  const c = usePalette();
  return (
    <View
      style={{
        backgroundColor: c.search,
        borderRadius: 12,
        aspectRatio: 1.38,
        justifyContent: "center",
        alignItems: "center",
        overflow: "hidden",
      }}
    >
      {uri && uri !== failed ? (
        <Image
          source={{ uri }}
          style={{ width: "100%", height: "100%" }}
          onError={() => fail(uri)}
        />
      ) : (
        <Text style={{ color: c.muted }}>Chưa có ảnh</Text>
      )}
    </View>
  );
}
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
  explore?: () => void;
  webHistory?: React.ReactElement;
  remoteCover?: (id: string) => React.ReactNode;
  imageUrl?: (id: string) => string;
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
  explore,
  webHistory,
  remoteCover,
  imageUrl,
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
  const cols = useWindowDimensions().width >= 820 ? 4 : 2;
  const colors = usePalette();
  const [tab, setTab] = useState<"favorites" | "viewed">("favorites");
  const [query, setQuery] = useState("");
  const [manage, setManage] = useState(false),
    [ids, select] = useState<string[]>([]);
  const selected = ids.filter((id) =>
    items.some(
      (i) =>
        i.listingId === id &&
        i.present &&
        i.status === "SYNCED" &&
        busyId !== id,
    ),
  );
  const [ask, confirm] = useState<string[]>([]);
  const [batch, track] = useState<string[]>([]);
  const outstanding = items.filter(
    (i) => batch.includes(i.listingId) && (i.present || i.status !== "SYNCED"),
  );
  const targets = items.filter(
    (i) =>
      ask.includes(i.listingId) &&
      i.present &&
      (i.status !== "PENDING" || (!!webHistory && !online)) &&
      busyId !== i.listingId,
  );
  const phrase = query.trim().normalize("NFC").toLocaleLowerCase("vi");
  const [queue, showQueue] = useState(false);
  const unsynced = items.filter((i) => i.status !== "SYNCED");
  const waiting = items.filter((i) => i.status === "PENDING");
  const conflict = items.find(
    (i) => (i.blocked || i.error === "VERSION_CONFLICT") && i.operationId,
  );
  const byListing = new Map(items.map((item) => [item.listingId, item]));
  const [sort, order] = useState(0);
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
  if (sort)
    rows.sort((a, b) =>
      !a.snapshot
        ? Number(!!b.snapshot)
        : !b.snapshot
          ? -1
          : (sort === 1 ? 1 : -1) * (a.snapshot.priceVnd - b.snapshot.priceVnd),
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
      {!!ask.length && (
        <Ask close={() => confirm([])} title="Bỏ lưu sản phẩm?">
          {targets.map((t) => (
            <Text key={t.listingId} style={textStyle}>
              {t.snapshot?.title ?? "Tin không còn khả dụng"}
            </Text>
          ))}
          <Pill
            active
            label="Xác nhận bỏ lưu"
            disabled={!targets.length}
            run={() => {
              confirm([]);
              track(targets.map((t) => t.listingId));
              select([]);
              targets.forEach((t) => onToggle(t.listingId, false));
            }}
          />
        </Ask>
      )}
      <FlatList
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        key={cols}
        numColumns={cols}
        columnWrapperStyle={{ gap: 10 }}
        contentContainerStyle={{
          paddingVertical: 12,
          gap: 12,
          width: "100%",
          maxWidth: 1040,
          alignSelf: "center",
        }}
        ListHeaderComponent={
          <View style={{ gap: 12 }}>
            <Banner
              title="Sản phẩm bạn quan tâm"
              hint={items.filter((i) => i.present).length + " tin đã lưu"}
            />
            {!online && (
              <Banner
                warn
                title="Đang ngoại tuyến"
                hint="Dữ liệu trên thiết bị có thể chưa cập nhật."
              />
            )}
            {!online && <Pill label="Kiểm tra lại kết nối" run={refresh} />}
            {source === "mock" && <Text style={textStyle}>Dữ liệu mẫu</Text>}
            <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
              <Pill
                label="Yêu thích"
                active={tab === "favorites"}
                run={() => setTab("favorites")}
              />
              <Pill
                label="Đã xem"
                active={tab === "viewed"}
                run={() => {
                  setManage(false);
                  select([]);
                  setTab("viewed");
                }}
              />
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {tab === "favorites" && !!items.length && (
                <Pill
                  label={
                    manage
                      ? "Xong · " + selected.length + " đã chọn"
                      : "Quản lý"
                  }
                  run={() => {
                    setManage(!manage);
                    select([]);
                  }}
                />
              )}
              {rows.length > 1 && (
                <Pill
                  label={
                    ["Thứ tự ban đầu", "Giá tăng dần", "Giá giảm dần"][sort]
                  }
                  run={() => order((sort + 1) % 3)}
                />
              )}
            </View>
            {manage && !!selected.length && (
              <Pill
                label={"Bỏ lưu (" + selected.length + ")"}
                run={() => confirm(selected)}
              />
            )}
            {!!batch.length && (
              <Text accessibilityLiveRegion="polite" style={textStyle}>
                Đã bỏ lưu {batch.length - outstanding.length}/{batch.length} ·
                Chờ {outstanding.filter((i) => i.status === "PENDING").length} ·
                Lỗi {outstanding.filter((i) => i.error).length}
              </Text>
            )}
            {!!waiting.length && online && (
              <Text accessibilityLiveRegion="polite" style={textStyle}>
                Đang chờ phản hồi đồng bộ…
              </Text>
            )}
            {!!waiting.length && (
              <Banner
                title={"Chờ đồng bộ · " + waiting.length}
                hint="Xem hàng đợi để kiểm tra từng tin."
              />
            )}
            {!!unsynced.length && (
              <Pill
                label={queue ? "Thu gọn" : "Xem hàng đợi"}
                run={() => showQueue(!queue)}
              />
            )}
            {queue &&
              unsynced.map((i) => (
                <Text key={i.listingId} style={textStyle}>
                  {i.snapshot?.title ?? "Tin đăng"} ·
                  {i.status === "ERROR"
                    ? "Cần xử lý"
                    : i.present
                      ? "Đang lưu"
                      : "Đang bỏ lưu"}
                </Text>
              ))}
            {conflict && (
              <View style={{ gap: 10 }}>
                <Text accessibilityRole="alert" style={textStyle}>
                  Đồng bộ đang chờ bạn xử lý thay đổi ·
                  {conflict.snapshot?.title ?? conflict.listingId} ·
                  {conflict.present ? "Lưu tin" : "Bỏ lưu"}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  disabled={!onAccept || !online}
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
            {!(webHistory && tab === "viewed") && (
              <TextInput
                placeholderTextColor={colors.muted}
                placeholder="Tìm trong dữ liệu đã lưu"
                accessibilityLabel="Tìm trong dữ liệu đã lưu"
                value={query}
                onChangeText={setQuery}
                style={{
                  ...textStyle,
                  borderWidth: 1,
                  borderColor: colors.line,
                  borderRadius: 22,
                  backgroundColor: colors.card,
                  padding: 12,
                }}
              />
            )}
          </View>
        }
        ListFooterComponent={tab === "viewed" ? webHistory : undefined}
        data={rows}
        keyExtractor={(item) => item.listingId}
        ListEmptyComponent={
          webHistory && tab === "viewed" ? undefined : (
            <View style={{ gap: 12 }}>
              <Text style={textStyle}>
                {phrase
                  ? "Không tìm thấy tin phù hợp."
                  : !online
                    ? "Cần kết nối Internet lần đầu để tải dữ liệu."
                    : "Chưa có tin trong danh sách."}
              </Text>
              <Pill
                label={phrase ? "Xóa tìm kiếm" : "Làm mới"}
                run={phrase ? () => setQuery("") : refresh}
              />
              {online && !phrase && explore && (
                <Pill active label="Khám phá sản phẩm" run={explore} />
              )}
            </View>
          )
        }
        renderItem={({ item }) => (
          <View
            style={{
              width: cols === 4 ? "24%" : "48%",
              gap: 8,
              padding: 10,
              backgroundColor: colors.card,
              borderRadius: 16,
            }}
          >
            {manage && item.present && (
              <Pill
                label={selected.includes(item.listingId) ? "Đã chọn" : "Chọn"}
                disabled={item.status !== "SYNCED" || busyId === item.listingId}
                active={selected.includes(item.listingId)}
                run={() =>
                  select(
                    selected.includes(item.listingId)
                      ? selected.filter((id) => id !== item.listingId)
                      : [...selected, item.listingId],
                  )
                }
              />
            )}
            <Pressable
              accessibilityRole="button"
              disabled={
                !!item.availability &&
                !["ACTIVE", "SOLD"].includes(item.availability)
              }
              onPress={() => onOpen(item.listingId)}
            >
              {remoteCover &&
              online &&
              item.availability === "ACTIVE" &&
              !item.snapshot?.photoIds?.length ? (
                remoteCover(item.listingId)
              ) : (
                <Cover
                  uri={
                    item.snapshot?.cachedUri ??
                    (online && item.snapshot?.photoIds?.[0]
                      ? imageUrl?.(item.snapshot.photoIds[0])
                      : undefined)
                  }
                />
              )}
              <Text style={textStyle}>
                {item.availability === "SOLD"
                  ? item.snapshot
                    ? item.snapshot.title + " · Đã bán"
                    : "Đã bán · " + item.listingId.slice(0, 8)
                  : item.availability === "UNAVAILABLE"
                    ? "Tin không còn khả dụng"
                    : (item.snapshot?.title ?? "Tin không còn dữ liệu cục bộ")}
              </Text>
              {item.snapshot && (
                <Text
                  style={{
                    color: colors.primary,
                    fontWeight: "700",
                    fontSize: 16,
                  }}
                >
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
                (!!webHistory && online && item.status === "PENDING") ||
                busyId === item.listingId ||
                (!item.present && item.availability === "SOLD")
              }
              style={{ minHeight: 44, justifyContent: "center" }}
              onPress={() =>
                item.present
                  ? confirm([item.listingId])
                  : onToggle(item.listingId, true)
              }
            >
              <Text style={{ color: colors.primary }}>
                {webHistory && item.error
                  ? item.error
                  : item.present
                    ? "Bỏ yêu thích"
                    : "Lưu yêu thích"}
              </Text>
            </Pressable>
            {"status" in item &&
              item.status === "ERROR" &&
              !item.blocked &&
              item.error !== "VERSION_CONFLICT" &&
              item.operationId && (
                <Pressable
                  accessibilityRole="button"
                  disabled={!online}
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
