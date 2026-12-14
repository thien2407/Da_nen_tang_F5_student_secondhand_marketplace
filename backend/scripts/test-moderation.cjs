// Run only on the disposable PostgreSQL cluster after the rollback rehearsal.
const { PrismaClient } = require("@prisma/client");
const { randomBytes } = require("node:crypto");
const { execFileSync } = require("node:child_process");

async function run() {
  const url = new URL(process.env.TEST_DATABASE_URL);
  if (url.hostname !== "127.0.0.1" || url.pathname !== "/marketplace_test" ||
      url.username !== "postgres" || process.env.TEST_DATABASE_URL !== process.env.DATABASE_URL)
    throw Error("Expected the isolated CI database");
  const db = new PrismaClient({ datasourceUrl: url.href });
  const password = randomBytes(24).toString("hex");
  try {
    await db.$executeRawUnsafe(`CREATE ROLE vku_test_app LOGIN NOINHERIT PASSWORD '${password}'`);
    try {
      await db.$executeRaw`GRANT vku_runtime, vku_auth, vku_media, vku_catalog, vku_expiry,
        vku_report, vku_moderation, vku_communication TO vku_test_app WITH INHERIT FALSE, SET TRUE`;
      url.username = "vku_test_app";
      url.password = password;
      execFileSync(process.execPath, [
        require.resolve("jest/bin/jest"), "--runInBand", "--runTestsByPath",
        "tests/moderation.test.js", "tests/moderation-events.test.js"
      ], {
        stdio: "inherit",
        env: { ...process.env, TV3_TEST_DATABASE_URL: process.env.TEST_DATABASE_URL,
          TV3_RUNTIME_DATABASE_URL: url.href }
      });
    } finally {
      await db.$executeRaw`DROP ROLE vku_test_app`;
    }
  } finally {
    await db.$disconnect();
  }
}
run().catch(() => {
  console.error("US9 database checks failed");
  process.exitCode = 1;
});
