import { AiAssistantScreen } from "../../features/ai/presentation/AiAssistantScreen";
import { AiCompareScreen } from "../../features/ai/presentation/AiCompareScreen";
import { Chat, Notices, Favorites } from "./Communication";
import { Live } from "../bootstrap/Live";
import { ModerationScreen } from "../../features/moderation/presentation/Screen";
import { pages, validRoute } from "../../features/moderation/domain/useCases";
import { uploadUri } from "../../core/api/photo";
import { useStore } from "zustand";
import { useAppState } from "../providers/AppProviders";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Sell } from "../../features/listings/presentation/Sell";
import { Account } from "../../features/auth/presentation/Account";
import { LaunchScreen } from "../bootstrap/LaunchScreen";
import { Home, Detail, Seller } from "./Marketplace";
import { moderationParams, type RootStackParams } from "./routes";

import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePalette, useAppearance } from "../../shared/theme/usePalette";
import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
const Stack = createNativeStackNavigator<RootStackParams>();

export function RootNavigator() {
  const { session, api } = useAppState();
  const c = usePalette();
  useEffect(() => {
    let changed = false;
    const stop = useAppearance.subscribe(({ mode }) => {
      changed = true;
      void AsyncStorage.setItem("ui.appearance", mode).catch(() => {});
    });
    void AsyncStorage.getItem("ui.appearance")
      .then((mode) => {
        if (!changed && (mode === "dark" || mode === "light"))
          useAppearance.getState().choose(mode);
      })
      .catch(() => {});
    return () => {
      changed = true;
      stop();
    };
  }, []);
  const identity = useStore(session, (s) => s.sessionId);
  const localOwner = useStore(session, (s) => s.localOwner);
  return (
    <>
      <Live />
      <Stack.Navigator
        initialRouteName="Launch"
        screenLayout={({ route, navigation, children }) =>
          ["Home", "Account", "Favorites"].includes(route.name) ? (
            <View style={{ flex: 1 }}>
              <View style={{ flex: 1 }}>{children}</View>
              <SafeAreaView
                edges={["bottom"]}
                style={{ backgroundColor: c.card, flexDirection: "row" }}
              >
                {(["Home", "Favorites", "Account"] as const).map((name) => (
                  <Pressable
                    key={name}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: name === route.name }}
                    style={{
                      flex: 1,
                      minHeight: 50,
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: name === route.name ? c.tint : c.card,
                    }}
                    onPress={() => {
                      if (name !== route.name) navigation.navigate(name);
                    }}
                  >
                    <Text
                      style={{
                        color: name === route.name ? c.primary : c.muted,
                        fontWeight: "600",
                      }}
                    >
                      {
                        {
                          Home: "Trang chủ",
                          Favorites: "Yêu thích",
                          Account: "Tài khoản",
                        }[name]
                      }
                    </Text>
                  </Pressable>
                ))}
              </SafeAreaView>
            </View>
          ) : (
            children
          )
        }
      >
        {identity && (
          <Stack.Group navigationKey={identity}>
            <Stack.Screen
              name="Assistant"
              component={AiAssistantScreen}
              options={{ title: "Trợ lý mua sắm" }}
            />
            <Stack.Screen
              name="Compare"
              component={AiCompareScreen}
              options={{ title: "So sánh" }}
            />
          </Stack.Group>
        )}
        <Stack.Screen
          name="Favorites"
          component={Favorites}
          options={{ title: "Yêu thích" }}
        />
        <Stack.Screen
          name="Chat"
          component={Chat}
          options={{ title: "Tin nhắn" }}
        />
        <Stack.Screen
          name="Notices"
          component={Notices}
          options={{ title: "Thông báo" }}
        />
        <Stack.Screen
          name="Moderation"
          options={({ route }) => ({
            title: validRoute(route.params)
              ? pages[route.params.page]
              : "Chợ Sinh Viên",
          })}
        >
          {({ navigation, route }) => (
            <ModerationScreen
              params={moderationParams(route.params)}
              login={() => navigation.navigate("Account")}
              go={(params) => navigation.push("Moderation", params)}
              upload={async (uri) =>
                (await uploadUri(api, uri, "REPORT_EVIDENCE")).id
              }
            />
          )}
        </Stack.Screen>
        <Stack.Screen
          name="Seller"
          component={Seller}
          options={{ title: "Người bán" }}
        />
        <Stack.Screen
          name="Sell"
          component={Sell}
          options={{ title: "Quản lý tin" }}
        />
        <Stack.Screen
          name="Launch"
          options={{ headerShown: false, title: "Chợ Sinh Viên" }}
        >
          {({ navigation }) => (
            <LaunchScreen
              onDrafts={
                localOwner ? () => navigation.navigate("Sell") : undefined
              }
              onAccount={() => navigation.navigate("Account")}
              onGuest={() => navigation.navigate("Home")}
            />
          )}
        </Stack.Screen>
        <Stack.Screen
          name="Account"
          component={Account}
          options={{ title: "Tài khoản" }}
        />
        <Stack.Screen
          name="Home"
          component={Home}
          options={{ title: "Chợ Sinh Viên" }}
        />
        <Stack.Screen
          name="Detail"
          component={Detail}
          options={{ title: "Chi tiết tin" }}
        />
      </Stack.Navigator>
    </>
  );
}
