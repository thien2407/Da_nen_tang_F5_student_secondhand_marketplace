import { test } from 'node:test';
import assert from 'node:assert/strict';
import './public/offline.js';
function storage() {
  const result = {};
  Object.defineProperties(result, {
    getItem: { value(key) { return result[key] ?? null; } },
    setItem: { value(key, value) { result[key] = String(value); } },
    removeItem: { value(key) { delete result[key]; } },
  }); return result;
}
test('Browser cache survives reload and never masks HTTP denial', async () => {
  const disk = storage(); let online = true, denied = false;
  const session = () => ({ owner: 'a', token: 'token-a' });
  const send = async () => { if (!online) throw new TypeError('network'); if (denied) throw Object.assign(new Error('denied'), { status: 403 }); return { listings: [{ id: 'book' }] }; };
  const repo = new MarketOffline(disk, session, send); await repo.request('/api/listings?q=book');
  const reload = new MarketOffline(disk, session, send); online = false;
  assert.equal((await reload.request('/api/listings?q=book')).listings[0].id, 'book');
  online = true; denied = true;
  await assert.rejects(() => reload.request('/api/listings?q=book'), { status: 403 });
});
test('Browser outbox retries lost acknowledgements and isolates accounts', async () => {
  const disk = storage(); let online = false, favorite = false, owner = 'a', token = 'token-a', lose = true;
  const session = () => ({ owner, token });
  const send = async (_path, opts) => {
    if (!online) throw new TypeError('network');
    if (opts.method === 'PUT') { favorite = opts.body.favorite; if (lose) { lose = false; throw new TypeError('reply lost'); } }
    return {};
  };
  const repo = new MarketOffline(disk, session, send);
  await repo.favorite({ id: 'book', favorite: false });
  assert.equal(repo.queue('a').length, 1);
  const reload = new MarketOffline(disk, session, send); online = true;
  await reload.sync(true); assert.equal(favorite, true); assert.equal(reload.queue('a').length, 1);
  await reload.sync(true); assert.equal(favorite, true); assert.equal(reload.queue('a').length, 0);
  online = false; await reload.favorite({ id: 'book', favorite: false });
  owner = 'b'; token = 'token-b'; assert.equal(reload.queue('b').length, 0);
  reload.clear('a'); assert.equal(reload.queue('a').length, 0);
});
