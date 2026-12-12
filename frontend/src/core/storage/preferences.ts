import AsyncStorage from "@react-native-async-storage/async-storage";
import { preferenceKey } from "./preferenceKey";

type Theme = "light" | "dark" | "system";

export const preferences = {
  async readTheme(accountId: string): Promise<Theme> {
    const value = await AsyncStorage.getItem(preferenceKey(accountId));
    return value === "light" || value === "dark" ? value : "system";
  },
  writeTheme(accountId: string, theme: Theme) {
    return AsyncStorage.setItem(preferenceKey(accountId), theme);
  },
};
