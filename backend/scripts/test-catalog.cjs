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
  // checks
}
verify()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
