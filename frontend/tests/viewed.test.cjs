const { test } = require("node:test"),
  assert = require("node:assert/strict");
const load = () => import("../src/app/navigation/viewed.ts");
const day = 86400000,
  now = day * 50;
const row = (id, age = 0) => ({
  id,
  at: now - day * age,
  title: "Tin mẫu",
  priceVnd: 58,
  description: "mô tả",
});
test("FE13 keeps 40 recent listings, deduplicating by ID rather than count", async () => {
  const { recentViews: f } = await load();
  const rows = Array.from({ length: 40 }, (_, i) => row(String(i))).reduce(
    (r, x) => f(r, x, now),
    [],
  );
  const next = f(rows, { ...row("20"), priceVnd: 60 }, now);
  assert.equal(next.length, 40);
  assert.equal(next[0].priceVnd, 60);
  assert.equal(new Set(next.map((r) => r.id)).size, 40);
});
test("H16.09 read and write expire 30 and 31 days, offline view renews only the last-view date", async () => {
  const { recentViews: f } = await load();
  const rows = [29, 30, 31].map((age) => row(String(age), age));
  assert.deepEqual(f(rows, undefined, now), [rows[0]]);
  assert.deepEqual(f(rows, row("new"), now), [row("new"), rows[0]]);
  const renewed = f(rows, { touch: "29" }, now);
  assert.equal(renewed[0].savedAt, rows[0].at);
  assert.equal(f(renewed, undefined, now + 29 * day).length, 1);
  assert.equal(f(renewed, undefined, now + 30 * day).length, 0);
  assert.equal(f(rows, { touch: "31" }, now).length, 1);
});
test("H16.09 sold marker contains no snapshot, hidden and deleted rows disappear", async () => {
  const { recentViews: f } = await load();
  const rows = f(
    ["a", "b", "c", "d"].map((id) => row(id)),
    new Map([
      ["a", "SOLD"],
      ["b", "UNAVAILABLE"],
      ["c", "DELETED"],
    ]),
    now,
  );
  assert.deepEqual(
    rows.map((x) => x.id),
    ["a", "d"],
  );
  assert.equal(rows[0].sold, true);
  assert.equal(rows[0].priceVnd, undefined);
  assert.equal(rows[0].description, undefined);
  assert.equal(f(rows, new Map([["a", "ACTIVE"]]), now)[0].sold, false);
});
