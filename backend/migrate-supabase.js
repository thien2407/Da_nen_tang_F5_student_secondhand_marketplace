// Copy to an EMPTY PostgreSQL target only. No existing records are overwritten.
import { DatabaseSync } from 'node:sqlite';
import { Client } from 'pg';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
if (!process.argv.includes('--confirm-empty-target')) throw new Error('Pass --confirm-empty-target after checking the target is the new project');
if (!process.env.SUPABASE_DB_URL) throw new Error('Set SUPABASE_DB_URL in backend/.env');
const url = new URL(process.env.SUPABASE_DB_URL); url.searchParams.delete('sslmode');
const ca = await readFile(new URL('./certs/supabase-ca.crt', import.meta.url), 'utf8');
const client = new Client({ connectionString: url.toString(), ssl: { rejectUnauthorized: true, ca }, connectionTimeoutMillis: 10000 });
const local = new DatabaseSync(process.env.MARKET_DB_PATH || path.join(import.meta.dirname, 'data/market.db'), { readOnly: true });
const tables = ['users', 'listings', 'orders', 'messages', 'favorites', 'reports', 'price_offers', 'notifications', 'moderation_logs', 'support_tickets', 'support_replies', 'categories', 'reviews'];
try {
  await client.connect();
  // Apply schema through the migration administrator before this DML-only import.
  await client.query('BEGIN');
  // Prevent a simultaneous backend from adding rows during this import.
  await client.query(`LOCK TABLE ${tables.join(', ')} IN ACCESS EXCLUSIVE MODE`);
  for (const table of tables) {
    if (Number((await client.query(`SELECT COUNT(*) AS n FROM ${table}`)).rows[0].n)) throw new Error(`Target table ${table} is not empty. Import cancelled.`);
  }
  for (const table of tables) {
    const exists = local.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(table);
    if (!exists) continue;
    const columns = local.prepare(`PRAGMA table_info(${table})`).all().map(c => c.name);
    const names = columns.map(c => '"' + c.replaceAll('"', '""') + '"').join(', ');
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
    const rows = local.prepare(`SELECT * FROM ${table} ORDER BY rowid`).all();
    for (const row of rows) await client.query(`INSERT INTO ${table} (${names}) VALUES (${placeholders})`, columns.map(c => row[c]));
    console.log(`${table}: ${rows.length} records copied`);
  }
  await client.query('COMMIT');
  console.log('Import complete. Uploaded files remain on this backend disk; copy uploads/data support files separately if moving servers.');
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error(`Import cancelled (${error.code || 'configuration or data conflict'}). No existing records were overwritten.`);
  process.exitCode = 1;
} finally { local.close(); await client.end(); }
