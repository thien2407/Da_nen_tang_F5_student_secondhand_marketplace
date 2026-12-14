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
test("mock adapter · surface HTTP error without replaying writes", async () => {
  const { moderationApi } =
    await import("../src/features/moderation/data/api.ts");
  const calls = [];
  const api = moderationApi({
    request: async (r) => {
      calls.push(r);
      throw Object.assign(new Error("stale"), { status: 409 });
    },
  });
  await assert.rejects(api.moderate({ id, version: 3 }, "REMOVE", "spam"), {
    status: 409,
  });
  assert.deepEqual(calls, [
    {
      method: "post",
      url: "/admin/listings/" + id + "/moderation",
      data: { action: "REMOVE", version: 3, reason: "spam" },
    },
  ]);
});

test("FE24.02 local date only means 23:59, explicit time wins", async () => {
  const { until, localMinute } =
    await import("../src/features/moderation/domain/useCases.ts");
  assert.equal(
    until("2099-12-15"),
    new Date(2099, 11, 15, 23, 59).toISOString(),
  );
  assert.equal(
    localMinute(new Date(until("2099-12-15 09:05"))),
    "2099-12-15 09:05",
  );
  for (const bad of ["2099-02-29", "2099-12-15 24:00", "2000-01-02"])
    assert.equal(until(bad), undefined);
});

test("K03 restriction boundaries count trimmed code points", async () => {
  const { restrictionField } =
    await import("../src/features/moderation/domain/useCases.ts");
  for (const n of [50, 100, 500]) {
    assert.equal(
      restrictionField("  " + "📷".repeat(n) + " ", n).invalid,
      false,
    );
    for (const bad of [" ", "a\0b", "📷".repeat(n + 1)])
      assert.ok(restrictionField(bad, n).invalid);
  }
});
