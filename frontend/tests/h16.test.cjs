const { test } = require("node:test"),
  assert = require("node:assert/strict");
const load = () => import("../src/features/ai/data/availability.ts");
test("H16.02 check every selected ID and block a missing or stale item", async () => {
  const { checkComparison, listingState } = await load();
  const ids = ["a", "b", "c"];
  for (const status of ["HIDDEN", "SOLD", "DELETED"]) {
    const seen = [];
    assert.equal(
      await checkComparison(ids, async (id) => {
        seen.push(id);
        return { id, status: id === "b" ? status : "ACTIVE" };
      }),
      "unavailable",
    );
    assert.deepEqual(seen, ids);
  }
  assert.equal(listingState({ id: "a" }, { status: 404 }), "unavailable");
  assert.equal(await checkComparison(ids, async (id) => ({ id })), "active");
  assert.equal(
    await checkComparison(ids, async () => ({ id: "other" })),
    "unavailable",
  );
  for (const bad of [[], ["a"], ["a", "a"], [...ids, "d"]]) {
    let called = false;
    assert.equal(
      await checkComparison(bad, async (id) => {
        called = true;
        return { id };
      }),
      "unavailable",
    );
    assert.equal(called, false);
  }
});
test("H16.02 do not confuse failed validation with a removed listing", async () => {
  const { checkComparison } = await load();
  for (const status of [404, 500, undefined]) {
    const state = await checkComparison(["a", "b"], async (id) => {
      if (id === "b") throw { status };
      return { id };
    });
    assert.equal(state, status === 404 ? "unavailable" : "unknown");
  }
});
