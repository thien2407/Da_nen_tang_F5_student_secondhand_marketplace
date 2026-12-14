const assert = require("node:assert/strict");
const request = require("supertest");
const { PrismaClient } = require("@prisma/client");
const { createApp } = require("../dist/app");
const { catalogRouter } = require("../dist/modules/catalog/controller");
const url = new URL(process.env.TEST_DATABASE_URL);
assert(["localhost", "127.0.0.1"].includes(url.hostname));
const db = new PrismaClient({ datasourceUrl: url.href });
const app = createApp({ info() {} }, { catalog: catalogRouter(db) });
const get = (path) => request(app).get("/api/v1" + path);
const id = (n) => "feed0000-0000-4000-8000-" + String(n).padStart(12, "0");
async function verify() {
  const search = await get("/listings")
    .query({ q: "GIÁO TRÌNH 100" })
    .expect(200);
  assert.equal(search.body.data.items[0].id, id(100));
  assert.deepEqual(
    (await get("/listings").query({ q: "%" })).body.data.items,
    [],
  );
  const areas = (await get("/areas").expect(200)).body.data.items;
  const gate = areas.find((row) => row.name === "Cổng trường VKU");
  const dut = areas.find((row) => row.name === "ĐH Bách khoa (DUT)");
  assert.ok(gate && dut && gate.id !== dut.id);
  const filters = {
    school: id(1),
    area: gate.id,
    categoryId: id(6),
    condition: "GOOD",
    minPrice: 100000,
    maxPrice: 102000,
    sort: "price_desc",
  };
  const items = (await get("/listings").query(filters).expect(200)).body.data
    .items;
  assert.deepEqual(
    items.map((row) => row.priceVnd),
    [102000, 101000, 100000],
  );
  const otherArea = await get("/listings")
    .query({ ...filters, area: dut.id })
    .expect(200);
  assert.deepEqual(otherArea.body.data.items, []);
  await get("/listings")
    .query({ ...filters, minPrice: 110000 })
    .expect(400);
  assert.deepEqual(
    (await get("/listings").query({ ...filters, school: id(7) })).body.data
      .items,
    [],
  );
  const times = [];
  for (const sort of ["price_asc", "price_desc", "newest"]) {
    const start = performance.now();
    let cursor;
    const ids = [];
    do {
      const res = await get("/listings")
        .query({ sort, cursor, school: id(1) })
        .expect(200);
      ids.push(...res.body.data.items.map((row) => row.id));
      cursor = res.body.meta.nextCursor;
      assert(ids.length <= 101);
    } while (cursor);
    assert.equal(new Set(ids).size, 101);
    times.push(Math.round(performance.now() - start));
  }
  await get("/listings").query({ cursor: "bad" }).expect(400);
  for (const n of [11, 12, 13, 14, 99999]) {
    const { body } = await get("/listings/" + id(n)).expect(404);
    assert.equal(body.code, n === 11 ? "LISTING_SOLD" : "NOT_FOUND");
    assert.deepEqual(Object.keys(body).sort(), ["code", "message", "requestId"]);
  }
  await get("/users/" + id(5)).expect(404);
  await get("/users/" + id(5) + "/listings").expect(404);
  const publicUser = (await get("/users/" + id(2)).expect(200)).body.data;
  assert.deepEqual(Object.keys(publicUser).sort(), ["id", "publicName"]);
  const detail = (await get("/listings/" + id(10)).expect(200)).body.data;
  assert.equal(detail.seller.id, publicUser.id);
  assert.equal(detail.photoIds[0], detail.coverId);
  console.log(
    "PASS catalog, 101 listings per sort. Total local HTTP time (ms), not device FPS:",
    times,
  );
}
verify()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
