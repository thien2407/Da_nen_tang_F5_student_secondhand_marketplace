import { tabForm } from "../../shared/ui/mobileLayout";
import { MobileFrame } from "./MobileFrame";
import { Intro } from "../bootstrap/Intro";
import { GuestPrompt } from "../../features/catalog/presentation/GuestPrompt";

import { SearchScreen } from "../../features/catalog/presentation/SearchScreen";
import { Categories } from "../../features/catalog/presentation/Categories";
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

import { Home, Detail, Seller } from "./Marketplace";
import { moderationParams, type RootStackParams } from "./routes";

import { View } from "react-native";
import { BottomNavigation } from "./BottomNavigation";
import { useAppearance } from "../../shared/theme/usePalette";
import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
const Stack = createNativeStackNavigator<RootStackParams>();

export function RootNavigator() {
  const { session, api } = useAppState();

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
  const [target, setTarget] = useState<"Sell" | "Chat" | "Favorites">();
  const [guestRoute, prompt] = useState<string>();
  const identity = useStore(session, (s) => s.sessionId);
  const localOwner = useStore(session, (s) => s.localOwner);
  return (
    <>
      <Live />
      <Stack.Navigator
        initialRouteName="Launch"
        screenLayout={({ route, navigation, children }) =>
          ["Home", "Account", "Favorites"].includes(route.name) ||
          (route.name === "Chat" && !route.params?.id) ||
          (route.name === "Sell" && !route.params?.listingId) ? (
            <View style={{ flex: 1 }}>
              {tabForm(route.name) ? (
                <MobileFrame tabs>{children}</MobileFrame>
              ) : (
                <View style={{ flex: 1 }}>{children}</View>
              )}
              {!identity && guestRoute === route.key && (
                <GuestPrompt
                  close={() => prompt(undefined)}
                  go={(mode) => {
                    prompt(undefined);
                    navigation.push("Account", { mode, resume: target });
                  }}
                />
              )}
              <BottomNavigation
                active={route.name}
                go={(name) => {
                  if (name === route.name) return;
                  if (
                    (name === "Chat" && !identity) ||
                    ((name === "Sell" || name === "Favorites") &&
                      !identity &&
                      !localOwner)
                  ) {
                    setTarget(name);
                    return prompt(route.key);
                  }
                  if (name !== route.name)
                    navigation.navigate(name, undefined, { pop: true });
                }}
              />
            </View>
          ) : route.name === "Search" ? (
            <MobileFrame tabs>{children}</MobileFrame>
          ) : [
              "Assistant",
              "Chat",
              "Compare",
              "Notices",
              "Moderation",
              "Sell",
            ].includes(route.name) ? (
            <MobileFrame editListing={route.name === "Sell"}>
              {children}
            </MobileFrame>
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
              notices={() => navigation.navigate("Notices")}
              market={() => navigation.navigate("Home")}
              back={() =>
                navigation.canGoBack()
                  ? navigation.goBack()
                  : navigation.navigate("Home")
              }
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
          options={{ headerShown: false, title: "Người bán" }}
        />
        <Stack.Screen
          name="Sell"
          component={Sell}
          options={{ title: "Chợ Sinh Viên", headerShown: false }}
        />
        <Stack.Screen
          name="Launch"
          options={{ headerShown: false, title: "Chợ Sinh Viên" }}
        >
          {({ navigation }) => (
            <Intro
              signed={!!identity}
              onDrafts={
                localOwner ? () => navigation.navigate("Sell") : undefined
              }
              onAccount={() => navigation.navigate("Account")}
              onGuest={() => navigation.replace("Home")}
            />
          )}
        </Stack.Screen>
        <Stack.Screen
          name="Account"
          component={Account}
          options={{ title: "Tài khoản" }}
        />
        <Stack.Screen
          name="Search"
          navigationKey={identity ?? "guest"}
          component={SearchScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Results"
          navigationKey={identity ?? "guest"}
          component={Home}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Categories"
          component={Categories}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Home"
          component={Home}
          options={{ title: "Chợ Sinh Viên", headerShown: false }}
        />
        <Stack.Screen
          name="Detail"
          component={Detail}
          options={{ headerShown: false, title: "Chi tiết tin" }}
        />
      </Stack.Navigator>
    </>
  );
}
