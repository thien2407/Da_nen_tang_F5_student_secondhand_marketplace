const test = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const run = (file, stage, env) =>
  spawnSync(process.execPath, [file, stage], {
    env: { ...process.env, ...env },
    encoding: "utf8",
  });
for (const stage of ["staging", "production"]) {
  test(
    stage + " rejects cross-environment builds, mock data and insecure origins",
    () => {
      const file = "frontend/scripts/check-origin.cjs";
      const env = {
        EXPO_PUBLIC_APP_ENV: stage,
        EXPO_PUBLIC_API_ORIGIN: "https://api.example.test",
        EXPO_PUBLIC_DATA_SOURCE: "http",
      };
      assert.equal(run(file, stage, env).status, 0);
      for (const patch of [
        {
          EXPO_PUBLIC_APP_ENV:
            stage === "production" ? "staging" : "production",
        },
        { EXPO_PUBLIC_DATA_SOURCE: "mock" },
        { EXPO_PUBLIC_API_ORIGIN: "http://api.example.test" },
      ])
        assert.notEqual(run(file, stage, { ...env, ...patch }).status, 0);
    },
  );
  test(
    stage + " server rejects demo seeds, missing configuration and non-TLS DB",
    () => {
      const file = "scripts/deploy-check.cjs",
        env = {
          APP_ENV: stage,
          APP_ORIGIN: "https://web.example.test",
          SEED_DEMO: "false",
          JWT_SECRET: require("node:crypto").randomUUID(),
          DATABASE_URL:
            "postgresql://fixture:fixture@db.example.test/test?sslmode=require",
          CLOUDINARY_URL: "cloudinary://fixture:fixture@fixture",
          MAIL_FROM: "test@example.test",
          RESEND_API_KEY: "re_fixture",
        };
      assert.equal(run(file, stage, env).status, 0);
      for (const patch of [
        { SEED_DEMO: "true" },
        { JWT_SECRET: "" },
        { RESEND_API_KEY: "" },
        { CLOUDINARY_URL: "" },
        { DATABASE_URL: env.DATABASE_URL.split("?")[0] },
      ])
        assert.notEqual(run(file, stage, { ...env, ...patch }).status, 0);
    },
  );
}
test("workflow signing checks run before artifact upload", () =>
  assert.equal(run("scripts/check-release.cjs", "", {}).status, 0));
