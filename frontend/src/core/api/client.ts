import { create, isAxiosError, isCancel } from "axios";

export function createApiClient(origin: string, token?: () => string | null) {
  const url = new URL(origin);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.pathname !== "/" ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error("Expected an HTTP origin without path");
  }
  const api = create({
    baseURL: url.origin + "/api/v1",
    timeout: 15000,
    allowAbsoluteUrls: false,
    headers: { Accept: "application/json" },
  });

  api.interceptors.request.use((config) => {
    if (
      typeof window !== "undefined" &&
      window.location?.hostname === "vku-market-web-staging.vercel.app" &&
      url.origin === "https://da-nen-tang-f5-student-secondhand.onrender.com" &&
      /^\/?auth\//.test(config.url ?? "")
    )
      config.baseURL = window.location.origin + "/api/v1";
    if (token) {
      const current = token();
      if (current) config.headers.set("Authorization", "Bearer " + current);
      else config.headers.delete("Authorization");
    }
    return config;
  });

  api.interceptors.response.use(undefined, (err: unknown) => {
    if (!isAxiosError(err) || isCancel(err)) throw err;
    const data = err.response?.data;
    const fallback = err.response ? "HTTP_ERROR" : "NETWORK";
    const normalized = Object.assign(
      new Error(typeof data?.message === "string" ? data.message : fallback),
      {
        code: typeof data?.code === "string" ? data.code : fallback,
        requestId:
          typeof data?.requestId === "string" ? data.requestId : undefined,
        status: err.response?.status,
        timedOut: err.code === "ECONNABORTED" || err.code === "ETIMEDOUT",

        fields: data?.fields,
      },
    );
    Object.defineProperty(normalized, "config", { value: err.config });
    throw normalized;
  });
  return api;
}
