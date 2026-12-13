const { test } = require("node:test"),
  assert = require("node:assert/strict");
test("FE29 comparison works offline, capped at three distinct items", async () => {
  const { toggleComparison: t } =
    await import("../src/app/navigation/compare.ts");
  const rows = [1, 2, 3, 4].reduce(
    (a, id) => t(a, { id, title: String(id), priceVnd: id * 100 }),
    [],
  );
  assert.deepEqual(
    rows.map((x) => x.id),
    [1, 2, 3],
  );
  assert.deepEqual(
    t(rows, { id: 2 }).map((x) => x.priceVnd),
    [100, 300],
  );
});
