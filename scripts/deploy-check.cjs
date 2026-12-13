const assert = require("node:assert/strict"),
  env = process.env,
  stage = process.argv[2];
function check(ok, key) {
  assert(ok, "Missing or invalid " + key);
}
check(
  ["staging", "production"].includes(stage) && env.APP_ENV === stage,
  "APP_ENV",
);
check(!env.SEED_DEMO || env.SEED_DEMO === "false", "SEED_DEMO");
check(
  ["true", "false"].includes(env.EXPO_PUSH_ENABLED ?? "false"),
  "EXPO_PUSH_ENABLED",
);
check(env.JWT_SECRET?.length >= 32, "JWT_SECRET");
function origin(raw) {
  try {
    const u = new URL(raw);
    return (
      u.protocol === "https:" &&
      u.origin === raw &&
      !u.hostname.endsWith(".invalid") &&
      u.hostname !== "localhost"
    );
  } catch {
    return false;
  }
}
check(origin(env.APP_ORIGIN), "APP_ORIGIN");

function pg(raw) {
  try {
    const u = new URL(raw);
    return (
      ["postgres:", "postgresql:"].includes(u.protocol) &&
      ["require", "verify-full"].includes(u.searchParams.get("sslmode")) &&
      !!u.password &&
      !!u.hostname
    );
  } catch {
    return false;
  }
}
check(pg(env.DATABASE_URL), "DATABASE_URL TLS");

check(
  /^cloudinary:\/\/[^:]+:[^@]+@[^/]+/.test(env.CLOUDINARY_URL ?? ""),
  "CLOUDINARY_URL",
);

check(
  env.RESEND_API_KEY?.startsWith("re_") &&
    /^[^@\s]+@[^@\s]+$/.test(env.MAIL_FROM ?? ""),
  "Resend",
);
console.log("Configuration shape checked. No remote resources changed.");
