import { parentPort, workerData } from 'node:worker_threads';
import { readFile } from 'node:fs/promises';
import { translateSql } from './sql-dialect.js';

let client;
const ready = (async () => {
  if (workerData.embedded) {
    const { PGlite } = await import('@electric-sql/pglite');
    client = new PGlite();
  } else {
    const { Client, types } = await import('pg');
    types.setTypeParser(20, value => Number(value));
    const url = process.env.SUPABASE_DB_URL;
    if (!url) throw new Error('Missing SUPABASE_DB_URL');
    const parsed = new URL(url);
    if (parsed.searchParams.get('sslmode') === 'disable') throw new Error('Supabase requires TLS');
    // Avoid connection-string sslmode overriding certificate verification.
    parsed.searchParams.delete('sslmode');
    const ca = await readFile(new URL('./certs/supabase-ca.crt', import.meta.url), 'utf8');
    client = new Client({ connectionString: parsed.toString(), ssl: { rejectUnauthorized: true, ca }, connectionTimeoutMillis: 10000, query_timeout: 20000 });
    client.on('error', () => { /* Subsequent queries surface a safe error. */ });
    await client.connect();
  }
  await client.exec?.('SELECT 1');
  if (workerData.embedded || process.env.MARKET_DB_INITIALIZE === 'true') {
    const schema = await readFile(new URL('./supabase/schema.sql', import.meta.url), 'utf8');
    if (workerData.embedded) await client.exec(schema);
    else await client.query(schema);
  }
})();
// A rejected initialization is returned through the request channel.
ready.catch(() => {});
let queue = Promise.resolve();
parentPort.on('message', request => {
  queue = queue.then(async () => {
    const state = new Int32Array(request.buffer, 0, 2);
    let payload;
    try {
      await ready;
      const sql = translateSql(request.sql);
      const result = request.mode === 'exec'
        ? (workerData.embedded ? await client.exec(sql) : await client.query(sql))
        : await client.query(sql, request.args);
      const rows = result?.rows || [];
      // pg COUNT returns int8 strings, PGlite can do likewise.
      for (const row of rows) for (const key of ['n', 'listingCount', 'total', 'unreadCount']) {
        if (typeof row[key] === 'string' && /^\d+$/.test(row[key])) row[key] = Number(row[key]);
      }
      const value = request.mode === 'run' ? { changes: result.rowCount ?? result.affectedRows ?? 0 }
        : request.mode === 'get' ? (rows[0] ?? null) : request.mode === 'exec' ? null : rows;
      payload = { value };
    } catch (error) {
      payload = { error: workerData.embedded ? error.message : `PostgreSQL operation failed (${error.code || 'connection'}). Check server database configuration.` };
    }
    let bytes = new TextEncoder().encode(JSON.stringify(payload));
    if (bytes.length > request.buffer.byteLength - 8) bytes = new TextEncoder().encode(JSON.stringify({ error: 'Database response exceeds 16 MB. Reduce result size.' }));
    new Uint8Array(request.buffer, 8, bytes.length).set(bytes);
    Atomics.store(state, 1, bytes.length);
    Atomics.store(state, 0, 1);
    Atomics.notify(state, 0);
  });
});
