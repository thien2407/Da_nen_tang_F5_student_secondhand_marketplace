import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LaunchScreen } from "../bootstrap/LaunchScreen";
import { Home, Detail } from "./Marketplace";
import type { RootStackParams } from "./routes";

const Stack = createNativeStackNavigator<RootStackParams>();

export function RootNavigator() {
  return (
    <Stack.Navigator initialRouteName="Launch">
      <Stack.Screen
        name="Launch"
        options={{ headerShown: false, title: "Chợ Sinh Viên" }}
      >
        {({ navigation }) => (
          <LaunchScreen onGuest={() => navigation.navigate("Home")} />
        )}
      </Stack.Screen>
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
