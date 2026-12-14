import {ModalFrame} from "../../shared/ui/ModalFrame";
import { marketTime, offlineCaption } from "../../shared/marketFormat";
import {
  TextInput,
  Button,
  Text,
  Modal,
  Platform,
  Pressable,
  View,
  Image,
} from "react-native";

import { Banner, Pill } from "../../shared/ui/Flow";
import {
  Cover,
  FavoritesScreen,
} from "../../features/favorites/presentation/Screen";
import { useRef as useContactLock, useEffect, useMemo, useState } from "react";
import { Action as ContactAction } from "../../features/catalog/presentation/BrowseUI";
import { MarketIcon } from "../../shared/components/MarketIcon";
import { historyHint, viewedHistory } from "./viewed";
import { coverFor } from "../../features/catalog/domain/Browse";
import {
  finalIntent,
  retryFavorite,
  retryFavoriteRead,
  retryDelay,
  transientFavoriteError,
} from "../../features/favorites/data/webRetry";
import { writeFavorite } from "../../features/favorites/data/writeLock";
import {
  savedRows,
  savedAvailability,
} from "../../features/favorites/data/api";

import { useStore } from "zustand";
import { useNavigation, useIsFocused } from "@react-navigation/native";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { randomUUID } from "expo-crypto";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import {
  useQuery,
  useQueryClient,
  useMutationState,
  useMutation,
} from "@tanstack/react-query";
import { useAppState } from "../providers/AppProviders";
import type { RootStackParams } from "./routes";
import { usePalette } from "../../shared/theme/usePalette";
import { appConfig } from "../../core/config/environment";
import { choose, uploadUri } from "../../core/api/photo";
import { chatApi } from "../../features/chat/data/api";
import { ConnectedChat } from "../../features/chat/presentation/ConnectedChat";
import { ConnectedNotifications } from "../../features/notifications/presentation/ConnectedNotifications";
import { notificationsApi } from "../../features/notifications/data/api";
import { ConnectedFavorites } from "../../features/favorites/presentation/ConnectedFavorites";
import { favoriteQueryKey } from "../../features/favorites/data/queries";
import { cacheCover } from "../../features/favorites/data/covers";
import type { Card, Product } from "../../features/catalog/domain/Browse";
import type { FavoriteServerState } from "../../features/favorites/domain/useCases";
import type { PhotoDraft } from "../../features/chat/domain/useCases";
type Nav = NativeStackNavigationProp<RootStackParams>;
function useIdentity() {
  const { session } = useAppState();
  const { accountId, sessionId, localOwner } = useStore(session);
  const { controller } = useMemo(
    () => ({ accountId, sessionId, controller: new AbortController() }),
    [accountId, sessionId],
  );
  useEffect(() => () => controller.abort(), [controller]);
  return { accountId, sessionId, localOwner, signal: controller.signal };
}
function useSaved() {
  const { favorites, api, session } = useAppState();
  const account = useStore(session, (s) => s.accountId ?? s.localOwner) ?? "";
  const cache = useQueryClient();
  const key = favoriteQueryKey(account);
  const sid = useStore(session, (s) => s.sessionId);
  const current = () => {
    const s = session.getState();
    return (s.accountId ?? s.localOwner) === account && s.sessionId === sid;
  };
  const list = useQuery({
    queryKey: key,
    staleTime: 30000,
    enabled: !!account && appConfig.source === "http",
    networkMode: favorites ? "always" : "online",
    retry: (n, e) => !favorites && current() && retryFavoriteRead(n, e),
    retryDelay,
    queryFn: async ({ signal }) => {
      if (favorites) return favorites.store.items(account);
      const byId = new Map<string, FavoriteServerState>();
      let cursor: string | undefined;
      do {
        const { data: page } = await api.get("/favorites/changes", {
          params: { afterRevision: "0", cursor },
          signal,
        });
        const batch: FavoriteServerState[] = page.data.items;
        for (const row of batch) byId.set(row.listingId, row);
        cursor = page.meta.nextCursor;
      } while (cursor && !signal.aborted);
      const cards = new Map(
        (await savedRows(api, signal)).map((r) => [r.listingId, r]),
      );
      const prior =
        cache.getQueryData<Awaited<ReturnType<typeof savedRows>>>(key);
      for (const card of cards.values()) {
        if (card.availability === "SOLD" && !card.snapshot) {
          const previous = prior?.find((r) => r.listingId === card.listingId);
          if (previous?.snapshot && previous.present)
            card.snapshot = previous.snapshot;
        }
      }
      return [...byId.values()]
        .map(
          (r) =>
            cards.get(r.listingId) ?? {
              ...r,
              snapshot: null,
              availability: "UNAVAILABLE",
            },
        )
        .filter((r) => r.availability !== "DELETED");
    },
  });
  const mutationKey = ["favorite-write", account, sid];
  type Change = {
    item: Card;
    present: boolean;
    operationId: string;
    version: number;
  };
  const changes = useMutationState({
    filters: { mutationKey, exact: true },
    select: (m) => ({
      input: m.state.variables as Change | undefined,
      status: m.state.status,
      paused: m.state.isPaused,
      retryable: transientFavoriteError(m.state.error),
      conflict: (m.state.error as { status?: number } | null)?.status === 409,
    }),
  });
  const latest = new Map(changes.map((x) => [x.input?.item.id, x]));
  const pending = [...latest.values()]
    .filter((x) => x.status === "pending")
    .map((x) => ({
      id: x.input?.item.id,
      paused: x.paused,
      present: x.input?.present,
      item: x.input?.item,
    }));
  const mutation = useMutation({
    mutationKey,
    networkMode: favorites ? "always" : "online",
    retry: (n, e) => !favorites && current() && retryFavorite(n, e),
    retryDelay,
    mutationFn: ({ item, present, operationId, version }: Change) => {
      if (!favorites) {
        const queued = cache
          .getMutationCache()
          .findAll({ mutationKey, exact: true })
          .map((entry) => entry.state.variables as Change | undefined);
        if (finalIntent(queued, item.id)?.operationId !== operationId)
          return Promise.resolve();
      }
      return writeFavorite(account, item.id, async () => {
        if (!current()) throw Error("Phiên đã thay đổi");
        if (favorites) {
          await favorites.store.enqueue(
            account,
            operationId,
            item.id,
            present,
            item,
          );
          favorites.coordinator.schedule();
        } else {
          await api.put("/listings/" + item.id + "/favorite", {
            operationId,
            present,
            version,
          });
        }
        if (current()) await cache.invalidateQueries({ queryKey: key });
      });
    },
    onError: async (e) => {
      if (current() && !transientFavoriteError(e))
        await cache.invalidateQueries({ queryKey: key });
    },
  });
  function failure(id: string) {
    const x = latest.get(id);
    if (x?.status !== "error") return;
    return x.conflict
      ? "Đã thay đổi trên thiết bị khác · Kiểm tra lại"
      : "Đồng bộ thất bại · Thử lại";
  }
  function mutate(item: Card) {
    const prev = latest.get(item.id);
    if (
      !current() ||
      (prev?.status === "pending" && (!prev.paused || favorites))
    )
      return;
    if (prev?.status === "pending" && prev.input) {
      mutation.mutate({
        ...prev.input,
        present: !prev.input.present,
        operationId: randomUUID(),
      });
      return;
    }
    if (prev?.conflict) {
      const mutations = cache.getMutationCache();
      for (const entry of mutations.findAll({
        mutationKey,
        exact: true,
        status: "error",
      })) {
        if ((entry.state.variables as Change | undefined)?.item.id === item.id)
          mutations.remove(entry);
      }
      void list.refetch();
      return;
    }
    if (
      prev?.status === "error" &&
      prev.retryable &&
      prev.input &&
      !favorites
    ) {
      mutation.mutate(prev.input);
      return;
    }
    const row = cache
      .getQueryData<typeof list.data>(key)
      ?.find((r) => r.listingId === item.id);
    mutation.mutate({
      item,
      operationId: randomUUID(),
      present: !row?.present,
      version: row && "version" in row ? row.version : 0,
    });
  }
  return { account, list, toggle: { mutate, failure }, pending };
}
export function Heart({
  guest,
  item,
  compact = false,
  viewed = false,
  savedAt,
}: {
  guest?: () => void;
  item: Card | Product;
  compact?: boolean;
  viewed?: boolean;
  savedAt?: number;
}) {
  const { account, list, toggle, pending } = useSaved();
  const writing = pending.find((x) => x.id === item.id);
  const { favorites, queryClient } = useAppState();
  const nav = useNavigation<Nav>();
  const colors = usePalette();
  useEffect(() => {
    if (viewed && account && Platform.OS === "web" && !favorites) {
      void viewedHistory(account, {
        id: item.id,
        title: item.title,
        priceVnd: item.priceVnd,
        description: "description" in item ? item.description : undefined,
        savedAt,
        at: Date.now(),
      })
        .then(() =>
          queryClient.invalidateQueries({ queryKey: ["webViewed", account] }),
        )
        .catch(() => {});
    }
    if (!viewed || !favorites || !account) return;
    const cover = coverFor(item);
    void cacheCover(favorites.store, account, cover)
      .catch(() => undefined)
      .then((cachedUri) =>
        favorites.store.saveViewed(account, { ...item, cachedUri }),
      )
      .then(() =>
        queryClient.invalidateQueries({ queryKey: ["tv2", "viewed", account] }),
      )
      .catch(() => {});
  }, [viewed, favorites, account, item, queryClient, savedAt]);
  if (appConfig.source === "mock") return null;
  const saved =
    writing?.present ??
    list.data?.find((row) => row.listingId === item.id)?.present;
  const queued = list.data?.some(
    (row) =>
      row.listingId === item.id && "status" in row && row.status === "PENDING",
  );
  const icon =
    !queued && compact && !writing && !list.isError && !toggle.failure(item.id);
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={6}
      accessibilityLabel={icon ? (saved ? "♥ Đã lưu" : "♡ Lưu tin") : undefined}
      style={
        compact
          ? {
              backgroundColor: colors.card,
              minHeight: 36,
              minWidth: 36,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
              padding: 5,
            }
          : undefined
      }
      disabled={!!account && (list.isPending || (!!writing && !writing.paused))}
      onPress={(e) => {
        e.stopPropagation();
        if (!account) {
          if (guest) guest();
          else nav.navigate("Account");
        } else if (list.isError) void list.refetch();
        else toggle.mutate(item);
      }}
    >
      {icon ? (
        saved ? (
          <Text style={{ color: colors.alert, fontSize: 19 }}>♥</Text>
        ) : (
          <MarketIcon name="Favorite" tint={colors.primary} />
        )
      ) : (
        <Text style={{ color: colors.primary }}>
          {queued || writing?.paused
            ? saved
              ? "Chờ đồng bộ · Bỏ lưu"
              : "Chờ đồng bộ · Lưu tin"
            : writing
              ? "Đang đồng bộ…"
              : list.isError
                ? "Thử lại"
                : (toggle.failure(item.id) ??
                  (saved ? "♥ Đã lưu" : "♡ Lưu tin"))}
        </Text>
      )}
    </Pressable>
  );
}
function Viewed({ account, online }: { account: string; online: boolean }) {
  const nav = useNavigation<Nav>();
  const colors = usePalette();
  const [term, search] = useState("");
  const [selected, select] = useState("");
  const { api, session, queryClient } = useAppState();
  const focused = useIsFocused();
  const rows = useQuery({
    queryKey: ["webViewed", account, online],
    enabled: focused,
    queryFn: async ({ signal }) => {
      const local = await viewedHistory(account);
      if (
        !online ||
        !local.length ||
        signal.aborted ||
        session.getState().accountId !== account
      )
        return local;
      const availability = await savedAvailability(
        api,
        signal,
        local.map((row) => row.id),
      );
      if (signal.aborted || session.getState().accountId !== account)
        return local;
      const updated = await viewedHistory(account, availability);
      queryClient.setQueryData(["webViewed", account, false], updated);
      return updated;
    },
    networkMode: "always",
    retry: false,
  });
  const phrase = term.trim().normalize("NFC").toLocaleLowerCase("vi");
  const visible = (rows.data ?? []).filter((r) =>
    r.title.normalize("NFC").toLocaleLowerCase("vi").includes(phrase),
  );
  const hint = historyHint(rows.data?.length ?? 0, visible.length, online);
  return (
    <View>
      <Banner title="Đã xem · Bản lưu trên thiết bị" />
      <TextInput
        accessibilityLabel="Tìm tin đã xem"
        placeholder="Tìm tin đã xem"
        placeholderTextColor={colors.muted}
        value={term}
        onChangeText={search}
        style={{
          padding: 12,
          backgroundColor: colors.search,
          color: colors.ink,
          borderRadius: 20,
          marginVertical: 10,
        }}
      />
      {rows.isError && (
        <Button
          title="Không đồng bộ được lịch sử · Thử lại"
          onPress={() => void rows.refetch()}
        />
      )}
      {rows.isPending && (
        <Text style={{ color: colors.muted }}>Đang tải lịch sử…</Text>
      )}
      {rows.isSuccess && !!hint && (
        <View style={{ gap: 10 }}>
          <Banner title={hint} warn={!online} />
          {!!phrase && <Pill label="Xóa tìm kiếm" run={() => search("")} />}
          {online && (
            <Pill
              active
              label="Khám phá sản phẩm"
              run={() => nav.navigate("Home")}
            />
          )}
        </View>
      )}
      {visible.map((row) => (
        <View
          key={row.id}
          style={{
            backgroundColor: colors.card,
            borderRadius: 16,
            padding: 12,
            marginBottom: 10,
          }}
        >
          <Text style={{ color: colors.muted }}>
            Đã xem · {marketTime(row.at)}
          </Text>
          <Button
            title={row.title}
            disabled={!online && (row.sold || row.priceVnd === undefined)}
            onPress={() => {
              if (online) {
                nav.navigate("Detail", { id: row.id });
                return;
              }
              if (selected === row.id) {
                select("");
                return;
              }
              void viewedHistory(account, { touch: row.id })
                .then((next) => {
                  queryClient.setQueryData(["webViewed", account, false], next);
                  select(row.id);
                })
                .catch(() => void rows.refetch());
            }}
          />
          {!online &&
            row.priceVnd !== undefined &&
            !row.sold &&
            selected === row.id && (
              <Text>
                {offlineCaption(row.priceVnd, row.savedAt ?? row.at)}
                {"\n"}
                {row.description}
              </Text>
            )}
        </View>
      ))}
    </View>
  );
}
function SavedCover({ id }: { id: string }) {
  const { api } = useAppState();
  const query = useQuery<Product>({
    queryKey: ["public", "listing", id],
    queryFn: async ({ signal }) =>
      (await api.get("/listings/" + encodeURIComponent(id), { signal })).data
        .data,
    staleTime: 60000,
    retry: false,
  });
  const key = query.data?.id === id ? coverFor(query.data) : undefined;
  return (
    <Cover
      uri={
        key
          ? appConfig.apiOrigin +
            "/api/v1/media/images/" +
            encodeURIComponent(key)
          : undefined
      }
    />
  );
}
export function Favorites() {
  const cache = useQueryClient();
  const { favorites, network } = useAppState();
  const online = useStore(network, (s) => !!s.online);
  const { account, list, toggle, pending } = useSaved();
  const nav = useNavigation<Nav>();
  if (!account)
    return (
      <View style={{ padding: 16, gap: 12 }}>
        <Banner
          title="Đăng nhập để lưu"
          hint="Lưu tin và xem lại sản phẩm bạn quan tâm."
        />
        <Pill
          active
          label="Đăng nhập"
          run={() => nav.navigate("Account", { resume: "Favorites" })}
        />
      </View>
    );
  if (favorites)
    return (
      <ConnectedFavorites
        key={account}
        accountId={account}
        online={online}
        source="local"
        openSold={(id) => nav.navigate("Detail", { id })}
        operationId={randomUUID}
        {...favorites}
      />
    );
  return (
    <FavoritesScreen
      remoteCover={(id) => <SavedCover id={id} />}
      explore={() => nav.navigate("Home")}
      key={account}
      online={online}
      source="local"
      viewed={[]}
      webHistory={<Viewed key={account} account={account} online={online} />}
      imageUrl={(id) =>
        appConfig.apiOrigin + "/api/v1/media/images/" + encodeURIComponent(id)
      }
      items={[
        ...(list.data ?? []),
        ...pending.flatMap((x) =>
          x.present && x.item && !list.data?.some((r) => r.listingId === x.id)
            ? [
                {
                  listingId: x.item.id,
                  present: true,
                  snapshot: x.item,
                  availability: "ACTIVE" as const,
                },
              ]
            : [],
        ),
      ]
        .filter(
          (r) =>
            pending.find((x) => x.id === r.listingId)?.present ?? r.present,
        )
        .map((r) => ({
          ...r,
          snapshot:
            r.snapshot && r.availability === "ACTIVE"
              ? {
                  ...r.snapshot,
                  photoIds: cache.getQueryData<Product>([
                    "public",
                    "listing",
                    r.listingId,
                  ])?.photoIds,
                }
              : r.snapshot,
          status: pending.some((x) => x.id === r.listingId)
            ? "PENDING"
            : "SYNCED",
          error: toggle.failure(r.listingId) ?? null,
          operationId: null,
        }))}
      status={list.isError ? "error" : list.isPending ? "loading" : "ready"}
      onOpen={(id) => nav.navigate("Detail", { id })}
      onToggle={(id) => {
        const row = list.data?.find((r) => r.listingId === id);
        const change = pending.find((x) => x.id === id);
        if (change?.paused && change.item) toggle.mutate(change.item);
        else if (row?.present && !change)
          toggle.mutate(row.snapshot ?? { id, title: "", priceVnd: 0 });
      }}
      onRetry={() => void list.refetch()}
      refresh={() => void list.refetch()}
    />
  );
}
export function Contact({ id }: { id: string }) {
  const { api, queryClient } = useAppState();
  const { accountId, signal } = useIdentity();
  const nav = useNavigation<Nav>();
  const locked = useContactLock(false);
  const online = useStore(useAppState().network, (s) => s.online);
  const open = useMutation({
    onSettled: () => {
      locked.current = false;
    },
    mutationFn: () => chatApi(api).open(id, signal),
    onError: async (error) => {
      if (
        !signal.aborted &&
        [404, 409].includes((error as { status?: number }).status ?? 0)
      ) {
        await queryClient.invalidateQueries({
          queryKey: ["public", "listing", id],
          exact: true,
        });
      }
    },
    onSuccess: (data) => {
      if (!signal.aborted) nav.push("Chat", { id: data.conversationId });
    },
  });
  return (
    <ContactAction
      disabled={online === false || open.isPending}
      label={
        online === false
          ? "Ngoại tuyến"
          : open.isPending
            ? "Đang mở…"
            : open.isError
              ? "Không thể liên hệ · Thử lại"
              : "Nhắn tin cho người bán"
      }
      press={() => {
        if (locked.current || online === false) return;
        if (!accountId) return nav.navigate("Account");
        locked.current = true;
        open.mutate();
      }}
    />
  );
}
async function pickPhoto(camera = false) {
  const photo = await choose(camera);
  return photo
    ? {
        uri: photo.uri,
        mimeType: photo.mimeType ?? photo.file?.type ?? "",
        sizeBytes: photo.fileSize ?? photo.file?.size ?? 0,
      }
    : null;
}
function ChatImage({ id, size }: { id: string; size?: number }) {
  const { api, token } = useAppState();
  const [blob, setBlob] = useState<string>();
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const controller = new AbortController();
    let url: string | undefined;
    void api
      .get("/media/images/" + id, {
        responseType: "blob",
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(data);
        setBlob(url);
      })
      .catch(() => {});
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [id, api]);
  const source =
    Platform.OS === "web"
      ? blob
        ? { uri: blob }
        : undefined
      : {
          uri: appConfig.apiOrigin + "/api/v1/media/images/" + id,
          headers: { Authorization: "Bearer " + token() },
        };
  return (
    <Image
      source={source}
      resizeMode={size ? "cover" : "contain"}
      style={
        size ? { width: size, height: size, borderRadius: 12 } : { flex: 1 }
      }
    />
  );
}
export function Chat({
  route,
}: NativeStackScreenProps<RootStackParams, "Chat">) {
  const { api } = useAppState();
  const { accountId, sessionId, signal } = useIdentity();
  const focused = useIsFocused();
  const [image, show] = useState<string>();
  const nav = useNavigation<Nav>();
  const client = useMemo(() => chatApi(api), [api]);
  const upload = useMemo(
    () =>
      async (
        _owner: string,
        _id: string,
        photo: PhotoDraft,
        scope: AbortSignal,
      ) => {
        const ctx = ImageManipulator.manipulate(photo.uri);
        const rendered = await ctx.renderAsync();
        const jpeg = await rendered.saveAsync({
          format: SaveFormat.JPEG,
          compress: 0.8,
        });
        if (scope.aborted) throw Error("Phiên đã đổi");
        return (await uploadUri(api, jpeg.uri, "CHAT")).id;
      },
    [api],
  );
  if (!accountId || !sessionId) return <Text>Vui lòng đăng nhập lại.</Text>;
  return (
    <View style={{ flex: 1 }}>
      <ConnectedChat
        report={(id) => nav.navigate("Moderation", { page: "C05", id })}
        explore={() => nav.navigate("Home")}
        detail={(id) => nav.navigate("Detail", { id })}
        focused={focused && !image}
        initialConversation={route.params?.id}
        accountId={accountId}
        sessionId={sessionId}
        signal={signal}
        api={client}
        source="remote"
        makeId={randomUUID}
        pickPhoto={pickPhoto}
        upload={upload}
        media={(id, size) => <ChatImage key={id} id={id} size={size} />}
        openPhoto={show}
      />
      {image && (
        <Modal onRequestClose={() => show(undefined)}><ModalFrame>
          <ChatImage key={sessionId + image} id={image} />
          <Button title="Đóng" onPress={() => show(undefined)} />
        </ModalFrame></Modal>
      )}
    </View>
  );
}
export function Notices({
  navigation,
}: NativeStackScreenProps<RootStackParams, "Notices">) {
  const { accountId, sessionId, signal } = useIdentity();
  const { api } = useAppState();
  const client = useMemo(() => notificationsApi(api), [api]);
  if (!accountId || !sessionId) return <Text>Vui lòng đăng nhập lại.</Text>;
  return (
    <ConnectedNotifications
      accountId={accountId}
      session={{ id: sessionId, signal }}
      api={client}
      source="remote"
      navigate={(d) => {
        if (d.screen === "conversation") navigation.push("Chat", { id: d.id });
        else if (d.screen === "report")
          navigation.navigate("Moderation", { page: "H03", id: d.id });
        else if (d.screen === "sellerListing")
          navigation.push("Sell", { listingId: d.id, intent: "notification" });
        else navigation.navigate("Account");
      }}
    />
  );
}
