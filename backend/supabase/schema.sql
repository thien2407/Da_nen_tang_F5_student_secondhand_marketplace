-- Supabase PostgreSQL schema for the Express backend.
-- Access goes through the authenticated server, never directly from the client.
BEGIN;

CREATE TABLE IF NOT EXISTS users (
    rowid BIGSERIAL UNIQUE,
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
    rowid BIGSERIAL UNIQUE,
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
    rowid BIGSERIAL UNIQUE,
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
    rowid BIGSERIAL UNIQUE,
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    sender_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    text TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

CREATE TABLE IF NOT EXISTS favorites (
    rowid BIGSERIAL UNIQUE,
    user_id TEXT NOT NULL,
    listing_id TEXT NOT NULL,
    PRIMARY KEY (user_id, listing_id)
  );

CREATE TABLE IF NOT EXISTS reports (
    rowid BIGSERIAL UNIQUE,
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
    rowid BIGSERIAL UNIQUE,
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

CREATE TABLE IF NOT EXISTS notifications (
    rowid BIGSERIAL UNIQUE,
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    kind TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    data_json TEXT NOT NULL DEFAULT '{}',
    read_at TEXT,
    created_at TEXT NOT NULL
  );

CREATE TABLE IF NOT EXISTS moderation_logs (
    rowid BIGSERIAL UNIQUE,
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL REFERENCES listings(id),
    admin_id TEXT NOT NULL REFERENCES users(id),
    action TEXT NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

CREATE TABLE IF NOT EXISTS support_tickets (
    rowid BIGSERIAL UNIQUE,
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
    rowid BIGSERIAL UNIQUE,
    id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL REFERENCES support_tickets(id),
    author_id TEXT NOT NULL REFERENCES users(id),
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

CREATE TABLE IF NOT EXISTS categories (
    rowid BIGSERIAL UNIQUE,
    id TEXT PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

CREATE TABLE IF NOT EXISTS reviews (
    rowid BIGSERIAL UNIQUE,
    id TEXT PRIMARY KEY,
    order_id TEXT UNIQUE NOT NULL REFERENCES orders(id),
    reviewer_id TEXT NOT NULL REFERENCES users(id),
    seller_id TEXT NOT NULL REFERENCES users(id),
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

ALTER TABLE users ADD COLUMN IF NOT EXISTS token_version INTEGER NOT NULL DEFAULT 0;

ALTER TABLE listings ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'approved';

ALTER TABLE listings ADD COLUMN IF NOT EXISTS moderation_reason TEXT NOT NULL DEFAULT '';

CREATE UNIQUE INDEX IF NOT EXISTS categories_name_casefold ON categories (lower(name));

CREATE INDEX IF NOT EXISTS notifications_user ON notifications(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS offers_participants ON price_offers(buyer_id, seller_id, listing_id);

CREATE INDEX IF NOT EXISTS support_owner ON support_tickets(user_id, updated_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS one_active_order_per_listing ON orders(listing_id) WHERE status NOT IN ('Đã hủy', 'Đã từ chối');

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE reviews FROM PUBLIC;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE users FROM PUBLIC;

ALTER TABLE listings ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE listings FROM PUBLIC;

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE orders FROM PUBLIC;

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE messages FROM PUBLIC;

ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE favorites FROM PUBLIC;

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE reports FROM PUBLIC;

ALTER TABLE price_offers ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE price_offers FROM PUBLIC;

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE notifications FROM PUBLIC;

ALTER TABLE moderation_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE moderation_logs FROM PUBLIC;

ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE support_tickets FROM PUBLIC;

ALTER TABLE support_replies ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE support_replies FROM PUBLIC;

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE categories FROM PUBLIC;

COMMIT;