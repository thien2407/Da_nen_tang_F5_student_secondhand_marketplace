const { PrismaClient } = require("@prisma/client"),
  assert = require("node:assert/strict");
const url = new URL(process.env.TEST_DATABASE_URL);
assert(["127.0.0.1", "localhost"].includes(url.hostname));
const db = new PrismaClient({ datasourceUrl: url.href });
async function measure() {
  const { catalogRouter } = require("../dist/modules/catalog/controller");
  const app = require("../dist/app").createApp(
    { info() {} },
    { catalog: catalogRouter(db) },
  );
  const timings = [];
  for (let n = 0; n < 20; n++) {
    const start = performance.now();
    const r = await require("supertest")(app)
      .get("/api/v1/listings")
      .expect(200);
    assert(r.body.data.items.length);
    timings.push(performance.now() - start);
  }
  timings.sort((a, b) => a - b);
  console.log("local GET listings ms", { p50: timings[9], p95: timings[18] });
  const rows = await db.listing.findMany({
    where: { status: "ACTIVE" },
    select: { id: true },
  });
  assert.equal(rows.filter((r) => r.id.startsWith("feed0000-")).length, 101);
}
measure()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
