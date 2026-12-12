const { PGlite } = require('@electric-sql/pglite');
const { readFileSync, readdirSync } = require('node:fs');
const assert = require('node:assert/strict');

async function run() {
  const db = new PGlite();
  try {
    const migrations = readdirSync('prisma/migrations').filter(d => /^\d+_/.test(d)).sort();
    for (const name of migrations) {
      await db.exec(readFileSync('prisma/migrations/' + name + '/migration.sql', 'utf8'));
    }
    const tables = await db.query("SELECT relname FROM pg_class WHERE relnamespace='public'::regnamespace AND relkind='r' AND relrowsecurity");
    assert.equal(tables.rows.length, 19);
    // Each SQL block runs in its own implicit transaction. Fixtures build on prior blocks.
    const cases = readFileSync('prisma/fixtures.sql', 'utf8').split(/^-- case /m).slice(1);
    assert.ok(cases.length);
    for (const block of cases) {
      const [label, ...lines] = block.trim().split('\n');
      const sql = lines.join('\n');
      const code = label.match(/reject (\d{5})/)?.[1];
      if (code) await assert.rejects(db.exec(sql), { code }, label);
      else await db.exec(sql);
      console.log('PASS', label);
    }
  } finally {
    await db.close();
  }
}
run().catch(error => {
  console.error(error.message, error.query, error.detail);
  process.exitCode = 1;
});
