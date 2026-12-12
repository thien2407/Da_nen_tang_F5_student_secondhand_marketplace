const { PrismaClient } = require("@prisma/client"),
  assert = require("node:assert/strict");
const url = new URL(process.env.TEST_DATABASE_URL);
assert(["127.0.0.1", "localhost"].includes(url.hostname));
const db = new PrismaClient({ datasourceUrl: url.href });
async function measure() {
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
