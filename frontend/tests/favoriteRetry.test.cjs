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

test("H10.18.02 retry one 500 on read without replaying writes", async () => {
  const { QueryClient } = require("@tanstack/react-query");
  const { retryFavoriteRead, retryFavorite } =
    await import("../src/features/favorites/data/webRetry.ts");
  const client = new QueryClient();
  let calls = 0;
  const result = await client.fetchQuery({
    queryKey: ["favorites", "demo"],
    queryFn: async () => {
      if (++calls === 1) throw Object.assign(new Error(), { status: 500 });
      return [{ listingId: "D05" }];
    },
    retry: retryFavoriteRead,
    retryDelay: 0,
  });
  assert.deepEqual(result, [{ listingId: "D05" }]);
  assert.equal(calls, 2);
  assert.equal(retryFavorite(0, { status: 500 }), false);
  assert.equal(retryFavoriteRead(1, { status: 500 }), false);
  for (const status of [401, 403, 429])
    assert.equal(retryFavoriteRead(0, { status }), false);
  client.clear();
});

test("FE12.03 latest intent per listing wins on reconnect", async () => {
  const { finalIntent } =
    await import("../src/features/favorites/data/webRetry.ts");
  const change = (id, present) => ({ item: { id }, present });
  const queue = [change("X", true), change("Y", true), change("X", false)];
  assert.equal(finalIntent(queue, "X").present, false);
  assert.equal(finalIntent(queue, "Y").present, true);
  assert.equal(finalIntent([...queue, change("X", true)], "X").present, true);
  assert.equal(finalIntent([], "X"), undefined);
});
