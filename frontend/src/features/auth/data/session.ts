import type { AxiosInstance } from "axios";
import type { createAppState } from "../../../app/providers/state";
import type { nativeStorage } from "../../../core/storage/nativeStorage";

type Tokens = { accountId: string; accessToken: string; refreshToken?: string };
export function sessionManager(
  api: AxiosInstance,
  state: ReturnType<typeof createAppState>,
  storage: typeof nativeStorage,
) {
  let generation = 0;
  if (!storage) {
    api.defaults.withCredentials = true;
    api.defaults.headers.common["X-Platform"] = "web";
  }
  async function accept(data: Tokens) {
    if (storage) {
      if (!data.refreshToken) throw Error("Thiếu phiên đăng nhập.");
      await storage.writeRefresh(data.refreshToken);
    }
    state.setSession(data.accountId, data.accessToken);
  }
  async function clear() {
    generation++;
    state.changeAccount(null);
    await storage?.clearRefresh();
  }
  // session
  return { accept, clear };
}
