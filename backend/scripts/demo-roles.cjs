const assert = require("node:assert/strict"),
  { PrismaClient } = require("@prisma/client");
const url = new URL(process.env.TEST_DATABASE_URL);
assert(
  ["localhost", "127.0.0.1"].includes(url.hostname) &&
    process.env.TV1_DISPOSABLE === "yes",
);
const db = new PrismaClient({ datasourceUrl: url.href });
async function verify() {
  const rows = await db.account.findMany({
    where: {
      email: { in: [0, 1, 2, 3].map((i) => "demo" + i + "@example.test") },
    },
    select: { email: true, status: true, role: true },
    orderBy: { email: "asc" },
  });
  assert.deepEqual(
    rows.map((r) => [r.role, r.status]),
    [
      ["USER", "ACTIVE"],
      ["USER", "ACTIVE"],
      ["ADMIN", "ACTIVE"],
      ["USER", "DISABLED"],
    ],
  );
  console.log("4 fixture roles checked. Login disabled for seed accounts.");
}
verify()
  .catch(() => {
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
