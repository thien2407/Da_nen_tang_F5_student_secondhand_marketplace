import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { db, seedIfEmpty, UPLOAD_DIR } from './db.js';
import { demoPhotos, seedDemoCatalog } from './demo-catalog.js';

const hashes = new Set();
for (const [name] of demoPhotos) {
  const file = path.join(UPLOAD_DIR, `demo-${name}.jpg`);
  if (!fs.existsSync(file)) throw new Error(`Thiếu ảnh demo-${name}.jpg. Xem hướng dẫn tải ảnh trong README.`);
  const hash = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  if (hashes.has(hash)) throw new Error(`Ảnh demo-${name}.jpg trùng nội dung với ảnh khác`);
  hashes.add(hash);
}
seedIfEmpty();
console.log(`Đã thêm ${seedDemoCatalog(db)} tin mẫu. Chạy lại không tạo trùng.`);
db.close();
