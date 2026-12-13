const { test } = require("node:test"),
  assert = require("node:assert/strict");
test("FE13 viewed snapshots replace old price, newest first and bounded", async () => {
  const { recentViews } = await import("../src/app/navigation/viewed.ts");
  let rows = [];
  for (let i = 0; i < 40; i++) rows = recentViews(rows, { id: String(i) });
  rows = recentViews(rows, { id: "20", priceVnd: 58 });
  assert.equal(rows.length, 30);
  assert.equal(rows[0].priceVnd, 58);
  assert.equal(new Set(rows.map((x) => x.id)).size, 30);
  assert.ok(!rows.some((x) => x.id === "0"));
});
