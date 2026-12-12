const { PGlite } = require('@electric-sql/pglite');
const { execFileSync } = require('node:child_process');
const { readFileSync } = require('node:fs');
const assert = require('node:assert/strict');

async function run() {
  const ddl = execFileSync(process.execPath, [
    'node_modules/prisma/build/index.js', 'migrate', 'diff', '--from-empty',
    '--to-schema-datamodel', 'prisma/schema.prisma', '--script'
  ], { encoding: 'utf8', env: { ...process.env, DATABASE_URL: 'postgresql://localhost/test' } });
  const db = new PGlite();
  try {
    await db.exec(ddl);
    await db.exec(readFileSync('prisma/migrations/20261213000200_constraints/migration.sql', 'utf8'));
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
