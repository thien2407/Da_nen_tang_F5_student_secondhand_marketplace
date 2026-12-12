import * as SecureStore from "expo-secure-store";
import { openDatabaseAsync } from "expo-sqlite";

const key = "vku.session.refresh";
let opening: ReturnType<typeof openDatabaseAsync> | undefined;

export const nativeStorage = {
  readRefresh: () => SecureStore.getItemAsync(key),
  writeRefresh: (value: string) => SecureStore.setItemAsync(key, value),
  clearRefresh: () => SecureStore.deleteItemAsync(key),
  openDatabase() {
    opening ??= openDatabaseAsync("marketplace.db").catch((err) => {
      opening = undefined;
      throw err;
    });
    return opening;
  },
};
