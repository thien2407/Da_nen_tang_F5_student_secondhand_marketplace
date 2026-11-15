import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const versions = new Map();
export function versionedImageUrl(url, directory) {
  if (typeof url !== 'string' || !url.startsWith('/uploads/') || url.includes('?')) return url;
  const name = url.slice('/uploads/'.length);
  if (name !== path.basename(name)) return url;
  const file = path.join(directory, name);
  try {
    const stat = fs.statSync(file);
    const previous = versions.get(file);
    let version = previous?.version;
    if (!previous || previous.mtime !== stat.mtimeMs || previous.size !== stat.size) {
      version = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 16);
      versions.set(file, { version, mtime: stat.mtimeMs, size: stat.size });
    }
    return `${url}?v=${version}`;
  } catch { return url; }
}
