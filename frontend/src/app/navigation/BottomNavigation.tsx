import { useAndroidKeyboard } from "../../shared/ui/mobileLayout";
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useStore } from "zustand";
import { useAppState } from "../providers/AppProviders";
import { usePalette } from "../../shared/theme/usePalette";
import { MarketIcon } from "../../shared/components/MarketIcon";
import { type } from "../../shared/theme/typography";
import { chatApi } from "../../features/chat/data/api";
import { chatQueryKey } from "../../features/chat/data/communicationQueries";
import { appConfig } from "../../core/config/environment";
const tabs = [
  ["Home", "Trang chủ", "Home"],
  ["Favorites", "Yêu thích", "Favorite1"],
  ["Sell", "Đăng bán", "AddCircle"],
  ["Chat", "Tin nhắn", "Chat"],
  ["Account", "Cá nhân", "Person"],
] as const;
export type MarketTab = (typeof tabs)[number][0];
export function BottomNavigation({
  active,
  go,
}: {
  active: string;
  go: (tab: MarketTab) => void;
}) {
  const c = usePalette(),
    { api, session } = useAppState(),
    { accountId, sessionId } = useStore(session);
  const inbox = useInfiniteQuery({
    queryKey: [...chatQueryKey(accountId ?? "", sessionId ?? ""), "inbox"],
    enabled: !!accountId && !!sessionId && appConfig.source === "http",
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) => chatApi(api).list(pageParam, signal),
    getNextPageParam: (last) => last.meta.nextCursor ?? undefined,
  });
  const count =
    inbox.data?.pages
      .flatMap((p) => p.data.items)
      .reduce((sum, i) => sum + i.unreadCount, 0) ?? 0;
  if (useAndroidKeyboard() !== null) return null;
  return (
    <SafeAreaView
      edges={["bottom", "left", "right"]}
      style={{
        backgroundColor: c.card,
        borderTopWidth: 1,
        borderColor: c.line,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          maxWidth: 760,
          alignSelf: "center",
          width: "100%",
        }}
      >
        {tabs.map(([name, label, icon]) => {
          const selected = name === active,
            center = name === "Sell";
          return (
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel={label}
              aria-selected={selected}
              accessibilityState={{ selected }}
              key={name}
              onPress={() => go(name)}
              style={{
                flex: 1,
                minHeight: 78,
                alignItems: "center",
                justifyContent: "flex-end",
                paddingVertical: 7,
                gap: 3,
              }}
            >
              <View
                style={{
                  width: center ? 48 : "80%",
                  maxWidth: 64,
                  height: center ? 48 : 34,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 32,
                  backgroundColor: center
                    ? c.primary
                    : selected
                      ? c.tint
                      : undefined,
                }}
              >
                <MarketIcon
                  name={icon}
                  tint={center ? c.onPrimary : selected ? c.primary : c.muted}
                />
                {name === "Chat" && count > 0 && (
                  <Text
                    style={[
                      type.small,
                      {
                        position: "absolute",
                        right: 0,
                        top: 0,
                        paddingHorizontal: 4,
                        borderRadius: 10,
                        backgroundColor: c.alert,
                        color: c.white,
                      },
                    ]}
                  >
                    {count > 99
                      ? "99+"
                      : count + (inbox.hasNextPage ? "+" : "")}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  type.small,
                  {
                    textAlign: "center",
                    color: selected ? c.primary : c.muted,
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </SafeAreaView>
  );
}
