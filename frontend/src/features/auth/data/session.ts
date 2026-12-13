import type { AxiosInstance } from "axios";
import type { createAppState } from "../../../app/providers/state";
import type { nativeStorage } from "../../../core/storage/nativeStorage";

type Tokens = { sessionId?: string; accountId: string; accessToken: string; refreshToken?: string };
export function sessionManager(
  api: AxiosInstance,
  state: ReturnType<typeof createAppState>,
  storage: typeof nativeStorage,
) {
  let generation = 0;
  async function stored() {
    const raw = await storage?.readRefresh();
    if (!raw) return null;
    // Older installations stored just the refresh token.
    if (!raw.startsWith("{")) return { refreshToken: raw, accountId: null };
    try {
      const value = JSON.parse(raw);
      if (
        typeof value.refreshToken !== "string" ||
        !value.refreshToken ||
        typeof value.accountId !== "string" ||
        !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(value.accountId)
      )
        return null;
      return {
        accountId: value.accountId as string,
        refreshToken: value.refreshToken as string,
      };
    } catch {
      return null;
    }
  }
  if (!storage) {
    api.defaults.withCredentials = true;
    api.defaults.headers.common["X-Platform"] = "web";
  }
  async function accept(data: Tokens) {
    if (state.session.getState().accountId !== data.accountId) generation++;
    if (storage) {
      if (!data.refreshToken) throw Error("Thiếu phiên đăng nhập.");
      const version = generation;
      await storage.writeRefresh(
        JSON.stringify({
          accountId: data.accountId,
          refreshToken: data.refreshToken,
        }),
      );
      if (version !== generation) throw Error("Phiên đã thay đổi.");
    }
    state.setSession(data.accountId, data.accessToken,data.sessionId);
  }
  async function clear() {
    generation++;
    state.changeAccount(null);
    await storage?.clearRefresh();
  }
  let inFlight: Promise<void> | undefined;
  async function refresh() {
    const start = generation;
    const refreshToken = (await stored())?.refreshToken;
    if (storage && !refreshToken) throw Error("Không có phiên.");
    const { data } = await api.post(
      "/auth/refresh",
      storage ? { refreshToken } : {},
    );
    if (start !== generation) throw Error("Phiên đã thay đổi.");
    await accept(data.data);
  }
  function renew() {
    return (inFlight ??= refresh().finally(() => {
      inFlight = undefined;
    }));
  }
  async function restore() {
    const start = generation;
    const saved = await stored();
    if (start !== generation || state.token() || (storage && !saved)) return;
    try {
      await renew();
    } catch (error) {
      if (start !== generation) return;
      const reason = error as { status?: number; code?: string };
      if (reason.status === 401 || reason.status === 403) {
        await clear();
        return;
      }
      if (reason.code === "NETWORK" && saved?.accountId)
        state.session.setState({ localOwner: saved.accountId });
    }
  }
  api.interceptors.response.use(undefined, async (error) => {
    const config = error.config;
    if (
      error.status !== 401 ||
      !config ||
      config.url?.startsWith("/auth/") ||
      !state.token()
    )
      throw error;
    const previous = config.headers.get("Authorization");
    if (previous !== "Bearer " + state.token()) throw error;
    if (config.retried) {
      await clear();
      throw error;
    }
    config.retried = true;
    try {
      await renew();
    } catch (reason) {
      if ((reason as { status?: number }).status === 401) await clear();
      throw reason;
    }
    // Refresh the session, but sending a prompt or image again needs a new user action.
    if (config.url?.startsWith("/ai/")) throw error;
    return api.request(config);
  });
  return { accept, clear, renew, restore };
}
