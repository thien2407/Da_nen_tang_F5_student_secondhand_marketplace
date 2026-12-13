import { useStore } from "zustand";
import { useAppState } from "../providers/AppProviders";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Sell } from "../../features/listings/presentation/Sell";
import { Account } from "../../features/auth/presentation/Account";
import { LaunchScreen } from "../bootstrap/LaunchScreen";
import { Home, Detail, Seller } from "./Marketplace";
import type { RootStackParams } from "./routes";

const Stack = createNativeStackNavigator<RootStackParams>();

export function RootNavigator() {
  const { session } = useAppState();
  const localOwner = useStore(session, (s) => s.localOwner);
  return (
    <Stack.Navigator initialRouteName="Launch">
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
  );
}
