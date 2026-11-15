import express from 'express';
import cors from 'cors';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { Server as SocketIOServer } from 'socket.io';
import { registerOffers, expireOffers } from './offers.js';
import { notificationService } from './notifications.js';
import { registerSupport } from './support.js';
import { versionedImageUrl } from './image-version.js';
import { registerCategories } from './categories.js';
import { registerAI } from './ai.js';
import { registerSync } from './sync.js';
import {
  db, seedIfEmpty, hashPassword, verifyPassword, uid, now, code6, isStudentEmail, UPLOAD_DIR, DATA_DIR,
} from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const SECRET = process.env.JWT_SECRET || 'cho-sinh-vien-mvp-secret';
if (process.env.MARKET_DB_DRIVER === 'supabase' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) throw new Error('Supabase mode requires a JWT_SECRET of at least 32 characters');
const PUBLIC_DIR = path.join(__dirname, 'public');

if (process.env.SEED_DEMO === 'true' || (process.env.MARKET_DB_DRIVER !== 'supabase' && process.env.SEED_DEMO !== 'false')) seedIfEmpty();

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, { cors: { origin: true } });
const notifications = notificationService(db, io);

app.use(cors({ origin: true, credentials: true }));
app.use('/api', (_req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.static(PUBLIC_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /^image\/(jpeg|png|webp|gif|svg\+xml)$/i.test(file.mimetype);
    cb(ok ? null : new Error('Chỉ chấp nhận ảnh JPG, PNG, WEBP, GIF, SVG'), ok);
  },
});

function signToken(payload) {
  const user = db.prepare('SELECT token_version FROM users WHERE id = ?').get(payload.sub);
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, tokenVersion: user.token_version, exp: Date.now() + 7 * 86400000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}

function readToken(token) {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(`${header}.${body}`).digest('base64url');
  if (expected !== sig) return null;
  const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
  if (payload.exp && Date.now() > payload.exp) return null;
  return payload;
}

function auth(req, res, next) {
  const raw = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const payload = readToken(raw);
  if (!payload) return res.status(401).json({ error: 'Cần đăng nhập' });
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
  if (!user) return res.status(401).json({ error: 'Tài khoản không tồn tại' });
  if ((payload.tokenVersion ?? 0) !== user.token_version) return res.status(401).json({ error: 'Phiên đã hết hiệu lực. Vui lòng đăng nhập lại' });
  if (user.banned) return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
  req.user = user;
  next();
}

function optionalAuth(req, _res, next) {
  const raw = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const payload = readToken(raw);
  if (payload) {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
    if (user && !user.banned && (payload.tokenVersion ?? 0) === user.token_version) req.user = user;
  }
  next();
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Chỉ quản trị viên được phép' });
  next();
}

function requireVerified(req, res, next) {
  if (req.user.role !== 'admin' && !req.user.verified) {
    return res.status(403).json({ error: 'Cần xác minh sinh viên trước khi thực hiện' });
  }
  next();
}

registerCategories(app, { db, auth, adminOnly, io });
registerAI(app, { auth, db });
registerSync(app, { auth, db });

function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    studentId: u.student_id,
    university: u.university,
    role: u.role,
    verified: !!u.verified,
    banned: !!u.banned,
    studentEmail: !!u.student_email,
    createdAt: u.created_at,
  };
}

function listingRow(row, extra = {}) {
  const seller = db.prepare('SELECT id, name, university, verified FROM users WHERE id = ?').get(row.seller_id);
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    category: row.category,
    condition: row.condition,
    sellerId: row.seller_id,
    sellerName: seller?.name || 'Người bán',
    sellerUniversity: seller?.university || '',
    sellerVerified: !!seller?.verified,
    location: row.location,
    imageUrl: versionedImageUrl(row.image_url, UPLOAD_DIR),
    status: row.status,
    moderationStatus: row.moderation_status,
    moderationReason: row.moderation_reason,
    createdAt: row.created_at,
    ...extra,
  };
}

function orderRow(row) {
  const reviewed = !!db.prepare('SELECT id FROM reviews WHERE order_id = ?').get(row.id);
  const buyer = db.prepare('SELECT name FROM users WHERE id = ?').get(row.buyer_id);
  const seller = db.prepare('SELECT name FROM users WHERE id = ?').get(row.seller_id);
  return {
    id: row.id,
    listingId: row.listing_id,
    title: row.title,
    price: row.price,
    buyerId: row.buyer_id,
    sellerId: row.seller_id,
    buyerName: buyer?.name || '',
    reviewed,
    sellerName: seller?.name || '',
    address: row.address,
    status: row.status,
    createdAt: row.created_at,
  };
}

io.use((socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.query?.token;
  const payload = readToken(token);
  if (!payload) return next(new Error('unauthorized'));
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub);
  if (!user || user.banned || (payload.tokenVersion ?? 0) !== user.token_version) return next(new Error('unauthorized'));
  socket.userId = payload.sub;
  next();
});

io.on('connection', (socket) => {
  socket.join(`user:${socket.userId}`);
  socket.on('chat:send', (data, cb) => {
    try {
      const msg = saveMessage(socket.userId, data.listingId, data.receiverId, data.text);
      io.to(`user:${msg.receiverId}`).emit('chat:new', msg);
      io.to(`user:${msg.senderId}`).emit('chat:new', msg);
      cb?.({ ok: true, message: msg });
    } catch (err) {
      cb?.({ ok: false, error: err.message });
    }
  });
});

function saveMessage(senderId, listingId, receiverId, text) {
  if (typeof text !== 'string' || !text.trim()) throw new Error('Tin nhắn trống hoặc không hợp lệ');
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
  if (!listing) throw new Error('Không tìm thấy sản phẩm');
  const senderUser = db.prepare('SELECT name, banned FROM users WHERE id = ?').get(senderId);
  const receiver = db.prepare('SELECT id, banned FROM users WHERE id = ?').get(receiverId);
  if (!senderUser || senderUser.banned || !receiver || receiver.banned || senderId === receiverId || ![senderId, receiverId].includes(listing.seller_id)) throw new Error('Không thể liên hệ tài khoản này');
  if (senderId !== listing.seller_id && (listing.moderation_status !== 'approved' || listing.status === 'Đã ẩn')) {
    const related = db.prepare('SELECT 1 FROM orders WHERE listing_id = ? AND buyer_id = ?').get(listingId, senderId)
      || db.prepare('SELECT 1 FROM messages WHERE listing_id = ? AND ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?))').get(listingId, senderId, receiverId, receiverId, senderId);
    if (!related) throw new Error('Tin chưa công khai, không thể bắt đầu liên hệ');
  }
  if (String(text).trim().length > 2000) throw new Error('Tin nhắn tối đa 2000 ký tự');
  const id = uid();
  const createdAt = now();
  db.prepare(`
    INSERT INTO messages (id, listing_id, sender_id, receiver_id, text, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, listingId, senderId, receiverId, String(text).trim(), createdAt);
  const sender = db.prepare('SELECT name FROM users WHERE id = ?').get(senderId);
  notifications.send(receiverId, 'chat', `Tin nhắn từ ${sender.name}`, String(text).trim().slice(0, 160), { listingId, otherId: senderId });
  return {
    id, listingId, senderId, receiverId, text: String(text).trim(), createdAt,
    senderName: sender?.name || '',
  };
}

app.get('/api/health', (_req, res) => res.json({ ok: true, name: 'Chợ Sinh Viên API' }));

app.post('/api/orders/:id/review', auth, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn' });
  if (order.buyer_id !== req.user.id) return res.status(403).json({ error: 'Chỉ người mua được đánh giá' });
  if (order.status !== 'Hoàn thành') return res.status(400).json({ error: 'Chỉ đánh giá sau khi hoàn tất giao dịch' });
  const { rating, comment } = req.body || {};
  if (!Number.isInteger(rating) || rating < 1 || rating > 5 || typeof comment !== 'string' || comment.trim().length < 3 || comment.trim().length > 1000) {
    return res.status(400).json({ error: 'Chọn 1–5 sao và nhập nhận xét từ 3 đến 1000 ký tự' });
  }
  if (db.prepare('SELECT id FROM reviews WHERE order_id = ?').get(order.id)) return res.status(409).json({ error: 'Đơn hàng đã được đánh giá' });
  const id = uid();
  db.prepare('INSERT INTO reviews (id, order_id, reviewer_id, seller_id, rating, comment, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(id, order.id, req.user.id, order.seller_id, rating, comment.trim(), now());
  res.status(201).json({ id, message: 'Đã gửi đánh giá' });
});

app.get('/api/users/:id/reviews', (req, res) => {
  const reviews = db.prepare(`SELECT r.id, r.rating, r.comment, r.created_at AS createdAt, u.name AS reviewerName
    FROM reviews r JOIN users u ON u.id = r.reviewer_id WHERE r.seller_id = ? AND r.hidden = 0 ORDER BY r.created_at DESC`).all(req.params.id);
  res.json({ reviews, count: reviews.length, average: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0 });
});

app.get('/api/admin/reviews', auth, adminOnly, (_req, res) => {
  res.json({ reviews: db.prepare('SELECT * FROM reviews ORDER BY created_at DESC').all() });
});

app.patch('/api/admin/reviews/:id', auth, adminOnly, (req, res) => {
  if (typeof req.body?.hidden !== 'boolean') return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
  const result = db.prepare('UPDATE reviews SET hidden = ? WHERE id = ?').run(req.body.hidden ? 1 : 0, req.params.id);
  if (!result.changes) return res.status(404).json({ error: 'Không tìm thấy đánh giá' });
  res.json({ ok: true });
});

app.post('/api/auth/register', (req, res) => {
  const { email, password, name, studentId, university } = req.body || {};
  if (!email || !password || !name) return res.status(400).json({ error: 'Thiếu email, mật khẩu hoặc họ tên' });
  if (String(password).length < 6) return res.status(400).json({ error: 'Mật khẩu tối thiểu 6 ký tự' });
  const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(String(email).toLowerCase().trim());
  if (exists) return res.status(409).json({ error: 'Email đã được đăng ký' });
  const id = uid();
  const verify = code6();
  const studentEmail = isStudentEmail(email) ? 1 : 0;
  db.prepare(`
    INSERT INTO users (id, email, password_hash, name, student_id, university, role, verified, banned, student_email, verify_code, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 'student', 0, 0, ?, ?, ?)
  `).run(
    id,
    String(email).toLowerCase().trim(),
    hashPassword(password),
    String(name).trim(),
    studentId ? String(studentId).trim() : null,
    university ? String(university).trim() : null,
    studentEmail,
    verify,
    now(),
  );
  res.status(201).json({
    message: 'Đăng ký thành công. Nhập mã xác minh để kích hoạt tài khoản sinh viên.',
    verifyCode: verify,
    hint: 'Bản đồ án demo trả mã trên API vì chưa gắn SMTP. Production nên gửi email.',
    studentEmail: !!studentEmail,
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email || '').toLowerCase().trim());
  if (!user || !verifyPassword(String(password || ''), user.password_hash)) {
    return res.status(401).json({ error: 'Email hoặc mật khẩu không đúng' });
  }
  if (user.banned) return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
  res.json({ token: signToken({ sub: user.id, role: user.role }), user: publicUser(user) });
});

app.post('/api/auth/verify', auth, (req, res) => {
  const { code } = req.body || {};
  if (req.user.verified) return res.json({ user: publicUser(req.user), message: 'Đã xác minh trước đó' });
  if (String(code || '') !== req.user.verify_code) return res.status(400).json({ error: 'Mã xác minh không đúng' });
  db.prepare('UPDATE users SET verified = 1, verify_code = NULL WHERE id = ?').run(req.user.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: publicUser(user), message: 'Xác minh sinh viên thành công' });
});

app.post('/api/auth/resend-code', auth, (req, res) => {
  if (req.user.verified) return res.json({ message: 'Tài khoản đã xác minh' });
  const verify = code6();
  db.prepare('UPDATE users SET verify_code = ? WHERE id = ?').run(verify, req.user.id);
  res.json({ message: 'Đã tạo mã mới', verifyCode: verify });
});

app.get('/api/me', auth, (req, res) => res.json({ user: publicUser(req.user) }));

app.patch('/api/me', auth, (req, res) => {
  const { name, studentId, university } = req.body || {};
  if ((name !== undefined && (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100)) ||
      (studentId !== undefined && (typeof studentId !== 'string' || studentId.trim().length > 50)) ||
      (university !== undefined && (typeof university !== 'string' || university.trim().length > 200))) {
    return res.status(400).json({ error: 'Họ tên cần 2–100 ký tự, mã sinh viên tối đa 50, trường tối đa 200 ký tự' });
  }
  db.prepare('UPDATE users SET name = ?, student_id = ?, university = ? WHERE id = ?')
    .run(name === undefined ? req.user.name : name.trim(), studentId === undefined ? req.user.student_id : studentId.trim(), university === undefined ? req.user.university : university.trim(), req.user.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: publicUser(user) });
});

app.post('/api/me/password', auth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || newPassword.length < 8 || newPassword.length > 128) {
    return res.status(400).json({ error: 'Mật khẩu mới cần từ 8 đến 128 ký tự' });
  }
  if (!verifyPassword(currentPassword, req.user.password_hash)) return res.status(400).json({ error: 'Mật khẩu hiện tại không đúng' });
  if (currentPassword === newPassword) return res.status(400).json({ error: 'Mật khẩu mới phải khác mật khẩu hiện tại' });
  db.prepare('UPDATE users SET password_hash = ?, token_version = token_version + 1 WHERE id = ?').run(hashPassword(newPassword), req.user.id);
  io.in(`user:${req.user.id}`).disconnectSockets(true);
  res.json({ message: 'Đã đổi mật khẩu. Vui lòng đăng nhập lại trên các thiết bị' });
});

app.get('/api/listings', optionalAuth, (req, res) => {
  const q = String(req.query.q || '').toLowerCase();
  const category = String(req.query.category || '');
  let rows = db.prepare(`
    SELECT * FROM listings WHERE status = 'Đang bán' AND moderation_status = 'approved' ORDER BY created_at DESC
  `).all();
  if (category && category !== 'Tất cả') rows = rows.filter((r) => r.category === category);
  const { minPrice, maxPrice, condition, location, university, sort = 'newest' } = req.query;
  const minimum = minPrice === undefined || minPrice === '' ? null : Number(minPrice);
  const maximum = maxPrice === undefined || maxPrice === '' ? null : Number(maxPrice);
  if ((minimum !== null && (!Number.isFinite(minimum) || minimum < 0)) ||
      (maximum !== null && (!Number.isFinite(maximum) || maximum < 0)) ||
      (minimum !== null && maximum !== null && minimum > maximum) ||
      !['newest', 'price_asc', 'price_desc'].includes(sort)) {
    return res.status(400).json({ error: 'Khoảng giá hoặc cách sắp xếp không hợp lệ' });
  }
  if (minimum !== null) rows = rows.filter(r => r.price >= minimum);
  if (maximum !== null) rows = rows.filter(r => r.price <= maximum);
  if (condition) rows = rows.filter(r => r.condition === condition);
  if (location) rows = rows.filter(r => r.location.toLowerCase().includes(String(location).toLowerCase().trim()));
  if (university) rows = rows.filter(r => {
    const seller = db.prepare('SELECT university FROM users WHERE id = ?').get(r.seller_id);
    return (seller?.university || '').toLowerCase().includes(String(university).toLowerCase().trim());
  });
  if (sort === 'price_asc') rows.sort((a, b) => a.price - b.price);
  if (sort === 'price_desc') rows.sort((a, b) => b.price - a.price);
  if (q) {
    rows = rows.filter((r) => `${r.title} ${r.description} ${r.location}`.toLowerCase().includes(q));
  }
  const favs = new Set();
  if (req.user) {
    for (const f of db.prepare('SELECT listing_id FROM favorites WHERE user_id = ?').all(req.user.id)) {
      favs.add(f.listing_id);
    }
  }
  res.json({ listings: rows.map((r) => listingRow(r, { favorite: favs.has(r.id) })) });
});

app.get('/api/listings/:id', optionalAuth, (req, res) => {
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
  if (row.moderation_status !== 'approved' || row.status === 'Đã ẩn') {
    const user = req.user;
    const related = user && (db.prepare('SELECT 1 FROM orders WHERE listing_id = ? AND (buyer_id = ? OR seller_id = ?)').get(row.id, user.id, user.id)
      || db.prepare('SELECT 1 FROM messages WHERE listing_id = ? AND (sender_id = ? OR receiver_id = ?)').get(row.id, user.id, user.id));
    if (!user || (user.id !== row.seller_id && user.role !== 'admin' && !related)) return res.status(404).json({ error: 'Tin chưa công khai hoặc đã bị ẩn' });
  }
  let favorite = false;
  if (req.user) {
    favorite = !!db.prepare('SELECT 1 FROM favorites WHERE user_id = ? AND listing_id = ?').get(req.user.id, row.id);
  }
  res.json({ listing: listingRow(row, { favorite }) });
});

app.post('/api/listings', auth, requireVerified, upload.single('image'), (req, res) => {
  const { title, description, price, category, condition, location } = req.body || {};
  if (!db.prepare('SELECT 1 FROM categories WHERE name = ? AND active = 1').get(category || 'Khác')) return res.status(400).json({ error: 'Chọn danh mục đang hoạt động' });
  if (!title || String(title).trim().length < 4) return res.status(400).json({ error: 'Tên sản phẩm tối thiểu 4 ký tự' });
  const n = Number(price);
  if (!Number.isFinite(n) || n <= 0) return res.status(400).json({ error: 'Giá không hợp lệ' });
  if (!location) return res.status(400).json({ error: 'Nhập khu vực giao dịch' });
  if (!description || String(description).trim().length < 10) return res.status(400).json({ error: 'Mô tả tối thiểu 10 ký tự' });
  const id = uid();
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;
  db.prepare(`
    INSERT INTO listings (id, title, description, price, category, condition, seller_id, location, image_url, status, created_at, moderation_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Chờ duyệt', ?, 'pending')
  `).run(id, title.trim(), description.trim(), Math.round(n), category || 'Khác', condition || 'Tốt', req.user.id, location.trim(), imageUrl, now());
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(id);
  res.status(201).json({ listing: listingRow(row) });
});

app.put('/api/listings/:id', auth, upload.single('image'), (req, res) => {
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy tin' });
  if (row.seller_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Không có quyền sửa tin này' });
  const { title, description, price, category, condition, location, status } = req.body || {};
  if (!db.prepare('SELECT 1 FROM categories WHERE name = ? AND active = 1').get(category ?? row.category)) return res.status(400).json({ error: 'Danh mục đã ngừng sử dụng. Hãy chọn danh mục khác' });
  if (status !== undefined) return res.status(400).json({ error: 'Dùng chức năng quản lý trạng thái để ẩn/hiện tin' });
  const updatedTitle = title ?? row.title;
  const updatedDescription = description ?? row.description;
  const updatedPrice = price == null ? row.price : Number(price);
  const updatedLocation = location ?? row.location;
  if (typeof updatedTitle !== 'string' || updatedTitle.trim().length < 4 || updatedTitle.length > 200 ||
      typeof updatedDescription !== 'string' || updatedDescription.trim().length < 10 || updatedDescription.length > 10000 ||
      !Number.isSafeInteger(updatedPrice) || updatedPrice <= 0 || typeof updatedLocation !== 'string' || !updatedLocation.trim()) {
    return res.status(400).json({ error: 'Kiểm tra tên, mô tả, giá và khu vực giao dịch' });
  }
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : row.image_url;
  db.prepare(`
    UPDATE listings SET title=?, description=?, price=?, category=?, condition=?, location=?, image_url=?, status=?, moderation_status='pending', moderation_reason=''
    WHERE id=?
  `).run(
    updatedTitle.trim(),
    updatedDescription.trim(),
    updatedPrice,
    category ?? row.category,
    condition ?? row.condition,
    updatedLocation.trim(),
    imageUrl,
    ['Đã đặt trước', 'Đã bán'].includes(row.status) ? row.status : 'Chờ duyệt',
    row.id,
  );
  res.json({ listing: listingRow(db.prepare('SELECT * FROM listings WHERE id = ?').get(row.id)) });
});

app.patch('/api/listings/:id/status', auth, (req, res) => {
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy tin' });
  if (row.seller_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ error: 'Không có quyền' });
  const status = req.body?.status;
  if (!['Đang bán', 'Đã ẩn'].includes(status)) {
    return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
  }
  if (row.moderation_status !== 'approved') return res.status(409).json({ error: 'Tin cần được quản trị viên duyệt trước' });
  if (status === 'Đang bán' && (row.status === 'Đã bán' || db.prepare("SELECT 1 FROM orders WHERE listing_id = ? AND status NOT IN ('Đã hủy', 'Đã từ chối')").get(row.id))) {
    return res.status(409).json({ error: 'Tin đang có giao dịch hoặc đã bán, không thể đăng lại' });
  }
  db.prepare('UPDATE listings SET status = ? WHERE id = ?').run(status, row.id);
  notifications.send(row.seller_id, 'listing', 'Trạng thái tin đăng', `${row.title}: ${status}`, { listingId: row.id });
  res.json({ listing: listingRow(db.prepare('SELECT * FROM listings WHERE id = ?').get(row.id)) });
});

app.get('/api/me/listings', auth, (req, res) => {
  const rows = db.prepare('SELECT * FROM listings WHERE seller_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ listings: rows.map((r) => listingRow(r)) });
});

app.post('/api/listings/:id/favorite', auth, (req, res) => {
  const row = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
  const exists = db.prepare('SELECT 1 FROM favorites WHERE user_id = ? AND listing_id = ?').get(req.user.id, row.id);
  if (exists) db.prepare('DELETE FROM favorites WHERE user_id = ? AND listing_id = ?').run(req.user.id, row.id);
  else db.prepare('INSERT INTO favorites (user_id, listing_id) VALUES (?, ?)').run(req.user.id, row.id);
  res.json({ favorite: !exists });
});

app.get('/api/favorites', auth, (req, res) => {
  const rows = db.prepare(`
    SELECT l.* FROM listings l JOIN favorites f ON f.listing_id = l.id
    WHERE f.user_id = ? AND l.moderation_status = 'approved' AND l.status != 'Đã ẩn' ORDER BY l.created_at DESC
  `).all(req.user.id);
  res.json({ listings: rows.map((r) => listingRow(r, { favorite: true })) });
});

notifications.register(app, auth);
registerSupport(app, { db, auth, adminOnly, notifications, dataDir: DATA_DIR });
registerOffers(app, { db, auth, requireVerified, io, notifications });

app.post('/api/orders', auth, requireVerified, (req, res) => {
  const { listingId, address, offerId } = req.body || {};
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
  if (!listing) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
  if (listing.seller_id === req.user.id) return res.status(400).json({ error: 'Không thể tự mua tin của mình' });
  if (listing.status !== 'Đang bán') return res.status(400).json({ error: 'Sản phẩm không còn để đặt mua' });
  if (listing.moderation_status !== 'approved') return res.status(409).json({ error: 'Sản phẩm chưa được duyệt' });
  if (!address || !String(address).trim()) return res.status(400).json({ error: 'Nhập địa điểm giao dịch' });
  const busy = db.prepare(`
    SELECT 1 FROM orders WHERE listing_id = ? AND status NOT IN ('Đã hủy', 'Đã từ chối')
  `).get(listing.id);
  if (busy) return res.status(409).json({ error: 'Sản phẩm đã được đặt' });
  expireOffers(db);
  let price = listing.price;
  if (offerId) {
    const offer = db.prepare('SELECT * FROM price_offers WHERE id = ?').get(offerId);
    if (!offer || offer.listing_id !== listing.id || offer.buyer_id !== req.user.id || offer.seller_id !== listing.seller_id || offer.status !== 'accepted') {
      return res.status(409).json({ error: 'Giá thương lượng chưa được chấp nhận hoặc đã hết hiệu lực' });
    }
    price = offer.amount;
  }
  const id = uid();
  db.exec('BEGIN IMMEDIATE');
  try {
  const reserved = db.prepare("UPDATE listings SET status = 'Đã đặt trước' WHERE id = ? AND status = 'Đang bán'").run(listing.id);
  if (!reserved.changes) { db.exec('ROLLBACK'); return res.status(409).json({ error: 'Sản phẩm vừa được người khác đặt' }); }
  db.prepare(`
    INSERT INTO orders (id, listing_id, title, price, buyer_id, seller_id, address, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'Chờ xác nhận', ?)
  `).run(id, listing.id, listing.title, price, req.user.id, listing.seller_id, String(address).trim(), now());
  db.prepare(`UPDATE price_offers SET status = CASE WHEN id = ? THEN 'used' ELSE 'expired' END WHERE listing_id = ? AND status IN ('pending', 'accepted')`).run(offerId || '', listing.id);
  db.exec('COMMIT');
  } catch (error) { db.exec('ROLLBACK'); throw error; }
  const order = orderRow(db.prepare('SELECT * FROM orders WHERE id = ?').get(id));
  io.to(`user:${listing.seller_id}`).emit('order:new', order);
  notifications.send(listing.seller_id, 'order', 'Có đơn mua mới', `${listing.title} — chờ xác nhận`, { orderId: id, listingId: listing.id });
  res.status(201).json({ order });
});

app.get('/api/orders', auth, (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM orders WHERE buyer_id = ? OR seller_id = ? ORDER BY created_at DESC
  `).all(req.user.id, req.user.id);
  res.json({ orders: rows.map(orderRow) });
});

app.patch('/api/orders/:id', auth, (req, res) => {
  const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy đơn' });
  const status = req.body?.status;
  const seller = req.user.id === row.seller_id || req.user.role === 'admin';
  const buyer = req.user.id === row.buyer_id;
  const allowed = {
    'Đã từ chối': seller && row.status === 'Chờ xác nhận',
    'Đã xác nhận': seller && row.status === 'Chờ xác nhận',
    'Chờ người mua nhận': seller && row.status === 'Đã xác nhận',
    'Hoàn thành': buyer && row.status === 'Chờ người mua nhận',
    'Đã hủy': buyer && ['Chờ xác nhận', 'Đã xác nhận'].includes(row.status),
  };
  if (!allowed[status] && req.user.role !== 'admin') {
    return res.status(400).json({ error: 'Không thể cập nhật trạng thái này' });
  }
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, row.id);
  if (status === 'Đã hủy' || status === 'Đã từ chối') {
    db.prepare("UPDATE listings SET status = CASE moderation_status WHEN 'approved' THEN 'Đang bán' WHEN 'pending' THEN 'Chờ duyệt' WHEN 'rejected' THEN 'Bị từ chối' ELSE 'Đã ẩn' END WHERE id = ? AND status = 'Đã đặt trước'").run(row.listing_id);
  }
  if (status === 'Hoàn thành') {
    db.prepare("UPDATE listings SET status = 'Đã bán' WHERE id = ?").run(row.listing_id);
  }
  const order = orderRow(db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id));
  io.to(`user:${row.buyer_id}`).emit('order:update', order);
  io.to(`user:${row.seller_id}`).emit('order:update', order);
  for (const recipient of [row.buyer_id, row.seller_id].filter(id => id !== req.user.id)) {
    notifications.send(recipient, 'order', 'Đơn hàng được cập nhật', `${row.title}: ${status}`, { orderId: row.id, listingId: row.listing_id });
  }
  res.json({ order });
});

app.get('/api/chats', auth, (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM messages WHERE sender_id = ? OR receiver_id = ? ORDER BY created_at DESC
  `).all(req.user.id, req.user.id);
  const seen = new Set();
  const chats = [];
  for (const m of rows) {
    const other = m.sender_id === req.user.id ? m.receiver_id : m.sender_id;
    const key = `${m.listing_id}|${other}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(m.listing_id);
    const otherUser = db.prepare('SELECT name FROM users WHERE id = ?').get(other);
    chats.push({
      listingId: m.listing_id,
      listingTitle: listing?.title || 'Sản phẩm',
      otherId: other,
      otherName: otherUser?.name || 'Người dùng',
      lastText: m.text,
      createdAt: m.created_at,
    });
  }
  res.json({ chats });
});

app.get('/api/chats/:listingId/:otherId', auth, (req, res) => {
  const rows = db.prepare(`
    SELECT * FROM messages
    WHERE listing_id = ? AND (
      (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
    )
    ORDER BY created_at ASC
  `).all(req.params.listingId, req.user.id, req.params.otherId, req.params.otherId, req.user.id);
  res.json({
    messages: rows.map((m) => ({
      id: m.id,
      listingId: m.listing_id,
      senderId: m.sender_id,
      receiverId: m.receiver_id,
      text: m.text,
      createdAt: m.created_at,
    })),
  });
});

app.post('/api/chats/:listingId/:otherId', auth, (req, res) => {
  try {
    const msg = saveMessage(req.user.id, req.params.listingId, req.params.otherId, req.body?.text);
    io.to(`user:${msg.receiverId}`).emit('chat:new', msg);
    res.status(201).json({ message: msg });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/reports', auth, (req, res) => {
  const { listingId, targetUserId, reason } = req.body || {};
  if (!reason || String(reason).trim().length < 8) return res.status(400).json({ error: 'Lý do tối thiểu 8 ký tự' });
  const id = uid();
  db.prepare(`
    INSERT INTO reports (id, reporter_id, listing_id, target_user_id, reason, status, created_at)
    VALUES (?, ?, ?, ?, ?, 'Chờ xử lý', ?)
  `).run(id, req.user.id, listingId || null, targetUserId || null, String(reason).trim(), now());
  res.status(201).json({ ok: true, id });
});

app.get('/api/admin/stats', auth, adminOnly, (_req, res) => {
  const users = db.prepare('SELECT COUNT(*) AS n FROM users').get().n;
  const verified = db.prepare('SELECT COUNT(*) AS n FROM users WHERE verified = 1').get().n;
  const pendingVerify = db.prepare('SELECT COUNT(*) AS n FROM users WHERE verified = 0 AND role = ?').get('student').n;
  const listings = db.prepare('SELECT COUNT(*) AS n FROM listings').get().n;
  const selling = db.prepare("SELECT COUNT(*) AS n FROM listings WHERE status = 'Đang bán'").get().n;
  const orders = db.prepare('SELECT COUNT(*) AS n FROM orders').get().n;
  const reports = db.prepare("SELECT COUNT(*) AS n FROM reports WHERE status = 'Chờ xử lý'").get().n;
  const pendingListings = db.prepare("SELECT COUNT(*) AS n FROM listings WHERE moderation_status = 'pending'").get().n;
  res.json({ users, verified, pendingVerify, listings, selling, orders, reports, pendingListings });
});

app.get('/api/admin/users', auth, adminOnly, (_req, res) => {
  const rows = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
  res.json({ users: rows.map(publicUser) });
});

app.patch('/api/admin/users/:id', auth, adminOnly, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Không tìm thấy người dùng' });
  const { verified, banned, role } = req.body || {};
  db.prepare('UPDATE users SET verified = COALESCE(?, verified), banned = COALESCE(?, banned), role = COALESCE(?, role) WHERE id = ?')
    .run(
      verified == null ? null : (verified ? 1 : 0),
      banned == null ? null : (banned ? 1 : 0),
      role || null,
      user.id,
    );
  res.json({ user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(user.id)) });
});

app.get('/api/admin/listings', auth, adminOnly, (_req, res) => {
  const rows = db.prepare('SELECT * FROM listings ORDER BY created_at DESC').all();
  res.json({ listings: rows.map((r) => listingRow(r)) });
});

app.get('/api/admin/listings/:id/moderation', auth, adminOnly, (req, res) => {
  const logs = db.prepare(`SELECT m.id, m.action, m.reason, m.created_at AS createdAt, u.name AS adminName
    FROM moderation_logs m JOIN users u ON u.id = m.admin_id WHERE m.listing_id = ? ORDER BY m.created_at DESC, m.rowid DESC`).all(req.params.id);
  res.json({ logs });
});

app.post('/api/admin/listings/:id/moderation', auth, adminOnly, (req, res) => {
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Không tìm thấy tin' });
  if (listing.moderation_status !== 'pending') return res.status(409).json({ error: 'Tin không còn chờ duyệt. Hãy tải lại danh sách' });
  const { action, reason = '' } = req.body || {};
  if (!['approve', 'reject'].includes(action) || typeof reason !== 'string' || reason.trim().length > 1000 || (action === 'reject' && reason.trim().length < 8)) {
    return res.status(400).json({ error: 'Khi từ chối cần nhập lý do từ 8 đến 1000 ký tự' });
  }
  const order = db.prepare("SELECT status FROM orders WHERE listing_id = ? AND status NOT IN ('Đã hủy', 'Đã từ chối') LIMIT 1").get(listing.id);
  const sellingStatus = order ? (order.status === 'Hoàn thành' ? 'Đã bán' : 'Đã đặt trước') : 'Đang bán';
  const status = action === 'approve' ? sellingStatus : (order ? sellingStatus : 'Bị từ chối');
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('UPDATE listings SET moderation_status = ?, moderation_reason = ?, status = ? WHERE id = ?')
      .run(action === 'approve' ? 'approved' : 'rejected', reason.trim(), status, listing.id);
    db.prepare('INSERT INTO moderation_logs (id, listing_id, admin_id, action, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(uid(), listing.id, req.user.id, action, reason.trim(), now());
    db.exec('COMMIT');
  } catch (error) { db.exec('ROLLBACK'); throw error; }
  notifications.send(listing.seller_id, 'listing', action === 'approve' ? 'Tin đăng đã được duyệt' : 'Tin đăng bị từ chối', `${listing.title}${reason.trim() ? ': ' + reason.trim() : ''}`, { listingId: listing.id });
  res.json({ listing: listingRow(db.prepare('SELECT * FROM listings WHERE id = ?').get(listing.id)) });
});

app.delete('/api/admin/listings/:id', auth, adminOnly, (req, res) => {
  const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(req.params.id);
  if (!listing) return res.status(404).json({ error: 'Không tìm thấy tin' });
  db.prepare("UPDATE listings SET status = 'Đã ẩn', moderation_status = 'removed', moderation_reason = 'Tin đã bị quản trị viên ẩn' WHERE id = ?").run(req.params.id);
  db.prepare('INSERT INTO moderation_logs (id, listing_id, admin_id, action, reason, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run(uid(), listing.id, req.user.id, 'remove', 'Tin đã bị quản trị viên ẩn', now());
  notifications.send(listing.seller_id, 'listing', 'Tin đăng đã bị ẩn', `${listing.title} đã được quản trị viên ẩn.`, { listingId: listing.id });
  res.json({ ok: true });
});

app.get('/api/admin/orders', auth, adminOnly, (_req, res) => {
  const rows = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json({ orders: rows.map(orderRow) });
});

app.get('/api/admin/reports', auth, adminOnly, (_req, res) => {
  const rows = db.prepare('SELECT * FROM reports ORDER BY created_at DESC').all();
  res.json({
    reports: rows.map((r) => ({
      id: r.id,
      reporterId: r.reporter_id,
      listingId: r.listing_id,
      targetUserId: r.target_user_id,
      reason: r.reason,
      status: r.status,
      adminNote: r.admin_note,
      createdAt: r.created_at,
    })),
  });
});

app.patch('/api/admin/reports/:id', auth, adminOnly, (req, res) => {
  const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id);
  if (!report) return res.status(404).json({ error: 'Không tìm thấy báo cáo' });
  const { status, adminNote } = req.body || {};
  db.prepare('UPDATE reports SET status = COALESCE(?, status), admin_note = COALESCE(?, admin_note) WHERE id = ?')
    .run(status || null, adminNote || null, req.params.id);
  notifications.send(report.reporter_id, 'report', 'Báo cáo được cập nhật', `${status || report.status}${adminNote ? ': ' + String(adminNote).slice(0, 500) : ''}`, report.listing_id ? { listingId: report.listing_id } : {});
  res.json({ ok: true });
});

app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || 'Lỗi máy chủ' });
});

app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

server.listen(PORT, () => {
  console.log(`Chợ Sinh Viên chạy tại http://127.0.0.1:${server.address().port}`);
});
