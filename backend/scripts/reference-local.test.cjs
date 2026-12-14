const { test } = require("node:test"),
  assert = require("node:assert/strict");
const { localDb, apply } = require("./reference-local.cjs");
test("reject nonlocal, ambiguous and non-test targets", () => {
  for (const raw of [
    "postgresql://db.example:5432/marketplace_test",
    "postgresql://127.0.0.1:5432/postgres",
    "postgresql://127.0.0.1:5432/marketplace_test?host=other",
    undefined,
  ])
    assert.throws(() => localDb(raw));
});
test(
  "rehearse twice on disposable empty DB",
  { skip: !process.env.TEST_DATABASE_URL },
  async () => {
    const db = localDb(process.env.TEST_DATABASE_URL);
    try {
      for (const model of [
        db.school,
        db.category,
        db.area,
        db.account,
        db.listing,
      ])
        assert.equal(await model.count(), 0);
      const conflict = await db.area.create({
        data: { name: " Cổng trường VKU ", city: "Đà Nẵng" },
      });
      await assert.rejects(apply(db), /Reference conflict/);
      assert.equal(await db.school.count(), 0);
      assert.equal(await db.category.count(), 0);
      await db.area.delete({ where: { id: conflict.id } });
      assert.deepEqual(await apply(db), [6, 7, 8]);
      assert.deepEqual(await apply(db), [0, 0, 0]);
      for (const [model, n] of [
        [db.school, 6],
        [db.category, 7],
        [db.area, 8],
        [db.account, 0],
        [db.listing, 0],
      ])
        assert.equal(await model.count(), n);
    } finally {
      await db.$disconnect();
    }
  },
);

test("six university members and independent exchange areas", () => {
  const { schools, areas } = require("./reference-draft.json");
  assert.deepEqual(schools.map((s) => s.shortName).sort(), [
    "DUE",
    "DUT",
    "UED",
    "UFL",
    "UTE",
    "VKU",
  ]);
  assert.equal(new Set(schools.map((s) => s.name)).size, 6);
  assert.deepEqual(
    areas.slice(0, 3).map((a) => a.name),
    ["Cổng trường VKU", "Thư viện VKU", "Ký túc xá VKU"],
  );
  assert.deepEqual(
    areas.map((a) => a.sortOrder),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
  for (const s of schools.slice(1))
    assert.equal(
      areas.filter((a) => a.name.endsWith("(" + s.shortName + ")")).length,
      1,
    );
  assert.ok([...schools, ...areas].every((x) => x.city === "Đà Nẵng"));
});
