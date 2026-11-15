import express from 'express';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('../cho_sinh_vien_flutter/build/web/', import.meta.url));
if (!fs.existsSync(directory + 'index.html')) {
  console.error('Chưa có bản web. Chạy flutter build web trong cho_sinh_vien_flutter trước.');
  process.exit(1);
}
const app = express();
app.use((_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use(express.static(directory));
app.get('*', (_req, res) => res.sendFile(directory + 'index.html'));
app.listen(8080, '127.0.0.1', () => console.log('Flutter web: http://127.0.0.1:8080'));
