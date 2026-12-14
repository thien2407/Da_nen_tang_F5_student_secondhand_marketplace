import { marketEdges } from "../../shared/ui/mobileLayout";
import { ShareListing } from "../../features/catalog/presentation/ShareListing";
import { Sheet } from "../../features/catalog/presentation/Sheet";
import { Gallery } from "../../features/catalog/presentation/Gallery";

import {
  DetailFrame,
  CardSection,
} from "../../features/catalog/presentation/DetailFrame";
import { ConnectionError } from "../../features/catalog/presentation/ConnectionError";
import { LookupSheet } from "../../features/catalog/presentation/LookupSheet";
import { GuestPrompt } from "../../features/catalog/presentation/GuestPrompt";
import { SortSheet } from "../../features/catalog/presentation/SortSheet";
import { FilterSheet } from "../../features/catalog/presentation/FilterSheet";
import {
  Action,
  BrowseTitle,
  IconButton,
} from "../../features/catalog/presentation/BrowseUI";
import { marketColumns } from "../../shared/theme/grid";
import { widthLimit } from "../../shared/theme/layout";
import { HomeSkeleton } from "../../features/catalog/presentation/HomeSkeleton";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMarketFonts, type } from "../../shared/theme/typography";
import { MarketIcon } from "../../shared/components/MarketIcon";
import { HomeHeader } from "../../features/catalog/presentation/HomeHeader";
import { HomeSearch } from "../../features/catalog/presentation/HomeSearch";
import { HomeBanner } from "../../features/catalog/presentation/HomeBanner";
import { CategoryGrid } from "../../features/catalog/presentation/CategoryGrid";
import { ProductCard } from "../../features/catalog/presentation/ProductCard";
import { listingState } from "../../features/ai/data/availability";
import { viewedHistory } from "./viewed";
import { toggleComparison } from "./compare";
import { AiSearchBar } from "../../features/ai/presentation/AiSearchBar";
import { rankedPage } from "../../features/catalog/domain/Browse";
import { marketQuery, readMarketQuery } from "../../features/catalog/domain/marketQuery";
import { Heart, Contact } from "./Communication";
import { Image } from "expo-image";
import { useRef, useState, useEffect, memo, useCallback, useMemo } from "react";
import {
  useWindowDimensions,
  Platform,
  FlatList,
  View,
  Text,
  Pressable,
} from "react-native";
import { useStore } from "zustand";
import { useIsFocused } from "@react-navigation/native";
import { useInfiniteQuery, useQueries, useQuery } from "@tanstack/react-query";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAppState } from "../providers/AppProviders";
import { usePalette } from "../../shared/theme/usePalette";
import type { RootStackParams } from "./routes";
import { appConfig } from "../../core/config/environment";
import type { Card } from "../../features/catalog/domain/Browse";
import { Feedback } from "../../shared/ui/Feedback";
import { marketTime, money } from "../../shared/marketFormat";

export { Gallery };
function Chip({
  label,
  active = false,
  press,
}: {
  label: string;
  active?: boolean;
  press: () => void;
}) {
  const c = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={press}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 11,
        borderRadius: 18,
        backgroundColor: active ? c.primary : c.tint,
      }}
    >
      <Text style={{ color: active ? c.onPrimary : c.ink, fontWeight: "600" }}>
        {label}
      </Text>
    </Pressable>
  );
}
function Tile({
  item,
  open,
  save = false,
}: {
  save?: boolean;
  item: Card;
  open: (id: string) => void;
}) {
  const c = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => open(item.id)}
      style={{
        backgroundColor: c.card,
        height: 112,
        marginBottom: 10,
        borderRadius: 16,
        padding: 12,
        flexDirection: "row",
        gap: 16,
      }}
    >
      {item.coverId && (
        <Image
          source={imageUrl(item.coverId)}
          cachePolicy="memory-disk"
          recyclingKey={item.coverId}
          style={{ height: 88, width: 88, borderRadius: 10 }}
          contentFit="cover"
        />
      )}
      <View style={{ flex: 1, justifyContent: "center", gap: 6 }}>
        <Text
          style={{ color: c.ink, fontWeight: "600", fontSize: 17 }}
          numberOfLines={2}
        >
          {item.title}
        </Text>
        <Text style={{ color: c.primary, fontWeight: "700" }}>
          {money(item.priceVnd)}
        </Text>
        {save && <Heart item={item} />}
      </View>
    </Pressable>
  );
}
const conditions: Record<string, string> = {
  NEW: "Mới",
  LIKE_NEW: "Như mới",
  GOOD: "Còn tốt",
  FAIR: "Đã qua sử dụng",
  POOR: "Cần sửa chữa",
};
const choices = (options: Record<string, string>) =>
  Object.entries(options).map(([id, name]) => ({ id, name }));
const imageUrl = (id: string) =>
  appConfig.apiOrigin + "/api/v1/media/images/" + encodeURIComponent(id);
export const MemoTile = memo(Tile);
// helpers
export function Home({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParams, "Home" | "Results">) {
  const visibleFeed = useIsFocused();
  const results = route.name === "Results";
  const { api, browse, filters, session, catalog, queryClient } = useAppState(),
    c = usePalette();
  const aiSession = useStore(session, (s) => s.sessionId);
  const account = useStore(session, (s) => s.accountId);

  const stored = useStore(filters, (state) =>
    results ? state : filters.getInitialState(),
  );
  const webResults = Platform.OS === "web" && results;
  const webValues = useMemo(() => readMarketQuery(route.params), [route.params]);
  const values = webResults ? webValues : stored;
  useEffect(() => {
    if (webResults && visibleFeed) filters.setState(webValues, true);
  }, [filters, webValues, visibleFeed, webResults]);
  const enter = (patch: Partial<typeof values> = {}) => {
    const next = { ...values, ...patch };
    filters.setState(next, true);
    if (webResults) navigation.replaceParams(marketQuery(next));
    else if (!results) navigation.navigate("Results", Platform.OS === "web" ? marketQuery(next) : undefined);
  };
  const [region, locate] = useState(
    route.name === "Results" && route.params?.pickRegion === true,
  );
  const [guest, prompt] = useState(false);
  const [sorting, sortOpen] = useState(false);
  const [expanded, toggle] = useState(false);
  const [ranked, rank] = useState<{ key: string; area: string }>();
  const appliedKey = JSON.stringify([aiSession, values]);
  if (ranked && ranked.key !== appliedKey) rank(undefined);
  const term = values.search;
  const params = {
    q: term.trim() || undefined,
    categoryId: values.categoryId || undefined,
    school: values.school || undefined,
    area: values.area || undefined,
    minPrice: values.minPrice || undefined,
    maxPrice: values.maxPrice || undefined,
    condition: values.condition || undefined,
    sort: values.sort,
  };
  const preferred = ranked?.key === appliedKey ? ranked.area : undefined;
  const feed = useInfiniteQuery({
    enabled: visibleFeed,
    queryKey: ["public", "listings", params, preferred],
    staleTime: 30000,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      rankedPage(browse, { ...params, cursor: pageParam }, preferred),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const items = Array.from(
    new Map(
      feed.data?.pages
        .flatMap((p) => p.items)
        .map((item) => [item.id, item] as const),
    ).values(),
  );
  const refreshFeed = feed.refetch;
  useEffect(
    () =>
      navigation.addListener("focus", () => {
        void refreshFeed();
      }),
    [navigation, refreshFeed],
  );
  const cats = useQuery({
    queryKey: ["categories"],
    queryFn: () => catalog.categories(),
  });
  const lookups = useQuery({
    queryKey: ["public", "lookups"],
    queryFn: async () =>
      Promise.all(
        ["schools", "areas"].map(
          async (path) => (await api.get("/" + path)).data.data.items,
        ),
      ),
  });
  const filterKey = JSON.stringify([account, params, preferred]);
  const open = useCallback(
    (id: string) => navigation.navigate("Detail", { id }),
    [navigation],
  );

  const list = useRef<FlatList<Card>>(null);
  const { width, fontScale } = useWindowDimensions();
  const columns = marketColumns(Math.min(width, widthLimit), fontScale);
  const online = useStore(useAppState().network, (s) => s.online);
  const [fonts, fontError] = useMarketFonts();
  const exploring = results;
  const active = !!(
    values.search.trim() ||
    values.area ||
    values.school ||
    values.condition ||
    values.minPrice ||
    values.maxPrice ||
    values.categoryId ||
    values.sort !== "newest"
  );
  const showIntro = !active && !exploring;
  const areas: readonly { id: string; name: string }[] =
    lookups.data?.[1] ?? [];
  const category = cats.data?.find((x) => x.id === values.categoryId);
  const reset = () => {
    if (results) navigation.navigate("Home", undefined, { pop: true });
    toggle(false);
    rank(undefined);
  };
  const position = useRef({ key: filterKey, y: 0 });
  useEffect(() => {
    if (!visibleFeed) return;
    if (position.current.key !== filterKey)
      position.current = { key: filterKey, y: 0 };
    const offset = position.current.y;
    const frame = requestAnimationFrame(() =>
      list.current?.scrollToOffset({ offset, animated: false }),
    );
    return () => cancelAnimationFrame(frame);
  }, [visibleFeed, filterKey, columns]);
  if (!fonts && !fontError) return <Feedback status="loading" />;
  const summary = [
    values.search ? category?.name : undefined,
    conditions[values.condition],
    areas.find((x) => x.id === values.area)?.name,
    (lookups.data?.[0] as { id: string; name: string }[] | undefined)?.find(
      (x) => x.id === values.school,
    )?.name,
    values.minPrice && "Từ " + money(Number(values.minPrice)),
    values.maxPrice && "Đến " + money(Number(values.maxPrice)),
    values.sort === "price_desc"
      ? "Giá giảm"
      : values.sort === "price_asc"
        ? "Giá tăng"
        : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const header = (
    <View
      style={{
        paddingHorizontal: 8,
        gap: results ? 12 : 24,
        paddingTop: 16,
        paddingBottom: 16,
      }}
    >
      {!results && (
        <HomeHeader
          area={areas.find((x) => x.id === values.area)?.name}
          location={() => locate(true)}
          notices={() =>
            account ? navigation.navigate("Notices") : prompt(true)
          }
        />
      )}
      {(!results || !!values.search) && (
        <HomeSearch
          value={values.search}
          open={() => {
            if (!results) filters.setState(filters.getInitialState(), true);
            navigation.navigate("Search");
          }}
          expanded={expanded}
          filter={() => toggle(!expanded)}
        >
          {!!values.search && (
            <IconButton
              label="Xóa từ khóa"
              symbol="×"
              press={() => enter({ search: "" })}
            />
          )}
          {aiSession && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Trợ lý mua sắm"
              onPress={() => navigation.navigate("Assistant")}
              style={{
                width: 44,
                height: 44,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 23, color: c.primary }}>✦</Text>
            </Pressable>
          )}
        </HomeSearch>
      )}
      {aiSession && values.search.trim() !== "" && (
        <AiSearchBar
          key={aiSession + values.search}
          question={values.search}
          edit={(area) => {
            const next = filters.getState();
            if (webResults) navigation.replaceParams(marketQuery(next));

            rank(
              area
                ? { key: JSON.stringify([aiSession, next]), area }
                : undefined,
            );
            toggle(true);
          }}
        />
      )}

      {appConfig.source === "mock" && (
        <Text style={{ color: c.muted }}>Dữ liệu mẫu</Text>
      )}
      {(online === false || feed.isPaused) && (
        <Text style={{ color: c.muted }}>
          Đang ngoại tuyến. Dữ liệu có thể chưa cập nhật.
        </Text>
      )}

      {!!summary && (
        <Text style={[type.label, { color: c.primary }]}>{summary}</Text>
      )}
      {showIntro && (
        <>
          <HomeBanner explore={() => enter()} />
          {cats.isError && (
            <Chip
              label="Thử tải lại danh mục"
              press={() => void cats.refetch()}
            />
          )}
          <CategoryGrid
            items={cats.data ?? []}
            more={() => navigation.navigate("Categories")}
            select={(categoryId) => enter({ categoryId })}
          />
        </>
      )}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text
          accessibilityRole="header"
          style={[results ? type.body : type.title, { flex: 1, color: c.ink }]}
        >
          {results
            ? feed.isPending
              ? "Đang tìm…"
              : items.length + " sản phẩm" + (feed.hasNextPage ? " đã tải" : "")
            : "Sản phẩm mới nhất"}
        </Text>
        {results && (
          <IconButton label="Về trang chủ" icon="Home" press={reset} />
        )}
        {results && !values.search && (
          <IconButton
            label="Bộ lọc"
            icon="FilterList"
            press={() => toggle(true)}
          />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sắp xếp sản phẩm"
          onPress={() => sortOpen(true)}
          style={{
            minWidth: 44,
            minHeight: 44,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MarketIcon name="Sort" tint={c.ink} />
        </Pressable>
      </View>
    </View>
  );
  return (
    <SafeAreaView
      edges={marketEdges(results)}
      style={{ flex: 1, backgroundColor: c.paper }}
    >
      {results && (
        <BrowseTitle
          title={
            values.search
              ? "Kết quả tìm kiếm"
              : (category?.name ?? "Tất cả sản phẩm")
          }
        >
          {!values.search && (
            <IconButton
              label="Tìm sản phẩm"
              icon="Search"
              press={() => navigation.navigate("Search")}
            />
          )}
        </BrowseTitle>
      )}
      {region && (
        <LookupSheet
          items={areas}
          value={values.area}
          close={() => locate(false)}
          retry={lookups.isError ? () => void lookups.refetch() : undefined}
          choose={(area) => {
            locate(false);
            if (area) enter({ area });
          }}
        />
      )}
      {guest && !account && (
        <GuestPrompt
          close={() => prompt(false)}
          go={(mode) => {
            prompt(false);
            navigation.push("Account", { mode });
          }}
        />
      )}
      {sorting && (
        <SortSheet
          initial={values.sort}
          close={() => sortOpen(false)}
          apply={(sort) => {
            sortOpen(false);
            enter({ sort });
          }}
        />
      )}
      {expanded && (
        <FilterSheet
          initial={values}
          defaults={filters.getInitialState()}
          categories={cats.data ?? []}
          conditions={choices(conditions)}
          schools={lookups.data?.[0] ?? []}
          areas={areas}
          close={() => toggle(false)}
          retry={
            cats.isError || lookups.isError
              ? () => {
                  void cats.refetch();
                  void lookups.refetch();
                }
              : undefined
          }
          apply={(next) => {
            toggle(false);
            enter(next);
          }}
        />
      )}
      <FlatList
        ref={list}
        data={items}
        key={columns}
        numColumns={columns}
        style={{ width: "100%", maxWidth: widthLimit, alignSelf: "center" }}
        initialNumToRender={6}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={header}
        onScroll={(event) => {
          if (visibleFeed)
            position.current = {
              key: filterKey,
              y: Math.max(0, event.nativeEvent.contentOffset.y),
            };
        }}
        scrollEventThrottle={32}
        refreshing={feed.isRefetching}
        onRefresh={() => void feed.refetch()}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (
            feed.hasNextPage &&
            !feed.isFetching &&
            !feed.isFetchNextPageError
          )
            void feed.fetchNextPage();
        }}
        ListFooterComponent={
          feed.isRefetchError &&
          items.length > 0 &&
          !feed.isFetchNextPageError ? (
            <Chip
              label="Không thể làm mới · Thử lại"
              press={() => void feed.refetch()}
            />
          ) : feed.isFetchNextPageError ? (
            <View style={{ gap: 8, padding: 10 }}>
              <Text
                accessibilityRole="alert"
                style={[
                  type.body,
                  {
                    padding: 12,
                    borderRadius: 12,
                    color: c.paper,
                    backgroundColor: c.ink,
                  },
                ]}
              >
                Không thể tải thêm. Nhấn Thử tải thêm bên dưới.
              </Text>
              <Action
                label="Thử tải thêm"
                disabled={feed.isFetching}
                press={() => void feed.fetchNextPage({ cancelRefetch: false })}
              />
            </View>
          ) : feed.isFetchingNextPage ? (
            <Feedback status="loading" />
          ) : undefined
        }
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 8,
          paddingBottom: 20,
        }}
        ListEmptyComponent={
          feed.isPending && !feed.isPaused && online !== false ? (
            <HomeSkeleton count={columns} />
          ) : feed.isPaused || online === false ? (
            <Text style={{ color: c.muted, padding: 16 }}>
              Chưa có dữ liệu. Kết nối lại để tải sản phẩm.
            </Text>
          ) : !feed.isError && !feed.isPending ? (
            <View style={{ padding: 10, gap: 14 }}>
              <MarketIcon name="Search" tint={c.muted} />
              <Text
                accessibilityRole="header"
                style={[type.title, { color: c.ink }]}
              >
                Không tìm thấy sản phẩm
              </Text>
              <Text style={[type.body, { color: c.muted }]}>
                Hãy thử từ khóa khác hoặc thay đổi bộ lọc để tìm sản phẩm phù
                hợp hơn.
              </Text>
              <Action
                label="Tìm kiếm lại"
                press={() => navigation.navigate("Search")}
              />
              <Action
                kind="soft"
                label="Bỏ bộ lọc và tìm lại"
                press={() => {
                  const current = filters.getState(),
                    search = current.search;
                  const defaults = filters.getInitialState();
                  if (
                    term === search &&
                    !preferred &&
                    Object.keys(defaults).every(
                      (k) =>
                        k === "search" ||
                        current[k as keyof typeof current] ===
                          defaults[k as keyof typeof defaults],
                    )
                  ) {
                    void feed.refetch();
                    return;
                  }
                  // The unfiltered query can still be fresh from the previous search.
                  void queryClient.invalidateQueries({
                    queryKey: [
                      "public",
                      "listings",
                      { q: search.trim() || undefined, sort: defaults.sort },
                      undefined,
                    ],
                    exact: true,
                    refetchType: "none",
                  });
                  rank(undefined);
                  enter({ ...filters.getInitialState(), search });
                }}
              />
              <Action
                kind="plain"
                label="Xem tất cả tin"
                press={() => {
                  enter(filters.getInitialState());
                  rank(undefined);
                }}
              />
            </View>
          ) : visibleFeed && feed.isError ? (
            <ConnectionError
              key={feed.errorUpdatedAt}
              retry={() => void feed.refetch()}
            />
          ) : undefined
        }
        renderItem={({ item }) => (
          <View
            style={{ width: (100 / columns + "%") as `${number}%`, padding: 8 }}
          >
            <ProductCard
              item={item}
              open={open}
              photo={item.coverId ? imageUrl(item.coverId) : undefined}
              condition={conditions[item.condition ?? ""]}
              area={
                areas.find((x) => x.id === (item.areaId ?? item.area))?.name
              }
            >
              <Heart item={item} compact guest={() => prompt(true)} />
            </ProductCard>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
export function Detail({
  navigation,
  route,
}: NativeStackScreenProps<RootStackParams, "Detail">) {
  const {
      session,
      browse,
      queryClient,
      catalog: browseCatalog,
    } = useAppState(),
    aiSession = useStore(session, (s) => s.sessionId),
    owner = useStore(session, (s) => s.accountId),
    c = usePalette(),
    { id } = route.params;
  const { api } = useAppState();
  const areas = useQuery({
    queryKey: ["public", "areas"],
    queryFn: async () =>
      (await api.get("/areas")).data.data.items as {
        id: string;
        name: string;
      }[],
  });
  const [guest, ask] = useState(false);
  const connected = useStore(useAppState().network, (s) => s.online) !== false;
  const [sharing, setSharing] = useState(false);
  const [menu, setMenu] = useState(false);
  const comparisonKey = ["comparison", aiSession];
  const focused = useIsFocused();
  const { data: selected } = useQuery({
    queryKey: comparisonKey,
    queryFn: async (): Promise<string[]> => [],
    initialData: [],
    enabled: false,
    staleTime: Infinity,
  });
  const details = useQueries({
    queries: selected.map((listingId) => ({
      queryKey: ["public", "listing", listingId],
      queryFn: () => browse.detail(listingId),
      enabled: focused,
      staleTime: 0,
    })),
  });
  const chosen = details.flatMap((r) =>
    r.data && listingState(r.data, r.error) !== "unavailable" ? [r.data] : [],
  );
  const query = useQuery({
    queryKey: ["public", "listing", id],
    queryFn: () => browse.detail(id),
    enabled: focused && !!id,
    staleTime: 0,
    retry: false,
  });
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => browseCatalog.categories(),
  });
  const sold = (query.error as { code?: string })?.code === "LISTING_SOLD";
  const unavailable =
    (query.error as { status?: number } | null)?.status === 404;
  useEffect(() => {
    if (!unavailable || !owner) return;
    queryClient.setQueryData<string[]>(["comparison", aiSession], (rows) =>
      rows?.filter((x) => x !== id),
    );
    if (typeof indexedDB !== "undefined")
      void viewedHistory(owner, new Map([[id, sold ? "SOLD" : "UNAVAILABLE"]]))
        .then(() =>
          queryClient.invalidateQueries({ queryKey: ["webViewed", owner] }),
        )
        .catch(() => {});
  }, [unavailable, sold, owner, aiSession, id, queryClient]);
  if (unavailable && sold)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
        <BrowseTitle
          fallback={() => navigation.navigate("Home")}
          title="Chi tiết sản phẩm"
        />
        <View
          style={{
            padding: 20,
            alignSelf: "center",
            maxWidth: 540,
            width: "100%",
          }}
        >
          <CardSection title="Tin đã bán.">
            <Text style={[type.body, { color: c.muted }]}>
              Sản phẩm này đã có người mua.
            </Text>
            <Action
              label="Khám phá sản phẩm khác"
              press={() => navigation.navigate("Home")}
            />
          </CardSection>
        </View>
      </SafeAreaView>
    );
  if (!id || unavailable || !query.data || query.isError || query.isPaused)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
        <BrowseTitle
          fallback={() => navigation.navigate("Home")}
          title="Chi tiết sản phẩm"
        />
        <View
          style={{
            padding: 20,
            maxWidth: 540,
            width: "100%",
            alignSelf: "center",
          }}
        >
          {unavailable || !id ? (
            <CardSection title="Tin không còn khả dụng.">
              <Action
                label="Về trang chủ"
                press={() => navigation.navigate("Home")}
              />
            </CardSection>
          ) : (
            <Feedback
              status={query.isError || query.isPaused ? "error" : "loading"}
              retry={() => query.refetch()}
            />
          )}
        </View>
      </SafeAreaView>
    );
  const product = query.data;
  const area = areas.data?.find(
    (x) => x.id === (product.area ?? product.areaId),
  )?.name;
  return (
    <DetailFrame
      fallback={() => navigation.navigate("Home")}
      tools={
        <>
          <IconButton
            label="Chia sẻ tin"
            symbol="↗"
            press={() => setSharing(true)}
          />
          <IconButton
            label="Tùy chọn tin"
            symbol="⋮"
            press={() => setMenu(true)}
          />
        </>
      }
      actions={
        <View
          style={{
            backgroundColor: c.card,
            padding: 12,
            gap: 10,
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Heart
            guest={() => ask(true)}
            compact
            item={product}
            viewed
            savedAt={query.dataUpdatedAt}
          />
          <View style={{ flex: 1 }}>
            {owner && owner === product.seller?.id ? (
              <Action
                label="Chỉnh sửa tin"
                press={() =>
                  navigation.push("Sell", { listingId: id, intent: "edit" })
                }
              />
            ) : owner ? (
              <Contact id={id} />
            ) : (
              <Action label="Nhắn tin cho người bán" press={() => ask(true)} />
            )}
          </View>
        </View>
      }
      media={
        <Gallery
          key={id}
          product={product}
          overlay={<Heart guest={() => ask(true)} compact item={product} />}
        />
      }
      summary={
        <CardSection>
          <Text
            accessibilityRole="header"
            style={[type.title, { color: c.ink }]}
          >
            {product.title}
          </Text>
          <Text style={[type.hero, { color: c.primary }]}>
            {money(product.priceVnd)}
          </Text>
          <Text style={[type.body, { color: c.ink }]}>
            Đang bán ·{" "}
            {conditions[product.condition ?? ""] ?? "Chưa rõ tình trạng"}
          </Text>
          <Text style={[type.body, { color: c.muted }]}>
            {[
              categories.data?.find((x) => x.id === product.categoryId)?.name ??
                "Sản phẩm",
              area,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        </CardSection>
      }
    >
      <CardSection title="Mô tả sản phẩm">
        <Text style={[type.body, { color: c.ink }]}>
          {product.description || "Chưa có mô tả."}
        </Text>
      </CardSection>
      {product.seller && (
        <CardSection title="Người bán">
          <Chip
            label={"Người bán · " + product.seller.publicName}
            press={() => navigation.push("Seller", { id: product.seller!.id })}
          />
        </CardSection>
      )}{" "}
      {aiSession && (
        <CardSection title="Trợ lý và so sánh">
          {connected && (
            <Chip
              label="Hỏi trợ lý về tin này"
              press={() => navigation.push("Assistant", { id })}
            />
          )}
          {aiSession && (
            <View>
              {selected.length < 3 && !selected.includes(id) && (
                <Chip
                  label="Thêm vào so sánh"
                  press={() =>
                    queryClient.setQueryData(
                      comparisonKey,
                      toggleComparison(selected, id),
                    )
                  }
                />
              )}
              {details.map((r, i) => {
                const unavailable =
                  listingState(r.data, r.error) === "unavailable";
                if (!unavailable && (r.data || r.isFetching)) return null;
                return (
                  <View key={selected[i]}>
                    <Text style={{ color: c.ink }}>
                      Tin {i + 1} ·{" "}
                      {unavailable
                        ? (r.error as { code?: string })?.code ===
                          "LISTING_SOLD"
                          ? "Đã bán. Hãy chọn lại."
                          : "Tin không còn khả dụng. Hãy chọn lại."
                        : "Chưa kiểm tra được tin."}
                    </Text>
                    {!unavailable && (
                      <Chip
                        label="Kiểm tra lại"
                        press={() => void r.refetch()}
                      />
                    )}
                    <Chip
                      label={"Bỏ tin " + (i + 1)}
                      press={() =>
                        queryClient.setQueryData(
                          comparisonKey,
                          toggleComparison(selected, selected[i]),
                        )
                      }
                    />
                  </View>
                );
              })}
              {chosen.length > 0 && (
                <Text style={{ color: c.ink }}>
                  So sánh ·{" "}
                  {details.some((r) => r.isPaused || r.isError)
                    ? "Bản lưu"
                    : details.some((r) => r.isFetching)
                      ? "Đang cập nhật"
                      : "Thông tin mới nhất"}{" "}
                  ({chosen.length}/3)
                </Text>
              )}
              {chosen.map((row) => (
                <View key={row.id}>
                  <Text style={{ color: c.ink }}>
                    {row.title} · {money(row.priceVnd)} ·{" "}
                    {marketTime(
                      details.find((r) => r.data?.id === row.id)
                        ?.dataUpdatedAt ?? 0,
                    )}{" "}
                    · {conditions[row.condition ?? ""] ?? "Chưa rõ tình trạng"}{" "}
                    ·{" "}
                    {categories.data?.find((x) => x.id === row.categoryId)
                      ?.name ?? "Chưa rõ danh mục"}
                  </Text>
                  {row.id !== id && (
                    <Chip
                      label={"Xem tin · " + row.title}
                      press={() => navigation.push("Detail", { id: row.id })}
                    />
                  )}
                  <Chip
                    label={"Bỏ · " + row.title}
                    press={() =>
                      queryClient.setQueryData(
                        comparisonKey,
                        toggleComparison(selected, row.id),
                      )
                    }
                  />
                </View>
              ))}
              {connected &&
                chosen.length >= 2 &&
                chosen.length === selected.length &&
                details.every(
                  (r) => !r.isError && !r.isFetching && !r.isPaused,
                ) && (
                  <Chip
                    label="Nhận xét thêm bằng AI"
                    press={() =>
                      navigation.push("Compare", {
                        ids: chosen.map((row) => row.id),
                      })
                    }
                  />
                )}
            </View>
          )}
        </CardSection>
      )}
      {guest && (
        <GuestPrompt
          close={() => ask(false)}
          go={(mode) => {
            ask(false);
            navigation.push("Account", { mode });
          }}
        />
      )}
      {sharing && (
        <ShareListing product={product} close={() => setSharing(false)} />
      )}
      {menu && (
        <Sheet title="Tùy chọn tin" close={() => setMenu(false)}>
          <Text style={[type.label, { color: c.ink }]}>{product.title}</Text>
          {product.seller && product.seller.id !== owner && (
            <Chip
              label="Báo cáo vi phạm"
              press={() => {
                setMenu(false);
                if (!owner) return ask(true);
                navigation.navigate("Moderation", { page: "C05", id });
              }}
            />
          )}
          <Action
            kind="plain"
            label="Đóng tùy chọn"
            press={() => setMenu(false)}
          />
        </Sheet>
      )}
    </DetailFrame>
  );
}
export function Seller({
  route,
  navigation,
}: NativeStackScreenProps<RootStackParams, "Seller">) {
  const { api } = useAppState(),
    { id } = route.params,
    c = usePalette();
  const seller = useQuery({
    queryKey: ["public", "seller", id],
    queryFn: async () =>
      (await api.get("/users/" + encodeURIComponent(id))).data.data,
  });
  const query = useInfiniteQuery({
    queryKey: ["public", "inventory", id],
    initialPageParam: undefined as string | undefined,
    queryFn: async ({ pageParam }) =>
      (
        await api.get("/users/" + encodeURIComponent(id) + "/listings", {
          params: { cursor: pageParam },
        })
      ).data,
    getNextPageParam: (p) => p.meta.nextCursor ?? undefined,
  });
  const { width, fontScale } = useWindowDimensions(),
    cols = marketColumns(Math.min(width, widthLimit), fontScale);
  const rows = (query.data?.pages.flatMap((p) => p.data.items) ?? []) as Card[];
  const [info, setInfo] = useState(false);
  const name = String(seller.data?.publicName || "Người bán");
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <BrowseTitle
        fallback={() => navigation.navigate("Home")}
        title="Người bán"
      >
        <IconButton
          label="Tùy chọn người bán"
          symbol="⋮"
          press={() => setInfo(true)}
        />
      </BrowseTitle>
      {info && (
        <Sheet title="Thông tin công khai" close={() => setInfo(false)}>
          <Text style={[type.body, { color: c.ink }]}>
            Trang này chỉ hiển thị tên công khai và tin đang bán. Mở một tin để
            liên hệ hoặc báo cáo vi phạm.
          </Text>
          <Action label="Đã hiểu" press={() => setInfo(false)} />
        </Sheet>
      )}
      {!seller.data || !query.data || seller.isError ? (
        <Feedback
          status={seller.isError || query.isError ? "error" : "loading"}
          retry={() => {
            seller.refetch();
            query.refetch();
          }}
        />
      ) : (
        <FlatList
          contentContainerStyle={{
            padding: 16,
            gap: 12,
            width: "100%",
            maxWidth: widthLimit,
            alignSelf: "center",
          }}
          key={cols}
          numColumns={cols}
          data={Array.from(
            new Map(rows.map((item) => [item.id, item])).values(),
          )}
          ListFooterComponent={
            query.isFetchNextPageError ? (
              <Action
                label="Thử tải thêm"
                press={() => void query.fetchNextPage()}
              />
            ) : undefined
          }
          keyExtractor={(item) => item.id}
          ListHeaderComponent={
            <CardSection>
              <View
                style={{
                  backgroundColor: c.primary,
                  borderRadius: 30,
                  width: 56,
                  minHeight: 56,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text style={[type.hero, { color: "white" }]}>
                  {Array.from(name)[0]}
                </Text>
              </View>
              <Text style={[type.title, { color: c.ink }]}>{name}</Text>
              <Text style={[type.label, { color: c.muted }]}>Tin đang bán</Text>
            </CardSection>
          }
          ListEmptyComponent={<Feedback status="empty" />}
          renderItem={({ item }) => (
            <View
              style={{ width: (100 / cols + "%") as `${number}%`, padding: 4 }}
            >
              <ProductCard
                item={item}
                photo={item.coverId ? imageUrl(item.coverId) : undefined}
                condition={conditions[item.condition ?? ""]}
                open={(id) => navigation.push("Detail", { id })}
              >
                <Heart compact item={item} />
              </ProductCard>
            </View>
          )}
          onEndReached={() => {
            if (query.hasNextPage && !query.isFetching)
              void query.fetchNextPage();
          }}
        />
      )}
    </SafeAreaView>
  );
}
