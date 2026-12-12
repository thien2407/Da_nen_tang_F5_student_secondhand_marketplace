const { test } = require("node:test");
const assert = require("node:assert/strict");

test("web has no refresh token or native database adapter", async () => {
  const { nativeStorage } = await import("../src/core/storage/nativeStorage.ts");
  assert.equal(nativeStorage, null);
});

test("small preferences use isolated account keys", async () => {
  const { preferenceKey } = await import("../src/core/storage/preferenceKey.ts");
  assert.notEqual(preferenceKey("one"), preferenceKey("two"));
  assert.throws(() => preferenceKey(" "));
});
