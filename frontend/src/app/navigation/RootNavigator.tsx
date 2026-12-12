import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LaunchScreen } from "../bootstrap/LaunchScreen";

type RootStackParams = { Launch: undefined };
const Stack = createNativeStackNavigator<RootStackParams>();

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Launch" component={LaunchScreen} options={{ title: "Chợ Sinh Viên" }} />
    </Stack.Navigator>
  );
}
