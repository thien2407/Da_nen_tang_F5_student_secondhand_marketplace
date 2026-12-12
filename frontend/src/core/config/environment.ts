export function readAppConfig(
  stage = "development",
  origin?: string,
  source = "http",
) {
  if (!["development", "staging", "production"].includes(stage)) {
    throw new Error("Invalid EXPO_PUBLIC_APP_ENV");
  }
  if (source !== "http" && !(stage === "development" && source === "mock")) {
    throw new Error("Invalid EXPO_PUBLIC_DATA_SOURCE for " + stage);
  }
  if (!origin && stage !== "development") throw new Error("An API origin is required");
  const url = new URL(origin ?? "http://localhost:3000");
  if (url.protocol !== "https:" && !(stage === "development" && url.protocol === "http:")) {
    throw new Error("Expected HTTPS outside development");
  }
  if (url.pathname !== "/" || url.username || url.password || url.search || url.hash) {
    throw new Error("Use only the API origin without path or query");
  }
  return { stage, apiOrigin: url.origin, source } as const;
}

export const appConfig = readAppConfig(
  process.env.EXPO_PUBLIC_APP_ENV,
  process.env.EXPO_PUBLIC_API_ORIGIN,
  process.env.EXPO_PUBLIC_DATA_SOURCE,
);
