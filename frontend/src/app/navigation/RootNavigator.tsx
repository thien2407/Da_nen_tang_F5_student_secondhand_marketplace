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

const Stack = createNativeStackNavigator<RootStackParams>();

export function RootNavigator() {
  const { session, api } = useAppState();
  const localOwner = useStore(session, (s) => s.localOwner);
  return (
    <>
      <Live />
      <Stack.Navigator initialRouteName="Launch">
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
