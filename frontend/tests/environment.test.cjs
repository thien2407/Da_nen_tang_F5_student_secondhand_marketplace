const { test } = require("node:test");
const assert = require("node:assert/strict");

test("public app configuration exposes only stage, origin and data mode", async () => {
  const { readAppConfig } = await import("../src/core/config/environment.ts");
  assert.deepEqual(readAppConfig(), {
    stage: "development", apiOrigin: "http://localhost:3000", source: "http"
  });
  assert.equal(readAppConfig("development", undefined, "mock").source, "mock");
  for (const stage of ["production", "staging"]) {
    assert.throws(() => readAppConfig(stage));
    assert.throws(() => readAppConfig(stage, "http://example.org"));
    assert.throws(() => readAppConfig(stage, "https://example.org", "mock"));
    assert.equal(readAppConfig(stage, "https://example.org/").apiOrigin, "https://example.org");
  }
  assert.throws(() => readAppConfig("preview"));
  assert.throws(() => readAppConfig("development", "https://example.org/api/v1"));
  assert.throws(() => readAppConfig("development", undefined, "unknown"));
});
