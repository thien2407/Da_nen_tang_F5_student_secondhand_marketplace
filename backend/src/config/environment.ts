export function serverConfig(env: NodeJS.ProcessEnv) {
  const stage = env.APP_ENV ?? "development";
  if (stage !== "development" && stage !== "staging" && stage !== "production") {
    throw new Error("Invalid APP_ENV");
  }
  if (stage !== "development" && env.SEED_DEMO && env.SEED_DEMO !== "false") {
    throw new Error("Demo seeds are only available in development");
  }
  const port = Number(env.PORT ?? "3000");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer from 1 to 65535");
  }
  return { stage, port };
}
