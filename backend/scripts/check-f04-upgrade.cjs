// F04.04: isolated in-memory database only. No DATABASE_URL or remote client.
const { PGlite } = require("@electric-sql/pglite");
const { readFileSync, readdirSync } = require("node:fs");
const { join } = require("node:path");
const assert = require("node:assert/strict");

async function run() {
  const root = join(__dirname, "../prisma/migrations");
  const names = readdirSync(root)
    .filter((n) => /^\d+_/.test(n))
    .sort()
    .slice(0, 16);
  assert.equal(names.length, 16);
  const db = new PGlite();
  try {
    for (const [i, name] of names.entries()) {
      const sql = readFileSync(join(root, name, "migration.sql"), "utf8");
      if (i === 5)
        await db.exec(
          `INSERT INTO public."Category" (name) VALUES ('F04 Sample')`,
        );
      if (i === 10) {
        assert.match(name, /category_name_unique/);
        const check = async () =>
          (
            await db.query(
              readFileSync(join(__dirname, "preflight-category.sql"), "utf8"),
            )
          ).rows[0].safe_to_continue;
        assert.equal(await check(), true);
        await db.exec(
          `INSERT INTO public."Category" (name) VALUES ('f04   sample')`,
        );
        assert.equal(await check(), false);
        await assert.rejects(db.exec(sql), { code: "23505" });
        await db.exec(
          `ROLLBACK; DELETE FROM public."Category" WHERE name='f04   sample'`,
        );
        assert.equal(await check(), true);
        console.log("Duplicate detected before index creation");
      }
      await db.exec(sql);
      if ([4, 6, 15].includes(i)) {
        const { rows } = await db.query(
          "SELECT count(*)::int AS n FROM pg_class WHERE relnamespace='public'::regnamespace AND relrowsecurity",
        );
        assert.equal(rows[0].n, i === 15 ? 21 : 19);
        console.log(name, rows[0].n, "RLS tables");
      }
    }
    const result = await db.query(
      `SELECT name FROM public."Category" WHERE name='F04 Sample'`,
    );
    assert.equal(result.rows.length, 1);
    console.log("Fixture retained through migration 16");
  } finally {
    await db.close();
  }
}
run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
