import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { suggestCategory, tokenize, suggestWithLLM } from './ai.js';
import { evaluationSet } from './ai-corpus.js';
import { translateSql } from './sql-dialect.js';

test('AI classifies held-out educational examples and abstains on unknown input', () => {
  const correct = evaluationSet.filter(([text, expected]) => suggestCategory(text).suggestions[0]?.category === expected).length;
  assert.ok(correct / evaluationSet.length >= 0.8);
  assert.equal(suggestCategory('zxqv 991827').abstained, true);
  assert.deepEqual(suggestCategory('laptop ssd ram', ['Danh mục mới']).suggestions, []);
  assert.ok(suggestCategory('laptop ssd ram', ['Điện tử', 'Khác']).suggestions.every(s => ['Điện tử', 'Khác'].includes(s.category)));
  assert.deepEqual(tokenize('Điện TỬ'), ['dien', 'tu']);
});

test('SQL dialect keeps literal question marks and quotes camel case aliases', () => {
  assert.equal(translateSql("SELECT '?' AS listingId WHERE id = ?"), 'SELECT \'?\' AS "listingId" WHERE id = $1');
  assert.match(translateSql('INSERT OR IGNORE INTO favorites VALUES (?, ?)'), /VALUES \(\$1, \$2\) ON CONFLICT DO NOTHING/);
});
test('LLM adapter validates allowed categories without calling an external service', async () => {
  const key = process.env.OPENAI_API_KEY, model = process.env.OPENAI_MODEL;
  process.env.OPENAI_API_KEY = 'test-only-placeholder'; process.env.OPENAI_MODEL = 'configured-test-model';
  try {
    let seen;
    const fake = async (_url, options) => { seen = JSON.parse(options.body); return { ok: true, json: async () => ({ choices: [{ message: { content: '{"category":"Điện tử"}' } }] }) }; };
    const result = await suggestWithLLM('Laptop', 'SSD RAM', ['Điện tử'], fake);
    assert.equal(result.suggestions[0].category, 'Điện tử');
    assert.equal(seen.messages[1].role, 'user');
    assert.equal((await suggestWithLLM('Laptop', 'SSD', ['Giáo trình'], fake)).abstained, true);
  } finally {
    if (key === undefined) delete process.env.OPENAI_API_KEY; else process.env.OPENAI_API_KEY = key;
    if (model === undefined) delete process.env.OPENAI_MODEL; else process.env.OPENAI_MODEL = model;
  }
});

test('AI endpoint and desired-state favorite sync enforce auth and safe replay', async () => {
  const child = spawn(process.execPath, ['server.js'], { cwd: new URL('.', import.meta.url), env: { ...process.env, PORT: '0', MARKET_DB_PATH: ':memory:' }, stdio: ['ignore', 'pipe', 'pipe'] });
  let stderr = '';
  child.stderr.on('data', d => { stderr += d; });
  try {
    const port = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Server timeout: ${stderr}`)), 25000);
      child.once('exit', () => { clearTimeout(timer); reject(new Error(stderr)); });
      child.stdout.on('data', d => { const match = String(d).match(/127\.0\.0\.1:(\d+)/); if (match) { clearTimeout(timer); resolve(match[1]); } });
    });
    const request = async (path, token, method = 'GET', body) => {
      const response = await fetch(`http://127.0.0.1:${port}/api${path}`, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
      return { status: response.status, data: await response.json() };
    };
    assert.equal((await request('/ai/suggest-category', null, 'POST', { title: 'Laptop ssd ram' })).status, 401);
    const user = (await request('/auth/login', null, 'POST', { email: 'an@student.edu.vn', password: 'Student123!' })).data;
    assert.equal((await request('/ai/suggest-category', user.token, 'POST', { title: 'Laptop ssd ram' })).data.suggestions[0].category, 'Điện tử');
    assert.equal((await request('/ai/suggest-category', user.token, 'POST', { title: [] })).status, 400);
    const id = (await request('/listings')).data.listings[0].id;
    assert.equal((await request(`/listings/${id}/favorite`, null, 'PUT', { favorite: true })).status, 401);
    assert.equal((await request(`/listings/${id}/favorite`, user.token, 'PUT', { favorite: 'true' })).status, 400);
    for (let i = 0; i < 3; i++) assert.equal((await request(`/listings/${id}/favorite`, user.token, 'PUT', { favorite: true })).data.favorite, true);
    assert.equal((await request('/favorites', user.token)).data.listings.filter(x => x.id === id).length, 1);
    for (let i = 0; i < 3; i++) await request(`/listings/${id}/favorite`, user.token, 'PUT', { favorite: false });
    assert.equal((await request('/favorites', user.token)).data.listings.filter(x => x.id === id).length, 0);
    assert.equal((await request('/listings/nonexistent/favorite', user.token, 'PUT', { favorite: true })).status, 404);
  } finally { child.kill(); }
});
