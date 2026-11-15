import { randomUUID } from 'node:crypto';

export function registerCategories(app, { db, auth, adminOnly, io }) {
  if (db.prepare('SELECT COUNT(*) AS n FROM categories').get().n === 0) {
    const names = new Set(['Giáo trình', 'Điện tử', 'Đồ gia dụng', 'Thời trang', 'Khác', ...db.prepare('SELECT DISTINCT category FROM listings').all().map(row => row.category)]);
    const insert = db.prepare('INSERT OR IGNORE INTO categories (id, name, created_at) VALUES (?, ?, ?)');
    for (const name of names) insert.run(randomUUID(), name, new Date().toISOString());
  }
  const list = () => db.prepare(`SELECT c.id, c.name, c.active, c.created_at AS createdAt,
    (SELECT COUNT(*) FROM listings l WHERE l.category = c.name) AS listingCount
    FROM categories c ORDER BY c.rowid`).all().map(row => ({ ...row, active: !!row.active }));
  const normalize = value => typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/g, ' ') : '';
  const valid = name => name.length >= 2 && name.length <= 60 && name.toLocaleLowerCase('vi') !== 'tất cả';
  const duplicate = (name, except = '') => list().some(c => c.id !== except && c.name.toLocaleLowerCase('vi') === name.toLocaleLowerCase('vi'));
  const lastActive = category => category.active && db.prepare('SELECT COUNT(*) AS n FROM categories WHERE active = 1').get().n <= 1;
  const changed = () => io.emit('categories:update');
  app.get('/api/categories', (_req, res) => res.json({ categories: list().filter(c => c.active).map(({ id, name }) => ({ id, name })) }));
  app.get('/api/admin/categories', auth, adminOnly, (_req, res) => res.json({ categories: list() }));
  app.post('/api/admin/categories', auth, adminOnly, (req, res) => {
    const name = normalize(req.body?.name);
    if (!valid(name)) return res.status(400).json({ error: 'Tên danh mục cần 2–60 ký tự và không được là Tất cả' });
    if (duplicate(name)) return res.status(409).json({ error: 'Tên danh mục đã tồn tại' });
    const id = randomUUID();
    db.prepare('INSERT INTO categories (id, name, created_at) VALUES (?, ?, ?)').run(id, name, new Date().toISOString());
    changed();
    res.status(201).json({ category: list().find(c => c.id === id) });
  });
  app.patch('/api/admin/categories/:id', auth, adminOnly, (req, res) => {
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
    if (!category) return res.status(404).json({ error: 'Không tìm thấy danh mục' });
    const name = req.body?.name === undefined ? category.name : normalize(req.body.name);
    const active = req.body?.active === undefined ? !!category.active : req.body.active;
    if (!valid(name) || typeof active !== 'boolean') return res.status(400).json({ error: 'Tên hoặc trạng thái danh mục không hợp lệ' });
    if (duplicate(name, category.id)) return res.status(409).json({ error: 'Tên danh mục đã tồn tại' });
    if (!active && lastActive(category)) return res.status(409).json({ error: 'Cần giữ ít nhất một danh mục hoạt động' });
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('UPDATE listings SET category = ? WHERE category = ?').run(name, category.name);
      db.prepare('UPDATE categories SET name = ?, active = ? WHERE id = ?').run(name, active ? 1 : 0, category.id);
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    changed();
    res.json({ category: list().find(c => c.id === category.id) });
  });
  app.delete('/api/admin/categories/:id', auth, adminOnly, (req, res) => {
    const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
    if (!category) return res.status(404).json({ error: 'Không tìm thấy danh mục' });
    if (db.prepare('SELECT 1 FROM listings WHERE category = ? LIMIT 1').get(category.name)) return res.status(409).json({ error: 'Danh mục đã có tin đăng. Hãy chọn ngừng sử dụng để giữ lịch sử' });
    if (lastActive(category)) return res.status(409).json({ error: 'Cần giữ ít nhất một danh mục hoạt động' });
    db.prepare('DELETE FROM categories WHERE id = ?').run(category.id);
    changed();
    res.json({ ok: true });
  });
}
