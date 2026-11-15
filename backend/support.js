import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

export const supportFaq = [
  { question: 'Vì sao tin đăng chưa xuất hiện?', answer: 'Tin mới và nội dung chỉnh sửa cần được quản trị viên duyệt. Xem trạng thái và lý do từ chối trong Tin của tôi; sửa nội dung để gửi duyệt lại.' },
  { question: 'Chấp nhận đề nghị giá có giữ hàng không?', answer: 'Chấp nhận giá chưa giữ hàng. Người mua cần chọn Đặt mua với giá này trước khi đề nghị hết hạn 48 giờ. Sản phẩm được giữ khi tạo đơn thành công.' },
  { question: 'Thanh toán như thế nào?', answer: 'Ứng dụng hiện hỗ trợ gặp trực tiếp hoặc thanh toán khi nhận hàng. Kiểm tra sản phẩm trước khi thanh toán; ứng dụng chưa tích hợp thanh toán trực tuyến.' },
  { question: 'Khi nào được hủy và đánh giá đơn?', answer: 'Người mua có thể hủy khi đơn chờ xác nhận hoặc đã xác nhận. Sau khi người bán xác nhận giao và người mua xác nhận nhận hàng, người mua được đánh giá một lần.' },
  { question: 'Gặp tin vi phạm hoặc cần trợ giúp?', answer: 'Dùng Báo cáo tin trong chi tiết sản phẩm hoặc gửi yêu cầu hỗ trợ kèm nội dung, ảnh minh chứng. Không gửi mật khẩu hay mã xác thực trong yêu cầu.' },
];

export function registerSupport(app, { db, auth, adminOnly, notifications, dataDir }) {
  const directory = process.env.MARKET_SUPPORT_DIR || path.join(dataDir, 'support_uploads');
  fs.mkdirSync(directory, { recursive: true });
  const mimes = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
  const upload = multer({
    storage: multer.diskStorage({ destination: directory, filename: (_req, file, callback) => callback(null, randomUUID() + mimes[file.mimetype]) }),
    limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 4, fieldSize: 20000 },
    fileFilter: (_req, file, callback) => callback(mimes[file.mimetype] ? null : new Error('Ảnh hỗ trợ phải là JPG, PNG hoặc WEBP'), !!mimes[file.mimetype]),
  });
  const get = id => db.prepare('SELECT * FROM support_tickets WHERE id = ?').get(id);
  const canRead = (ticket, user) => ticket && (ticket.user_id === user.id || user.role === 'admin');
  const serialize = ticket => ({
    id: ticket.id, subject: ticket.subject, category: ticket.category, message: ticket.message,
    status: ticket.status, createdAt: ticket.created_at, updatedAt: ticket.updated_at,
    ownerName: db.prepare('SELECT name FROM users WHERE id = ?').get(ticket.user_id)?.name || '',
    attachmentUrl: ticket.image_file ? `/api/support/${ticket.id}/attachment` : null,
  });
  const notifyAdmins = (ticket, title) => {
    for (const admin of db.prepare("SELECT id FROM users WHERE role = 'admin' AND banned = 0 AND id != ?").all(ticket.user_id)) {
      notifications.send(admin.id, 'support', title, ticket.subject, { ticketId: ticket.id });
    }
  };
  app.get('/api/support/faq', (_req, res) => res.json({ faq: supportFaq }));
  const list = (req, res, admin) => {
    const status = String(req.query.status || '');
    const offset = Number(req.query.offset || 0);
    if (!['', 'open', 'in_progress', 'resolved'].includes(status) || !Number.isInteger(offset) || offset < 0) return res.status(400).json({ error: 'Bộ lọc không hợp lệ' });
    const owner = admin ? '' : req.user.id;
    const where = "(? = '' OR user_id = ?) AND (? = '' OR status = ?)";
    const args = [owner, owner, status, status];
    const rows = db.prepare(`SELECT * FROM support_tickets WHERE ${where} ORDER BY updated_at DESC, rowid DESC LIMIT 20 OFFSET ?`).all(...args, offset);
    const total = db.prepare(`SELECT COUNT(*) AS n FROM support_tickets WHERE ${where}`).get(...args).n;
    res.json({ tickets: rows.map(serialize), total, hasMore: offset + rows.length < total });
  };
  app.get('/api/support', auth, (req, res) => list(req, res, false));
  app.get('/api/admin/support', auth, adminOnly, (req, res) => list(req, res, true));
  app.post('/api/support', auth, upload.single('image'), (req, res) => {
    const { subject, message, category } = req.body || {};
    const fail = error => { if (req.file) fs.unlinkSync(req.file.path); return res.status(400).json({ error }); };
    if (typeof subject !== 'string' || subject.trim().length < 5 || subject.trim().length > 120 ||
        typeof message !== 'string' || message.trim().length < 10 || message.trim().length > 4000 ||
        !['Tài khoản', 'Tin đăng', 'Giao dịch', 'Khác'].includes(category)) return fail('Tiêu đề cần 5–120 ký tự, nội dung 10–4000 ký tự và chọn nhóm hỗ trợ');
    if (req.file) {
      const bytes = fs.readFileSync(req.file.path);
      const valid = req.file.mimetype === 'image/jpeg' ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
        : req.file.mimetype === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))
        : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
      if (!valid) return fail('Nội dung ảnh không đúng định dạng');
    }
    const id = randomUUID(), time = new Date().toISOString();
    try {
      db.prepare(`INSERT INTO support_tickets (id, user_id, subject, category, message, image_file, image_mime, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, req.user.id, subject.trim(), category, message.trim(), req.file?.filename || null, req.file?.mimetype || null, time, time);
    } catch (error) { if (req.file) fs.unlinkSync(req.file.path); throw error; }
    const ticket = get(id);
    notifyAdmins(ticket, 'Có yêu cầu hỗ trợ mới');
    res.status(201).json({ ticket: serialize(ticket) });
  });
  app.get('/api/support/:id', auth, (req, res) => {
    const ticket = get(req.params.id);
    if (!canRead(ticket, req.user)) return res.status(404).json({ error: 'Không tìm thấy yêu cầu hỗ trợ' });
    const replies = db.prepare(`SELECT r.id, r.message, r.created_at AS createdAt, u.name AS authorName, u.role AS authorRole
      FROM support_replies r JOIN users u ON u.id = r.author_id WHERE ticket_id = ? ORDER BY r.created_at, r.rowid`).all(ticket.id);
    res.json({ ticket: serialize(ticket), replies });
  });
  app.get('/api/support/:id/attachment', auth, (req, res) => {
    const ticket = get(req.params.id);
    if (!canRead(ticket, req.user) || !ticket.image_file) return res.status(404).json({ error: 'Không tìm thấy ảnh' });
    res.set({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Type': ticket.image_mime });
    res.sendFile(path.join(directory, path.basename(ticket.image_file)));
  });
  app.post('/api/support/:id/replies', auth, (req, res) => {
    const ticket = get(req.params.id);
    if (!canRead(ticket, req.user)) return res.status(404).json({ error: 'Không tìm thấy yêu cầu hỗ trợ' });
    const { message, status } = req.body || {};
    const admin = req.user.role === 'admin';
    if (typeof message !== 'string' || message.trim().length < 3 || message.trim().length > 4000 ||
      (status !== undefined && (!admin || !['open', 'in_progress', 'resolved'].includes(status)))) return res.status(400).json({ error: 'Phản hồi cần 3–4000 ký tự; chỉ admin được đổi trạng thái' });
    if (!admin && ticket.status === 'resolved') return res.status(409).json({ error: 'Mở lại yêu cầu trước khi bổ sung phản hồi' });
    const time = new Date().toISOString();
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare('INSERT INTO support_replies (id, ticket_id, author_id, message, created_at) VALUES (?, ?, ?, ?, ?)').run(randomUUID(), ticket.id, req.user.id, message.trim(), time);
      db.prepare('UPDATE support_tickets SET status = ?, updated_at = ? WHERE id = ?').run(admin ? (status || 'in_progress') : ticket.status, time, ticket.id);
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    if (admin && ticket.user_id !== req.user.id) notifications.send(ticket.user_id, 'support', 'Yêu cầu hỗ trợ có phản hồi', ticket.subject, { ticketId: ticket.id });
    else if (!admin) notifyAdmins(ticket, 'Sinh viên bổ sung yêu cầu hỗ trợ');
    res.status(201).json({ ok: true });
  });
  app.post('/api/support/:id/reopen', auth, (req, res) => {
    const ticket = get(req.params.id);
    if (!ticket || ticket.user_id !== req.user.id) return res.status(404).json({ error: 'Không tìm thấy yêu cầu hỗ trợ' });
    if (ticket.status !== 'resolved') return res.status(409).json({ error: 'Yêu cầu chưa kết thúc' });
    db.prepare("UPDATE support_tickets SET status = 'open', updated_at = ? WHERE id = ?").run(new Date().toISOString(), ticket.id);
    notifyAdmins(ticket, 'Yêu cầu hỗ trợ được mở lại');
    res.json({ ok: true });
  });
}
