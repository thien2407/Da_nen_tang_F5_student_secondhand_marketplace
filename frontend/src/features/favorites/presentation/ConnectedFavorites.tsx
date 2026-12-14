import { ScrollView, Image, Pressable, Text, View } from "react-native";
import { Banner } from "../../../shared/ui/Flow";

import { useEffect, useMemo, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { usePalette } from "../../../shared/theme/usePalette";
import { favoriteSync, type FavoritesRemote } from "../domain/useCases";
import { favoriteQueryKey, useFavoriteQueries } from "../data/queries";
import { createFavoriteLifecycle } from "../data/lifecycle";
import { invalidateCover } from "../data/covers";
import type { sqliteFavorites } from "../data/sqlite";
import { FavoritesScreen } from "./Screen";

type Props = {
  openSold?: (id: string) => void;
  accountId: string;
  coordinator?: ReturnType<typeof createFavoriteLifecycle>;
  online: boolean;
  source: "mock" | "local";
  operationId: () => string;
  store: ReturnType<typeof sqliteFavorites>;
  remote: FavoritesRemote;
  onListingUnavailable?: (listener: (listingId: string) => void) => () => void;
  onResume?: (resume: () => void) => () => void;
};

export function ConnectedFavorites(props: Props) {
  const {
    accountId,
    store,
    online,
    remote,
    operationId,
    source,
    onResume,
    onListingUnavailable,
  } = props;
  const cache = useQueryClient();
  const colors = usePalette();
  const [selected, select] = useState<{
    account: string;
    id: string;
  } | null>(null);
  const [syncError, setSyncError] = useState(false);
  const favoriteSyncRunner = useMemo(
    () => favoriteSync(store, remote),
    [store, remote],
  );
  const fallback = useMemo(
    () =>
      createFavoriteLifecycle({
        run: async (id, signal) => {
          setSyncError(false);
          await favoriteSyncRunner(id, signal);
        },
        nextRetryAt: store.nextRetryAt,
        changed: (id) => {
          void cache.invalidateQueries({ queryKey: favoriteQueryKey(id) });
        },
        failed: () => setSyncError(true),
      }),
    [cache, store, favoriteSyncRunner],
  );
  const lifecycle = props.coordinator ?? fallback;
  function refresh() {
    void items.refetch();
    void viewed.refetch();
    lifecycle.schedule();
  }
  const { items, viewed, toggle, retry, accept } = useFavoriteQueries(
    accountId,
    store,
    operationId,
    lifecycle.schedule,
  );

  useEffect(() => {
    if (props.coordinator) return;
    lifecycle.update(accountId, online);
    return lifecycle.dispose;
  }, [lifecycle, accountId, online, props.coordinator]);
  useEffect(() => onResume?.(lifecycle.resume), [lifecycle, onResume]);

  useEffect(
    () =>
      onListingUnavailable?.((id) => {
        void store
          .removeListingSnapshot(accountId, id)
          .then(async () => {
            select((current) =>
              current?.account === accountId && current.id === id
                ? null
                : current,
            );
            await Promise.all([
              cache.invalidateQueries({
                queryKey: favoriteQueryKey(accountId),
              }),
              cache.invalidateQueries({
                queryKey: ["tv2", "viewed", accountId],
              }),
            ]);
          })
          .catch(() => setSyncError(true));
      }),
    [accountId, cache, onListingUnavailable, store],
  );
  const favorites = items.data ?? [];
  const recent = viewed.data ?? [];
  function find(id: string) {
    const saved = favorites.find((row) => row.listingId === id)?.snapshot;
    const seen = recent.find((row) => row.id === id);
    if (saved?.description === undefined && seen?.description !== undefined)
      return seen;
    return saved ?? seen;
  }
  const [broken, setBroken] = useState<string>();
  const detail = selected?.account === accountId ? find(selected.id) : null;
  if (detail)
    return (
      <ScrollView
        contentContainerStyle={{
          padding: 16,
          gap: 12,
          backgroundColor: colors.paper,
        }}
      >
        <Banner
          title="Bản lưu trên thiết bị"
          warn={!online}
          hint="Giá và tình trạng có thể đã thay đổi."
        />
        <Pressable accessibilityRole="button" onPress={() => select(null)}>
          <Text style={{ color: colors.ink }}>Quay lại</Text>
        </Pressable>
        <Text accessibilityRole="header" style={{ color: colors.ink }}>
          {detail.title}
        </Text>
        <Text style={{ color: colors.ink }}>
          {detail.priceVnd.toLocaleString("vi-VN")} đ
        </Text>
        {detail.cachedUri && broken !== detail.id ? (
          <Image
            onError={() => setBroken(detail.id)}
            source={{ uri: detail.cachedUri }}
            style={{ width: 220, height: 160 }}
          />
        ) : (
          <View style={{ padding: 20 }}>
            <Text style={{ color: colors.ink }}>Ảnh chưa có trên thiết bị</Text>
            {online && (
              <Pressable
                accessibilityRole="button"
                onPress={async () => {
                  try {
                    if (detail.cachedUri) {
                      await invalidateCover(store, accountId, detail.cachedUri);
                      await store.clearMissingCover(
                        accountId,
                        detail.id,
                        detail.cachedUri,
                      );
                    }
                    select(null);
                    setBroken(undefined);
                    refresh();
                  } catch {
                    setSyncError(true);
                  }
                }}
              >
                <Text style={{ color: colors.primary }}>Tải lại ảnh</Text>
              </Pressable>
            )}
          </View>
        )}
        {!!detail.description && (
          <Text style={{ color: colors.ink }}>{detail.description}</Text>
        )}
      </ScrollView>
    );

  return (
    <>
      {(syncError || toggle.isError || retry.isError || accept.isError) && (
        <Text accessibilityRole="alert" style={{ color: colors.ink }}>
          Chưa cập nhật được yêu thích. Vui lòng thử lại.
        </Text>
      )}
      <FavoritesScreen
        online={online}
        source={source}
        busyId={toggle.isPending ? toggle.variables?.listingId : undefined}
        items={favorites}
        viewed={recent}
        status={
          items.isError || viewed.isError
            ? "error"
            : items.isPending || viewed.isPending
              ? "loading"
              : "ready"
        }
        onOpen={(id) => {
          if (
            props.openSold &&
            (favorites.some(
              (r) => r.listingId === id && r.availability === "SOLD",
            ) ||
              recent.some((r) => r.id === id && r.availability === "SOLD"))
          ) {
            props.openSold(id);
            return;
          }
          const item = find(id);
          if (item) {
            select({ account: accountId, id });
            void store
              .saveViewed(accountId, item)
              .then(() => {
                void cache.invalidateQueries({
                  queryKey: ["tv2", "viewed", accountId],
                });
              })
              .catch(() => setSyncError(true));
          }
        }}
        onToggle={(listingId, present) =>
          toggle.mutate({ listingId, present, snapshot: find(listingId) })
        }
        onAccept={(id) => accept.mutate(id)}
        onRetry={(id) => retry.mutate(id)}
        refresh={refresh}
      />
    </>
  );
}
