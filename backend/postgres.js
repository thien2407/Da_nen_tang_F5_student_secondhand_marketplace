import { Worker } from 'node:worker_threads';

// Compatibility boundary for the existing synchronous SQLite repositories.
// All PostgreSQL I/O stays on a dedicated worker/connection so transactions
// cannot accidentally use different pooled sessions. Intended for this MVP.
export function openPostgres() {
  const worker = new Worker(new URL('./postgres-worker.js', import.meta.url), {
    workerData: { embedded: process.env.MARKET_DB_DRIVER === 'pglite' },
  });
  worker.unref();
  let closed = false;
  const buffer = new SharedArrayBuffer(16 * 1024 * 1024);
  const state = new Int32Array(buffer, 0, 2);
  function call(sql, args = [], mode = 'all') {
    if (closed) throw new Error('Database connection is closed');
    Atomics.store(state, 0, 0);
    Atomics.store(state, 1, 0);
    worker.postMessage({ sql, args, mode, buffer });
    if (Atomics.wait(state, 0, 0, 25000) === 'timed-out') {
      closed = true;
      void worker.terminate();
      throw new Error('PostgreSQL request timed out; restart the server before retrying');
    }
    const result = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, state[1])));
    if (result.error) throw new Error(result.error);
    return result.value;
  }
  return {
    driver: 'postgres',
    exec: sql => call(sql, [], 'exec'),
    prepare: sql => ({
      all: (...args) => call(sql, args, 'all'),
      get: (...args) => call(sql, args, 'get'),
      run: (...args) => call(sql, args, 'run'),
    }),
    close() { closed = true; return worker.terminate(); },
  };
}
