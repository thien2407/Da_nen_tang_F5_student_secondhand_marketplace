const test = require("node:test"),
  assert = require("node:assert/strict");
test("B06 price accepts zero, inclusive boundaries and rejects reversed, fractional or unsafe limits", async () => {
  const { priceProblem } =
    await import("../src/features/catalog/domain/filterDraft.ts");
  for (const [minPrice, maxPrice] of [
    ["", ""],
    ["0", "0"],
    ["20", "20"],
    ["", "300"],
    ["900", ""],
  ])
    assert.equal(priceProblem({ minPrice, maxPrice }), "");
  for (const [minPrice, maxPrice] of [
    ["1", "0"],
    ["-2", "0"],
    ["1.2", "4"],
    ["", "9007199254740992"],
    ["2e4", ""],
  ])
    assert.ok(priceProblem({ minPrice, maxPrice }));
});
test("B04 single removal and confirmation affect only the current account", async () => {
  const { searchHistory } =
    await import("../src/features/catalog/data/history.ts");
  const map = new Map(),
    storage = {
      async getItem(k) {
        return map.get(k);
      },
      async setItem(k, v) {
        map.set(k, v);
      },
      async removeItem(k) {
        map.delete(k);
      },
    };
  const a = searchHistory(storage, "a"),
    b = searchHistory(storage, "b");
  for (let i = 0; i <= 20; i++) await a.add("Sách " + i);
  await b.add("Sách 20");
  await a.remove("Sách 20");
  assert.equal((await a.list()).length, 19);
  assert.equal((await a.list())[0].query, "Sách 19");
  await a.clear();
  assert.deepEqual(await a.list(), []);
  assert.equal((await b.list())[0].query, "Sách 20");
});
