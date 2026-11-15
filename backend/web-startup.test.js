import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync(new URL('../cho_sinh_vien_flutter/web/index.html', import.meta.url), 'utf8');
const startup = html.match(/<script>\s*([\s\S]*?)<\/script>/)[1];

test('web startup clears only its legacy Flutter assets before loading the app', async () => {
  const events = [];
  const caches = { delete: async name => { events.push(name); } };
  const document = {
    baseURI: 'http://127.0.0.1:8080/',
    createElement: () => ({}),
    body: { appendChild: script => events.push(script.src) },
  };
  await vm.runInNewContext(startup, { URL, document, window: { caches }, caches, console, navigator: {
    serviceWorker: { getRegistrations: async () => [
      { scope: 'http://127.0.0.1:8080/', unregister: async () => events.push('unregister-own') },
      { scope: 'http://127.0.0.1:8080/another-app/', unregister: async () => { throw new Error('Must preserve other apps'); } },
    ] },
  } });
  assert.deepEqual(events, ['unregister-own', 'flutter-app-cache', 'flutter-temp-cache', 'flutter-app-manifest', 'flutter_bootstrap.js?v=photo-cache-3']);
});

test('web startup still loads if browser cache APIs are unavailable', async () => {
  let script;
  await vm.runInNewContext(startup, { URL, navigator: {}, window: {}, document: {
    baseURI: 'http://127.0.0.1:8080/', createElement: () => ({}), body: { appendChild: value => { script = value; } },
  } });
  assert.equal(script.src, 'flutter_bootstrap.js?v=photo-cache-3');
});
