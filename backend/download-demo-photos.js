import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { demoPhotos } from './demo-catalog.js';

const directory = fileURLToPath(new URL('./uploads/', import.meta.url));
await fs.mkdir(directory, { recursive: true });
const results = await Promise.allSettled(demoPhotos.map(async ([name, photo]) => {
  const destination = path.join(directory, `demo-${name}.jpg`);
  try { await fs.access(destination); return `${name}: đã có`; } catch { /* Download missing assets only. */ }
  const url = `https://images.unsplash.com/photo-${photo}?fm=jpg&fit=crop&w=960&h=720&q=82`;
  const response = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`Tải ${name} thất bại: ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes.length < 5000) throw new Error(`Ảnh ${name} không hợp lệ`);
  await fs.writeFile(destination, bytes, { flag: 'wx' });
  return `${name}: ${Math.round(bytes.length / 1024)} KB`;
}));
for (const result of results) console.log(result.status === 'fulfilled' ? result.value : result.reason.message);
if (results.some(result => result.status === 'rejected')) process.exitCode = 1;
