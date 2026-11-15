import { DatabaseSync } from 'node:sqlite';
import { openPostgres } from './postgres.js';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, 'data');
export const UPLOAD_DIR = path.join(__dirname, 'uploads');
const DB_PATH = process.env.MARKET_DB_PATH || path.join(DATA_DIR, 'market.db');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const db = ['supabase', 'pglite'].includes(process.env.MARKET_DB_DRIVER) ? openPostgres() : new DatabaseSync(DB_PATH);

if (db.driver !== 'postgres') db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY,
    order_id TEXT UNIQUE NOT NULL REFERENCES orders(id),
    reviewer_id TEXT NOT NULL REFERENCES users(id),
    seller_id TEXT NOT NULL REFERENCES users(id),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    student_id TEXT,
    university TEXT,
    role TEXT NOT NULL DEFAULT 'student',
    verified INTEGER NOT NULL DEFAULT 0,
    banned INTEGER NOT NULL DEFAULT 0,
    student_email INTEGER NOT NULL DEFAULT 0,
    verify_code TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS listings (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL,
    category TEXT NOT NULL,
    condition TEXT NOT NULL,
    seller_id TEXT NOT NULL,
    location TEXT NOT NULL,
    image_url TEXT,
    status TEXT NOT NULL DEFAULT 'Đang bán',
    created_at TEXT NOT NULL,
    FOREIGN KEY (seller_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    title TEXT NOT NULL,
    price INTEGER NOT NULL,
    buyer_id TEXT NOT NULL,
    seller_id TEXT NOT NULL,
    address TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Chờ xác nhận',
    created_at TEXT NOT NULL,
    FOREIGN KEY (listing_id) REFERENCES listings(id),
    FOREIGN KEY (buyer_id) REFERENCES users(id),
    FOREIGN KEY (seller_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS messages (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS favorites (
    user_id TEXT NOT NULL,
    listing_id TEXT NOT NULL,
    PRIMARY KEY (user_id, listing_id)
  );

  CREATE TABLE IF NOT EXISTS reports (
    id TEXT PRIMARY KEY,
    reporter_id TEXT NOT NULL,
    listing_id TEXT,
    target_user_id TEXT,
    reason TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Chờ xử lý',
    admin_note TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS price_offers (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL REFERENCES listings(id),
    buyer_id TEXT NOT NULL REFERENCES users(id),
    seller_id TEXT NOT NULL REFERENCES users(id),
    proposer_id TEXT NOT NULL REFERENCES users(id),
    parent_id TEXT REFERENCES price_offers(id),
    amount INTEGER NOT NULL CHECK (amount > 0),
    status TEXT NOT NULL DEFAULT 'pending',
    created_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS offers_participants ON price_offers(buyer_id, seller_id, listing_id);

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    data_json TEXT NOT NULL DEFAULT '{}',
    read_at TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS notifications_user ON notifications(user_id, created_at DESC);

  CREATE TABLE IF NOT EXISTS moderation_logs (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL REFERENCES listings(id),
    admin_id TEXT NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS support_tickets (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    subject TEXT NOT NULL,
    category TEXT NOT NULL,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open',
    image_file TEXT,
    image_mime TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS support_replies (
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL REFERENCES support_tickets(id),
    author_id TEXT NOT NULL REFERENCES users(id),
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS support_owner ON support_tickets(user_id, updated_at DESC);

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL COLLATE NOCASE,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );
`);

// Additive migration preserves accounts in databases created before password changes.
if (db.driver !== 'postgres' && !db.prepare('PRAGMA table_info(users)').all().some(column => column.name === 'token_version')) {
  db.exec('ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 0');
}
const listingColumns = new Set(db.driver === 'postgres' ? ['moderation_status', 'moderation_reason'] : db.prepare('PRAGMA table_info(listings)').all().map(column => column.name));
if (!listingColumns.has('moderation_status')) db.exec("ALTER TABLE listings ADD COLUMN moderation_status TEXT NOT NULL DEFAULT 'approved'");
if (!listingColumns.has('moderation_reason')) db.exec("ALTER TABLE listings ADD COLUMN moderation_reason TEXT NOT NULL DEFAULT ''");

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const check = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(check, 'hex'));
}

export function uid() {
  return crypto.randomUUID();
}

export function now() {
  return new Date().toISOString();
}

export function code6() {
  return String(crypto.randomInt(100000, 1000000));
}

export function isStudentEmail(email) {
  return /\.edu\.vn$/i.test(email) || /@student\./i.test(email);
}

function writeSeedSvg(name, label, color) {
  const file = path.join(UPLOAD_DIR, name);
  if (fs.existsSync(file)) return `/uploads/${name}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">
    <rect width="100%" height="100%" fill="${color}"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
      font-family="Segoe UI, sans-serif" font-size="36" fill="#fff">${label}</text>
  </svg>`;
  fs.writeFileSync(file, svg);
  return `/uploads/${name}`;
}

export function seedIfEmpty() {
  const count = Number(db.prepare('SELECT COUNT(*) AS n FROM users').get().n);
  if (count > 0) return;

  const adminId = uid();
  const anId = uid();
  const binhId = uid();
  const sellerIds = [uid(), uid(), uid(), uid()];
  const t = now();

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, name, student_id, university, role, verified, banned, student_email, verify_code, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, NULL, ?)
  `);

  insertUser.run(adminId, 'admin@chosinhvien.vn', hashPassword('Admin123!'), 'Quản trị viên', 'ADMIN', 'Chợ Sinh Viên', 'admin', 1, 0, t);
  insertUser.run(anId, 'an@student.edu.vn', hashPassword('Student123!'), 'An Nguyễn', 'SV001', 'Đại học Đà Nẵng', 'student', 1, 1, t);
  insertUser.run(binhId, 'binh@student.edu.vn', hashPassword('Student123!'), 'Bình Lê', 'SV002', 'Đại học Bách khoa Đà Nẵng', 'student', 1, 1, t);
  insertUser.run(sellerIds[0], 'hoa@student.edu.vn', hashPassword('Student123!'), 'Hoa Trần', 'SV003', 'Đại học Kinh tế', 'student', 1, 1, t);
  insertUser.run(sellerIds[1], 'minh@student.edu.vn', hashPassword('Student123!'), 'Minh Phạm', 'SV004', 'Đại học Sư phạm', 'student', 1, 1, t);
  insertUser.run(sellerIds[2], 'linh@gmail.com', hashPassword('Student123!'), 'Linh Vũ', 'SV005', 'Đại học Ngoại ngữ', 'student', 0, 0, t);
  insertUser.run(sellerIds[3], 'tuan@student.edu.vn', hashPassword('Student123!'), 'Tuấn Đỗ', 'SV006', 'Đại học Bách khoa Đà Nẵng', 'student', 1, 1, t);

  const items = [
    ['Giáo trình Giải tích 1', 'Sách còn mới, có ghi chú vài trang. Giao gần ký túc xá.', 65000, 'Giáo trình', 'Tốt', sellerIds[0], 'Đại học Bách khoa', 'seed-book.svg', '#176B5B', 'Giáo trình'],
    ['Laptop Dell Latitude', 'Máy hoạt động ổn định, RAM 8GB, SSD 256GB, pin ~3 giờ.', 4500000, 'Điện tử', 'Đã sử dụng', sellerIds[1], 'Đà Nẵng', 'seed-laptop.svg', '#1F4E79', 'Laptop'],
    ['Đèn học để bàn', 'Đèn LED ba chế độ sáng, dùng tốt, kèm USB.', 90000, 'Đồ gia dụng', 'Như mới', sellerIds[3], 'Ngũ Hành Sơn', 'seed-lamp.svg', '#8A5A2B', 'Đèn học'],
    ['Áo khoác jean', 'Size M, mặc ít, không rách, giặt sạch.', 120000, 'Thời trang', 'Tốt', anId, 'Hải Châu', 'seed-jacket.svg', '#3D4F6F', 'Áo jean'],
    ['Bộ sách tiếng Anh', 'Bộ 3 quyển luyện TOEIC, có đáp án.', 140000, 'Giáo trình', 'Tốt', binhId, 'Đà Nẵng', 'seed-toeic.svg', '#0E6B4F', 'TOEIC'],
    ['Bàn phím cơ', 'Switch đỏ, đầy đủ phím, còn hộp.', 350000, 'Điện tử', 'Tốt', sellerIds[0], 'Liên Chiểu', 'seed-keyboard.svg', '#4A3F6B', 'Bàn phím'],
  ];

  const insertListing = db.prepare(`
    INSERT INTO listings (id, title, description, price, category, condition, seller_id, location, image_url, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Đang bán', ?)
  `);

  for (const [title, desc, price, cat, cond, seller, loc, file, color, label] of items) {
    const image = writeSeedSvg(file, label, color);
    insertListing.run(uid(), title, desc, price, cat, cond, seller, loc, image, t);
  }
}
