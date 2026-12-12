const { readAppConfig } = require("../src/core/config/environment.ts");
const env = process.env,
  c = readAppConfig(
    env.EXPO_PUBLIC_APP_ENV,
    env.EXPO_PUBLIC_API_ORIGIN,
    env.EXPO_PUBLIC_DATA_SOURCE,
  );
if (
  !["staging", "production"].includes(c.stage) ||
  c.stage !== process.argv[2] ||
  c.source !== "http" ||
  new URL(c.apiOrigin).hostname.endsWith(".invalid")
)
  throw Error("Invalid public build environment");
console.log("Public build configuration checked for", c.stage);
