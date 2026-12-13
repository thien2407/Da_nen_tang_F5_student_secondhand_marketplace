const { test } = require("node:test");
const assert = require("node:assert/strict");
const id = "7c0596d9-5591-47b7-9d44-4d5bca355807";
test("direct routes require valid ids and role", async () => {
  const { permitted, validRoute } =
    await import("../src/features/moderation/domain/useCases.ts");
  for (const page of ["K03", "K05", "K07", "H03", "C05"]) {
    assert.ok(validRoute({ page, id }));
    assert.ok(!validRoute({ page }));
    assert.ok(!validRoute({ page, id: "../me" }));
  }
  assert.equal(permitted("K07", "USER"), false);
  assert.equal(permitted("K09", "ADMIN"), false);
  assert.equal(permitted("H03", "USER"), true);
});
test("C05 mock · Unicode limit and optional fields", async () => {
  const { draft } =
    await import("../src/features/moderation/domain/useCases.ts");
  assert.equal(draft(id, "R01", " ").description, undefined);
  assert.doesNotThrow(() => draft(id, "R02", "📷".repeat(500)));
  assert.throws(() => draft(id, "R02", "a".repeat(501)));
});
test("CL-08 · reject past and impossible local dates, keep chosen deadline", async () => {
  const { until } =
    await import("../src/features/moderation/domain/useCases.ts");
  assert.equal(until("2000-01-01 00:00"), undefined);
  assert.equal(until("2099-02-29 14:20"), undefined);
  assert.equal(
    until("2099-12-31 12:30"),
    new Date(2099, 11, 31, 12, 30).toISOString(),
  );
});
