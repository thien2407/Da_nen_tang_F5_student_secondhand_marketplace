import { randomUUID } from 'node:crypto';

export function notificationService(db, io) {
  const serialize = row => ({
    id: row.id, kind: row.kind, title: row.title, body: row.body,
    data: JSON.parse(row.data_json), readAt: row.read_at, createdAt: row.created_at,
  });
  const send = (userId, kind, title, body, data = {}) => {
    const id = randomUUID();
    db.prepare(`INSERT INTO notifications (id, user_id, kind, title, body, data_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`)
      .run(id, userId, kind, title, body, JSON.stringify(data), new Date().toISOString());
    const notification = serialize(db.prepare('SELECT * FROM notifications WHERE id = ?').get(id));
    io.to(`user:${userId}`).emit('notification:new', notification);
    return notification;
  };
  const register = (app, auth) => {
    app.get('/api/notifications', auth, (req, res) => {
      const limit = Number(req.query.limit ?? 20);
      const offset = Number(req.query.offset ?? 0);
      if (!Number.isInteger(limit) || limit < 1 || limit > 100 || !Number.isInteger(offset) || offset < 0) return res.status(400).json({ error: 'Phân trang không hợp lệ' });
      const notifications = db.prepare(`SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, rowid DESC LIMIT ? OFFSET ?`).all(req.user.id, limit, offset).map(serialize);
      const total = db.prepare('SELECT COUNT(*) AS n FROM notifications WHERE user_id = ?').get(req.user.id).n;
      const unreadCount = db.prepare('SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND read_at IS NULL').get(req.user.id).n;
      res.json({ notifications, total, unreadCount, hasMore: offset + notifications.length < total });
    });
    app.patch('/api/notifications/read-all', auth, (req, res) => {
      db.prepare('UPDATE notifications SET read_at = ? WHERE user_id = ? AND read_at IS NULL').run(new Date().toISOString(), req.user.id);
      io.to(`user:${req.user.id}`).emit('notification:read');
      res.json({ ok: true });
    });
    app.patch('/api/notifications/:id/read', auth, (req, res) => {
      const result = db.prepare('UPDATE notifications SET read_at = COALESCE(read_at, ?) WHERE id = ? AND user_id = ?').run(new Date().toISOString(), req.params.id, req.user.id);
      if (!result.changes) return res.status(404).json({ error: 'Không tìm thấy thông báo' });
      io.to(`user:${req.user.id}`).emit('notification:read');
      res.json({ ok: true });
    });
  };
  return { send, register };
}
