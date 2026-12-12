// Run after building backend. No real credentials or external services needed.
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { parseEnv } = require("node:util");
const { serverConfig } = require("../../backend/dist/config/environment.js");
const template = dir => parseEnv(readFileSync(resolve(__dirname, "../../", dir, ".env.example"), "utf8"));

async function verify() {
  const { readAppConfig } = await import("../../frontend/src/core/config/environment.ts");
  const backend = template("backend");
  const client = template("frontend");
  assert.deepEqual(Object.keys(client).sort(), [
    "EXPO_PUBLIC_API_ORIGIN", "EXPO_PUBLIC_APP_ENV", "EXPO_PUBLIC_DATA_SOURCE",
  ]);
  assert.equal(serverConfig(backend).stage, client.EXPO_PUBLIC_APP_ENV);
  assert.equal(client.EXPO_PUBLIC_API_ORIGIN, "http://localhost:" + serverConfig(backend).port);
  assert.equal(new URL(backend.DATABASE_URL).protocol, "postgresql:");
  for (const stage of ["development", "staging", "production"]) {
    const origin = stage === "development" ? client.EXPO_PUBLIC_API_ORIGIN : "https://" + stage + ".example.invalid";
    const app = readAppConfig(stage, origin, client.EXPO_PUBLIC_DATA_SOURCE);
    assert.equal(app.stage, serverConfig({ ...backend, APP_ENV: stage }).stage);
    if (stage !== "development") {
      assert.throws(() => readAppConfig(stage, origin, "mock"));
      assert.throws(() => readAppConfig(stage, client.EXPO_PUBLIC_API_ORIGIN));
      assert.throws(() => serverConfig({ APP_ENV: stage, SEED_DEMO: "true" }));
    }
    console.log(stage, "OK");
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
