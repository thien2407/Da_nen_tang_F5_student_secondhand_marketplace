const { test } = require("node:test"),
  assert = require("node:assert/strict");
test("FE29 stores IDs only and caps selection at three", async () => {
  const { toggleComparison: t } =
    await import("../src/app/navigation/compare.ts");
  const ids = ["a", "b", "c", "d"].reduce(t, []);
  assert.deepEqual(ids, ["a", "b", "c"]);
  assert.deepEqual(t(ids, "b"), ["a", "c"]);
});
