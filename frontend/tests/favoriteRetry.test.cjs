const { test } = require("node:test"),
  assert = require("node:assert/strict");
test("H16.08 only transient favorite writes get two bounded retries", async () => {
  const { retryFavorite, retryDelay } =
    await import("../src/features/favorites/data/webRetry.ts");
  for (const error of [
    { code: "NETWORK" },
    { status: 502 },
    { status: 503 },
    { status: 504 },
  ]) {
    assert.deepEqual(
      [0, 1, 2].map((n) => retryFavorite(n, error)),
      [true, true, false],
    );
  }
  for (const status of [400, 401, 403, 404, 409, 422])
    assert.equal(retryFavorite(0, { status }), false);
  assert.equal(retryFavorite(0, { code: "ERR_CANCELED" }), false);
  assert.ok(retryDelay(1) > retryDelay(0));
});
