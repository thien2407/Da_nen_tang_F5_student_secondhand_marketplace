import { type } from "../../../shared/theme/typography";
import { usePalette } from "../../../shared/theme/usePalette";
import { MarketIcon } from "../../../shared/components/MarketIcon";
import { View, Text, Pressable } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useStore } from "zustand";
import { useAppState } from "../../../app/providers/AppProviders";
import { notificationsApi } from "../../notifications/data/api";
import { notificationQueryKey } from "../../notifications/data/queries";
import { appConfig } from "../../../core/config/environment";
export function HomeHeader({
  area,
  location,
  notices,
}: {
  area?: string;
  location: () => void;
  notices: () => void;
}) {
  const c = usePalette(),
    { session, api } = useAppState(),
    { accountId, sessionId } = useStore(session);
  const count =
    useQuery({
      queryKey: [
        ...notificationQueryKey(accountId ?? "", sessionId ?? undefined),
        "unread",
      ],
      enabled: !!accountId && !!sessionId && appConfig.source === "http",
      queryFn: ({ signal }) => notificationsApi(api).unreadCount(signal),
    }).data ?? 0;
  return (
    <View style={{ gap: 24 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          minHeight: 48,
        }}
      >
        <MarketIcon name="School" tint={c.primary} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text
            accessibilityRole="header"
            style={[type.title, { color: c.ink }]}
          >
            Chợ Sinh Viên
          </Text>
          <Text style={[type.caption, { color: c.muted }]}>
            Mua thông minh – Sống tiết kiệm
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Thông báo"
          accessibilityHint={count + " thông báo chưa đọc"}
          onPress={notices}
          style={{
            width: 48,
            height: 48,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MarketIcon name="Notifications" tint={c.ink} />
          {count > 0 && (
            <Text
              style={[
                type.small,
                {
                  position: "absolute",
                  top: 1,
                  right: 2,
                  minWidth: 16,
                  paddingHorizontal: 3,
                  borderRadius: 12,
                  textAlign: "center",
                  color: c.white,
                  backgroundColor: c.alert,
                },
              ]}
            >
              {count > 99 ? "99+" : count}
            </Text>
          )}
        </Pressable>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={location}
        style={{
          minHeight: 48,
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
        }}
      >
        <MarketIcon name="School1" tint={c.primary} />
        <Text style={[type.small, { flex: 1, color: c.muted }]}>
          {area ? area + " · Khu vực của bạn" : "Chọn khu vực"}
        </Text>
      </Pressable>
    </View>
  );
}
