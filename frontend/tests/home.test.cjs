const test = require("node:test");
const assert = require("node:assert/strict");
test("B01 product columns adapt to width and accessible text size", async () => {
  const { marketColumns } = await import("../src/shared/theme/grid.ts");
  assert.deepEqual(
    [320, 360, 390, 430, 768, 960, 1180].map((w) => marketColumns(w, 1)),
    [1, 2, 2, 2, 3, 4, 5],
  );
  assert.equal(marketColumns(390, 1.4), 1);
  assert.equal(marketColumns(960, 2), 2);
});
