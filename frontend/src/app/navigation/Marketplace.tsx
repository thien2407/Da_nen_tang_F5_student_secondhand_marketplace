import { Feedback } from "../../shared/ui/Feedback";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { useStore } from "zustand";
import { useQuery } from "@tanstack/react-query";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useAppState } from "../providers/AppProviders";
import { usePalette } from "../../shared/theme/usePalette";
import type { RootStackParams } from "./routes";
import { appConfig } from "../../core/config/environment";

const money = (price: number) => price.toLocaleString("vi-VN") + " ₫";

export function Home({
  navigation,
}: NativeStackScreenProps<RootStackParams, "Home">) {
  const { filters, browse, session } = useAppState();
  const account = useStore(session, (s) => s.accountId);
  const search = useStore(filters, (s) => s.search);
  const colors = usePalette();
  const query = useQuery({
    queryKey: ["public", "listings", search],
    queryFn: () => browse.search(search),
  });
  return (
    <View style={{ flex: 1, padding: 20, gap: 16 }}>
      {appConfig.source === "mock" && (
        <Text style={{ color: colors.muted }}>Dữ liệu mẫu</Text>
      )}
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate("Account")}
      >
        <Text
          style={{
            color: colors.primary,
            fontWeight: "700",
            paddingVertical: 10,
          }}
        >
          Tài khoản
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() =>
          account ? navigation.navigate("Sell") : navigation.navigate("Account")
        }
      >
        <Text style={{ color: colors.primary, padding: 8, fontWeight: "700" }}>
          Đăng tin và quản lý
        </Text>
      </Pressable>
      <TextInput
        value={search}
        accessibilityLabel="Tìm sản phẩm"
        placeholder="Tìm sản phẩm"
        placeholderTextColor={colors.muted}
        onChangeText={(value) => filters.setState({ search: value })}
        style={{
          color: colors.ink,
          backgroundColor: colors.card,
          padding: 16,
          borderRadius: 14,
        }}
      />
      <FlatList
        contentContainerStyle={{ flexGrow: 1 }}
        ListEmptyComponent={
          <Feedback
            status={
              query.isPaused || query.isError
                ? "error"
                : query.isPending
                  ? "loading"
                  : "empty"
            }
            retry={() => query.refetch()}
          />
        }
        data={query.data}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("Detail", { id: item.id })}
            style={{
              backgroundColor: colors.card,
              borderRadius: 16,
              marginBottom: 12,
              padding: 18,
              gap: 8,
            }}
          >
            <Text
              style={{ color: colors.ink, fontSize: 18, fontWeight: "600" }}
            >
              {item.title}
            </Text>
            <Text style={{ color: colors.primary }}>
              {money(item.priceVnd)}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

export function Detail({
  route,
}: NativeStackScreenProps<RootStackParams, "Detail">) {
  const { browse } = useAppState();
  const colors = usePalette();
  const { id } = route.params;
  const query = useQuery({
    queryKey: ["public", "listing", id],
    queryFn: () => browse.detail(id),
  });
  if (!query.data)
    return (
      <Feedback
        status={query.isError || query.isPaused ? "error" : "loading"}
        retry={() => query.refetch()}
      />
    );
  return (
    <View style={{ padding: 24, gap: 14 }}>
      <Text
        accessibilityRole="header"
        style={{ fontSize: 26, fontWeight: "700", color: colors.ink }}
      >
        {query.data.title}
      </Text>
      <Text style={{ color: colors.primary, fontSize: 20 }}>
        {money(query.data.priceVnd)}
      </Text>
      <Text style={{ color: colors.muted }}>{query.data.description}</Text>
    </View>
  );
}
