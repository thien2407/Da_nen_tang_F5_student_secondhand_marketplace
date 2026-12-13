import {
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
import { galleryFor, rankedPage } from "../../features/catalog/domain/Browse";
import { Heart, Contact } from "./Communication";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { searchHistory } from "../../features/catalog/data/history";
import { Image } from "expo-image";
import { useRef, useState, useEffect, memo, useCallback } from "react";
import {
  useWindowDimensions,
  Modal,
  FlatList,
  ScrollView,
  TextInput,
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

const money = (v: number) => v.toLocaleString("vi-VN") + " ₫";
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
function Options({
  title,
  items,
  value,
  onSelect,
}: {
  title: string;
  items: readonly { id: string; name: string }[];
  value?: string | null;
  onSelect: (id: string) => void;
}) {
  const c = usePalette();
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.muted }}>{title}</Text>
      <ScrollView horizontal contentContainerStyle={{ gap: 6 }}>
        {items.map((i) => (
          <Chip
            key={i.id}
            label={i.name}
            active={i.id === value}
            press={() => onSelect(i.id === value ? "" : i.id)}
          />
        ))}
      </ScrollView>
    </View>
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
  const results = route.name === "Results";
  const { api, browse, filters, session, catalog, scroll, queryClient } =
      useAppState(),
    c = usePalette();
  const aiSession = useStore(session, (s) => s.sessionId);
  const account = useStore(session, (s) => s.accountId);

  const values = useStore(filters, (state) =>
    results ? state : filters.getInitialState(),
  );
  const enter = (patch: Partial<typeof values> = {}) => {
    filters.setState({ ...values, ...patch }, true);
    if (!results) navigation.navigate("Results");
  };
  const [expanded, toggle] = useState(false);
  const [ranked, rank] = useState<{ key: string; area: string }>();
  const appliedKey = JSON.stringify([aiSession, values]);
  if (ranked && ranked.key !== appliedKey) rank(undefined);
  const [term, setTerm] = useState(values.search);
  useEffect(() => {
    const timer = setTimeout(() => setTerm(values.search), 320);
    return () => clearTimeout(timer);
  }, [values.search]);
  const params = {
    q: term.trim() || undefined,
    categoryId: values.categoryId || undefined,
    school: values.school || undefined,
    area: values.area || undefined,
    minPrice: values.minPrice || undefined,
    maxPrice: values.maxPrice || undefined,
    condition: values.condition || undefined,
    sort: values.sort,
    // params
  };
  const preferred = ranked?.key === appliedKey ? ranked.area : undefined;
  const feed = useInfiniteQuery({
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
  const filterKey = JSON.stringify([params, preferred]);
  const history = searchHistory(AsyncStorage, account ?? "guest");
  const recent = useQuery({
    queryKey: ["history", account],
    queryFn: history.list,
  });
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
  const showIntro = !expanded && !active && !exploring;
  const areas: readonly { id: string; name: string }[] =
    lookups.data?.[1] ?? [];
  const category = cats.data?.find((x) => x.id === values.categoryId);
  const reset = () => {
    filters.setState(filters.getInitialState(), true);
    setTerm("");
    if (results) navigation.navigate("Home", undefined, { pop: true });
    toggle(false);
    rank(undefined);
  };
  useEffect(() => {
    if (scroll.key !== filterKey)
      list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [scroll, filterKey]);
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
          location={() => toggle(true)}
          notices={() =>
            account
              ? navigation.navigate("Notices")
              : navigation.navigate("Account")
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
            setTerm(next.search);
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
      {expanded && (cats.isError || lookups.isError) && (
        <Chip
          label="Thử tải lại bộ lọc"
          press={() => {
            cats.refetch();
            lookups.refetch();
          }}
        />
      )}
      {(online === false || feed.isPaused) && (
        <Text style={{ color: c.muted }}>
          Đang ngoại tuyến. Dữ liệu có thể chưa cập nhật.
        </Text>
      )}
      {expanded && (
        <ScrollView
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          style={{ maxHeight: 250 }}
          contentContainerStyle={{ gap: 12 }}
        >
          <Options
            title="Danh mục"
            items={cats.data ?? []}
            value={values.categoryId}
            onSelect={(categoryId) => filters.setState({ categoryId })}
          />
          <Options
            title="Tình trạng"
            items={choices(conditions)}
            value={values.condition}
            onSelect={(condition) => filters.setState({ condition })}
          />
          {(["school", "area"] as const).map((k, i) => (
            <Options
              key={k}
              title={i ? "Khu vực" : "Trường"}
              items={lookups.data?.[i] ?? []}
              value={values[k]}
              onSelect={(v) => filters.setState({ [k]: v })}
            />
          ))}
          <View style={{ flexDirection: "row", gap: 10 }}>
            {(["minPrice", "maxPrice"] as const).map((k, i) => (
              <TextInput
                key={k}
                accessibilityLabel={i ? "Giá tối đa" : "Giá tối thiểu"}
                keyboardType="number-pad"
                style={{
                  flex: 1,
                  padding: 12,
                  color: c.ink,
                  backgroundColor: c.card,
                }}
                value={values[k]}
                placeholder={i ? "Đến (₫)" : "Từ (₫)"}
                placeholderTextColor={c.muted}
                onChangeText={(v) =>
                  filters.setState({ [k]: v.replace(/\D/g, "") })
                }
              />
            ))}
          </View>
          <Options
            title="Sắp xếp"
            items={choices({
              newest: "Mới nhất",
              price_asc: "Giá tăng",
              price_desc: "Giá giảm",
            })}
            value={values.sort}
            onSelect={(sort) => filters.setState({ sort: sort || "newest" })}
          />
          {!!recent.data?.length && (
            <>
              <Options
                title="Tìm gần đây"
                items={recent.data.map(({ query }) => ({
                  id: query,
                  name: query,
                }))}
                onSelect={(search) => filters.setState({ search })}
              />
              <Chip
                label="Xóa lịch sử"
                press={() => history.clear().then(() => recent.refetch())}
              />
            </>
          )}
          <Chip
            label="Xóa bộ lọc"
            press={() => filters.setState(filters.getInitialState(), true)}
          />
        </ScrollView>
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
          style={[type.title, { flex: 1, color: c.ink }]}
        >
          {results
            ? feed.isPending
              ? "Đang tìm…"
              : items.length + " sản phẩm" + (feed.hasNextPage ? " đã tải" : "")
            : "Sản phẩm mới nhất"}
        </Text>
        {(active || exploring) && !expanded && (
          <Chip label="Về trang chủ" press={reset} />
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
          onPress={() => {
            toggle(!expanded);
            list.current?.scrollToOffset({ offset: 0, animated: false });
          }}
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
      edges={["top", "left", "right"]}
      style={{ flex: 1, backgroundColor: c.paper }}
    >
      {results && (
        <BrowseTitle
          title={
            category?.name ??
            (values.search ? "Kết quả tìm kiếm" : "Tất cả sản phẩm")
          }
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
        contentOffset={{
          x: 0,
          y: scroll.key === filterKey ? scroll.offset : 0,
        }}
        onScroll={(event) => {
          scroll.save(filterKey, event.nativeEvent.contentOffset.y);
        }}
        scrollEventThrottle={100}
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
            <Chip label="Thử tải thêm" press={() => feed.fetchNextPage()} />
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
            <View>
              <Feedback status="empty" />
              <Chip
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
                  filters.setState(
                    { ...filters.getInitialState(), search },
                    true,
                  );
                  setTerm(search);
                }}
              />
              <Chip
                label="Xem tất cả tin"
                press={() => {
                  filters.setState(filters.getInitialState(), true);
                  setTerm("");
                }}
              />
            </View>
          ) : (
            <Feedback
              status={
                feed.isError ? "error" : feed.isPending ? "loading" : "empty"
              }
              retry={() => feed.refetch()}
            />
          )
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
              <Heart item={item} compact />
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
  if (unavailable)
    return (
      <View style={{ padding: 24, gap: 16 }}>
        <Text accessibilityRole="alert" style={{ color: c.ink }}>
          {sold ? "Tin đã bán." : "Tin không còn khả dụng."}
        </Text>
        <Chip
          label="Quay lại"
          press={() =>
            navigation.canGoBack()
              ? navigation.goBack()
              : navigation.navigate("Home")
          }
        />
      </View>
    );
  if (!query.data)
    return (
      <Feedback
        status={query.isError ? "error" : "loading"}
        retry={() => query.refetch()}
      />
    );
  const product = query.data;
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }}>
      <Gallery product={product} />
      <Text style={{ fontWeight: "700", fontSize: 23, color: c.ink }}>
        {product.title}
      </Text>
      <Text style={{ fontWeight: "700", color: c.primary }}>
        {money(product.priceVnd)}
      </Text>
      {aiSession && (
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
            const unavailable = listingState(r.data, r.error) === "unavailable";
            if (!unavailable && (r.data || r.isFetching)) return null;
            return (
              <View key={selected[i]}>
                <Text style={{ color: c.ink }}>
                  Tin {i + 1} ·{" "}
                  {unavailable
                    ? (r.error as { code?: string })?.code === "LISTING_SOLD"
                      ? "Đã bán. Hãy chọn lại."
                      : "Tin không còn khả dụng. Hãy chọn lại."
                    : "Chưa kiểm tra được tin."}
                </Text>
                {!unavailable && (
                  <Chip label="Kiểm tra lại" press={() => void r.refetch()} />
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
                {new Date(
                  details.find((r) => r.data?.id === row.id)?.dataUpdatedAt ??
                    0,
                ).toLocaleString()}{" "}
                · {conditions[row.condition ?? ""] ?? "Chưa rõ tình trạng"} ·{" "}
                {categories.data?.find((x) => x.id === row.categoryId)?.name ??
                  "Chưa rõ danh mục"}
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
          {chosen.length >= 2 &&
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
      <Heart item={product} viewed savedAt={query.dataUpdatedAt} />
      {owner !== product.seller?.id && <Contact id={id} />}
      <Text style={{ color: c.ink }}>{product.description}</Text>
      <Text style={{ color: c.muted }}>
        Đang bán ·{" "}
        {categories.data?.find((x) => x.id === product.categoryId)?.name ??
          "Sản phẩm"}{" "}
        · {conditions[product.condition ?? ""] ?? "Chưa rõ tình trạng"}
      </Text>
      {product.seller && product.seller.id !== owner && (
        <Chip
          label="Báo cáo vi phạm"
          press={() => navigation.navigate("Moderation", { page: "C05", id })}
        />
      )}
      {product.seller && (
        <Chip
          label={"Người bán · " + product.seller.publicName}
          press={() =>
            navigation.navigate("Seller", { id: product.seller!.id })
          }
        />
      )}
    </ScrollView>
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
  if (!seller.data || !query.data)
    return (
      <Feedback
        status={seller.isError || query.isError ? "error" : "loading"}
        retry={() => {
          seller.refetch();
          query.refetch();
        }}
      />
    );
  return (
    <FlatList
      contentContainerStyle={{ padding: 16 }}
      data={query.data.pages.flatMap((p) => p.data.items)}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <Text
          style={{
            fontSize: 22,
            color: c.ink,
            fontWeight: "700",
            marginBottom: 16,
          }}
        >
          {seller.data.publicName}
        </Text>
      }
      ListEmptyComponent={<Feedback status="empty" />}
      renderItem={({ item }) => (
        <Tile
          save
          item={item}
          open={(id) => navigation.push("Detail", { id })}
        />
      )}
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetching) void query.fetchNextPage();
      }}
    />
  );
}

export function Gallery({
  product,
}: {
  product: import("../../features/catalog/domain/Browse").Product;
}) {
  const c = usePalette();
  const [chosen, choose] = useState<string>(),
    [zoom, setZoom] = useState(false);
  const photos = galleryFor(product);
  const active = chosen && photos.includes(chosen) ? chosen : photos[0];
  return (
    <>
      {active && (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Xem ảnh lớn"
            onPress={() => setZoom(true)}
          >
            <Image
              source={imageUrl(active)}
              contentFit="contain"
              style={{ width: "100%", height: 280 }}
              accessibilityLabel={product.title}
            />
          </Pressable>
          <ScrollView horizontal>
            {photos.map((photo, i) => (
              <Pressable
                key={photo}
                accessibilityLabel={"Ảnh " + (i + 1)}
                accessibilityRole="button"
                accessibilityState={{ selected: photo === active }}
                onPress={() => choose(photo)}
                style={{
                  marginRight: 8,
                  borderWidth: 2,
                  borderRadius: 8,
                  borderColor: active === photo ? c.primary : c.tint,
                }}
              >
                <Image
                  source={imageUrl(photo)}
                  style={{ width: 60, height: 60, borderRadius: 6 }}
                />
              </Pressable>
            ))}
          </ScrollView>
          <Modal visible={zoom} onRequestClose={() => setZoom(false)}>
            <View
              style={{ flex: 1, paddingVertical: 60, backgroundColor: c.paper }}
            >
              <Image
                source={imageUrl(active)}
                contentFit="contain"
                style={{ flex: 1 }}
              />
              <Chip label="Đóng ảnh" press={() => setZoom(false)} />
            </View>
          </Modal>
        </>
      )}
    </>
  );
}
