import { viewedHistory } from "../../../app/navigation/viewed";
import { savedAvailability } from "../../favorites/data/api";
import { useStore } from "zustand";
import { useWindowDimensions } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { View, Image } from "react-native";
import { appConfig } from "../../../core/config/environment";
import { useAppState } from "../../../app/providers/AppProviders";
import { type } from "../../../shared/theme/typography";
import { useState } from "react";
import { Text } from "react-native";
import { Action, Input } from "./AccountUI";
import { Sheet } from "../../catalog/presentation/Sheet";
import { usePalette } from "../../../shared/theme/usePalette";
export function School({
  options,
  value,
  select,
}: {
  options: { id: string; name: string }[];
  value: string;
  select: (id: string) => void;
}) {
  const c = usePalette(),
    [open, set] = useState(false),
    [term, search] = useState("");
  const rows = options.filter((o) =>
    o.name.toLowerCase().includes(term.trim().toLowerCase()),
  );
  return (
    <>
      <Action
        label={options.find((o) => o.id === value)?.name ?? "Chọn trường học"}
        onPress={() => {
          search("");
          set(true);
        }}
      />
      {open && (
        <Sheet title="Chọn trường học" close={() => set(false)}>
          <Input
            label="Tìm trường học"
            secure={false}
            value={term}
            onChange={search}
          />
          {!rows.length && (
            <Text style={{ color: c.muted }}>
              Không tìm thấy trường. Bạn có thể để trống và chọn lại sau.
            </Text>
          )}
          {rows.map((o) => (
            <Action
              key={o.id}
              label={(value === o.id ? "✓ " : "") + o.name}
              onPress={() => {
                select(o.id);
                set(false);
              }}
            />
          ))}
          <Action
            label="Để trống"
            onPress={() => {
              select("");
              set(false);
            }}
          />
        </Sheet>
      )}
    </>
  );
}

export function Identity({ id }: { id: string }) {
  const { api } = useAppState(),
    c = usePalette(),
    me = useQuery({
      queryKey: ["accountCard", id],
      queryFn: async () => (await api.get("/me")).data.data,
      staleTime: 0,
      gcTime: 0,
      retry: false,
    });
  const current = me.data?.id === id ? me.data : null;
  return (
    <View
      style={{
        flexDirection: "row",
        gap: 14,
        alignItems: "center",
        padding: 18,
        backgroundColor: c.tint,
        borderRadius: 18,
      }}
    >
      {current?.avatarAssetId ? (
        <Image
          style={{ width: 64, height: 64, borderRadius: 32 }}
          source={{
            uri:
              appConfig.apiOrigin +
              "/api/v1/media/images/" +
              encodeURIComponent(current.avatarAssetId),
          }}
        />
      ) : (
        <View
          style={{
            borderRadius: 32,
            backgroundColor: c.card,
            width: 64,
            height: 64,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={[type.hero, { color: c.primary }]}>
            {Array.from(String(current?.publicName || "•"))[0]}
          </Text>
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[type.title, { color: c.ink }]}>
          {current?.publicName ?? "Tài khoản"}
        </Text>
        {me.isError ? (
          <Action label="Thử tải hồ sơ" onPress={() => void me.refetch()} />
        ) : (
          <Text style={[type.body, { color: c.muted }]}>{current?.email}</Text>
        )}
      </View>
    </View>
  );
}

export function Recent({
  id,
  open,
}: {
  id: string;
  open: (key: string) => void;
}) {
  const { api, network, favorites } = useAppState(),
    online = useStore(network, (s) => s.online),
    c = usePalette(),
    { width, fontScale } = useWindowDimensions();
  const q = useQuery({
    queryKey: ["accountRecent", id, online],
    gcTime: 0,
    networkMode: "always",
    retry: false,
    queryFn: async ({ signal }) => {
      let rows: {
        id: string;
        title: string;
        at?: number;
        sold?: boolean;
        priceVnd?: number;
      }[] = favorites
        ? (await favorites.store.viewed(id)).map((r) => ({
            ...r,
            sold: r.availability === "SOLD",
          }))
        : await viewedHistory(id);
      if (online && rows.length) {
        const states = await savedAvailability(
          api,
          signal,
          rows.map((r) => r.id),
        );
        rows = rows
          .map((r) => ({
            ...r,
            sold: r.sold || states.get(r.id) === "SOLD",
            hidden: states.get(r.id) === "UNAVAILABLE",
          }))
          .filter((r) => !r.hidden);
      }
      return rows;
    },
  });
  if (q.isError)
    return (
      <Action label="Thử tải lại lịch sử" onPress={() => void q.refetch()} />
    );
  return (
    <>
      <Text style={{ color: c.muted }}>
        {q.isPending
          ? "Đang tải…"
          : q.data?.length
            ? "Lịch sử trên thiết bị · 30 ngày"
            : "Chưa có sản phẩm đã xem"}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
        {q.data?.map((r) => (
          <View
            key={r.id}
            style={{
              width: width / fontScale < 390 ? "100%" : "50%",
              padding: 4,
            }}
          >
            <Action
              disabled={!online || r.sold}
              label={[
                r.title,
                r.sold ? "Đã bán" : r.priceVnd?.toLocaleString("vi-VN") + " ₫",
                r.at ? new Date(r.at).toLocaleDateString("vi-VN") : "",
              ]
                .filter(Boolean)
                .join("\n")}
              onPress={() => open(r.id)}
            />
          </View>
        ))}
      </View>
    </>
  );
}
