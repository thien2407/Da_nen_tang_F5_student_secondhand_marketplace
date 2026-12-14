import { useIsFocused } from "@react-navigation/native";
import { Sheet } from "./Sheet";
import { useState, useEffect } from "react";
import {
  Platform,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  View,
} from "react-native";
import { marketQuery } from "../domain/marketQuery";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { RootStackParams } from "../../../app/navigation/routes";
import { useAppState } from "../../../app/providers/AppProviders";
import { usePalette } from "../../../shared/theme/usePalette";
import { type } from "../../../shared/theme/typography";
import { useStore } from "zustand";
import { useQuery } from "@tanstack/react-query";
import { searchHistory } from "../data/history";
import { Action, BrowseTitle, IconButton } from "./BrowseUI";
export function SearchScreen({
  navigation,
}: NativeStackScreenProps<RootStackParams, "Search">) {
  const { filters, session, catalog, browse } = useAppState(),
    account = useStore(session, (s) => s.accountId),
    c = usePalette();
  const focused = useIsFocused();
  const history = searchHistory(AsyncStorage, account ?? "guest");
  const recent = useQuery({
    queryKey: ["history", account],
    queryFn: history.list,
  });
  const [value, set] = useState(filters.getState().search),
    [term, debounce] = useState("");
  useEffect(
    () => navigation.addListener("focus", () => set(filters.getState().search)),
    [navigation, filters],
  );
  const [confirm, ask] = useState(false);
  const [error, fail] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => debounce(value.trim()), 320);
    return () => clearTimeout(id);
  }, [value]);
  const cats = useQuery({
    queryKey: ["categories"],
    queryFn: () => catalog.categories(),
  });
  const matches = useQuery({
    queryKey: ["public", "suggestions", term],
    queryFn: () => browse.search(term),
    enabled: focused && !!term && term === value.trim(),
  });
  const suggestions = term
    ? Array.from(new Set(matches.data?.map((x) => x.title))).slice(0, 6)
    : cats.data?.slice(0, 6).map((x) => x.name);
  function submit(input: string) {
    const search = input.trim();
    if (!search || search.length > 160) return;
    filters.setState({ search });
    void history
      .add(search)
      .then(() => recent.refetch())
      .catch(() => fail(true));
    navigation.navigate(
      "Results",
      Platform.OS === "web" ? marketQuery(filters.getState()) : undefined,
      { pop: true },
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.paper }}>
      <BrowseTitle title="Tìm kiếm" />
      {confirm && (
        <Sheet center title="Xóa lịch sử tìm kiếm?" close={() => ask(false)}>
          <Text style={[type.body, { color: c.muted }]}>
            Các từ khóa gần đây sẽ được xóa khỏi thiết bị này.
          </Text>
          <Action
            label="Xóa lịch sử"
            kind="danger"
            press={() => {
              ask(false);
              void history
                .clear()
                .then(() => recent.refetch())
                .catch(() => fail(true));
            }}
          />
          <Action label="Hủy" kind="plain" press={() => ask(false)} />
        </Sheet>
      )}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          padding: 16,
          gap: 16,
          width: "100%",
          alignSelf: "center",
          maxWidth: 740,
        }}
      >
        <View
          style={{
            backgroundColor: c.search,
            borderRadius: 28,
            minHeight: 56,
            flexDirection: "row",
            alignItems: "center",
            paddingHorizontal: 6,
          }}
        >
          <IconButton
            label="Thực hiện tìm kiếm"
            icon="Search"
            press={() => submit(value)}
          />
          <TextInput
            autoFocus
            maxLength={160}
            accessibilityLabel="Từ khóa tìm kiếm"
            placeholder="Tìm kiếm sản phẩm..."
            placeholderTextColor={c.muted}
            style={[
              type.body,
              { flex: 1, minWidth: 0, color: c.ink, minHeight: 48 },
            ]}
            returnKeyType="search"
            value={value}
            onChangeText={set}
            onSubmitEditing={() => submit(value)}
          />
          {value !== "" && (
            <IconButton symbol="×" label="Xóa từ khóa" press={() => set("")} />
          )}
        </View>
        {error || recent.isError ? (
          <Text style={{ color: c.ink }}>
            Không thể cập nhật lịch sử trên thiết bị.
          </Text>
        ) : null}
        {!!recent.data?.length && (
          <View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
              }}
            >
              <Text style={[type.title, { color: c.ink }]}>
                Tìm kiếm gần đây
              </Text>
              <Action label="Xóa tất cả" kind="plain" press={() => ask(true)} />
            </View>
            {recent.data.map(({ query }) => (
              <View
                key={query}
                style={{ flexDirection: "row", alignItems: "center" }}
              >
                <Pressable
                  accessibilityLabel={query}
                  accessibilityRole="button"
                  onPress={() => submit(query)}
                  style={{ flex: 1, minHeight: 56, justifyContent: "center" }}
                >
                  <Text style={[type.body, { color: c.ink }]}>◷　{query}</Text>
                </Pressable>
                <IconButton
                  label={"Xóa từ khóa " + query}
                  symbol="×"
                  press={() =>
                    void history
                      .remove(query)
                      .then(() => recent.refetch())
                      .catch(() => fail(true))
                  }
                />
              </View>
            ))}
          </View>
        )}
        <Text style={[type.title, { color: c.ink }]}>Gợi ý cho bạn</Text>
        {term === value.trim() && (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            {suggestions?.map((name) => (
              <Pressable
                key={name}
                accessibilityRole="button"
                onPress={() => {
                  if (term) {
                    submit(name);
                    return;
                  }
                  const item = cats.data?.find((x) => x.name === name);
                  if (item) {
                    filters.setState({ categoryId: item.id, search: "" });
                    navigation.navigate(
                      "Results",
                      Platform.OS === "web"
                        ? marketQuery(filters.getState())
                        : undefined,
                      { pop: true },
                    );
                  }
                }}
                style={({ pressed }) => ({
                  width: "47%",
                  minHeight: 50,
                  padding: 12,
                  borderWidth: 1,
                  borderColor: c.line,
                  backgroundColor: pressed ? c.tint : c.card,
                  borderRadius: 12,
                  justifyContent: "center",
                })}
              >
                <Text style={[type.body, { color: c.ink }]}>{name}</Text>
              </Pressable>
            ))}
          </View>
        )}
        {term && matches.isError ? (
          <Action
            kind="soft"
            label="Thử tải lại gợi ý"
            press={() => void matches.refetch()}
          />
        ) : null}
        {!!value.trim() && (
          <Action label="Xem kết quả" press={() => submit(value)} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
