import { randomUUID } from 'node:crypto';

export function expireOffers(db) {
  db.prepare(`UPDATE price_offers SET status = 'expired' WHERE status IN ('pending', 'accepted') AND expires_at <= ?`).run(new Date().toISOString());
}

const validAmount = amount => Number.isSafeInteger(amount) && amount > 0 && amount <= 1000000000;

export function registerOffers(app, { db, auth, requireVerified, io, notifications }) {
  const row = id => db.prepare(`SELECT o.id, o.listing_id AS listingId, o.buyer_id AS buyerId,
    o.seller_id AS sellerId, o.proposer_id AS proposerId, o.parent_id AS parentId, o.amount,
    o.status, o.created_at AS createdAt, o.expires_at AS expiresAt,
    l.title AS listingTitle, b.name AS buyerName, s.name AS sellerName
    FROM price_offers o JOIN listings l ON l.id = o.listing_id
    JOIN users b ON b.id = o.buyer_id JOIN users s ON s.id = o.seller_id WHERE o.id = ?`).get(id);
  const publish = offer => {
    io.to(`user:${offer.buyerId}`).to(`user:${offer.sellerId}`).emit('offer:update', offer);
  };
  const insert = (listingId, buyerId, sellerId, proposerId, amount, parentId = null) => {
    const id = randomUUID();
    db.prepare(`INSERT INTO price_offers (id, listing_id, buyer_id, seller_id, proposer_id, parent_id, amount, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(id, listingId, buyerId, sellerId, proposerId, parentId, amount,
      new Date().toISOString(), new Date(Date.now() + 48 * 3600000).toISOString());
    return id;
  };

  app.get('/api/offers', auth, (req, res) => {
    expireOffers(db);
    const offers = db.prepare(`SELECT id FROM price_offers WHERE (buyer_id = ? OR seller_id = ?)
      AND (? = '' OR listing_id = ?) ORDER BY created_at DESC, rowid DESC`).all(req.user.id, req.user.id, req.query.listingId || '', req.query.listingId || '');
    res.json({ offers: offers.map(o => row(o.id)) });
  });

  app.post('/api/offers', auth, requireVerified, (req, res) => {
    const { listingId, amount } = req.body || {};
    if (!validAmount(amount)) return res.status(400).json({ error: 'Giá đề nghị phải là số nguyên từ 1 đến 1 tỷ đồng' });
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(listingId);
    if (!listing) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
    if (listing.seller_id === req.user.id) return res.status(400).json({ error: 'Không thể thương lượng với chính mình' });
    if (listing.status !== 'Đang bán') return res.status(409).json({ error: 'Sản phẩm không còn mở bán' });
    if (listing.moderation_status !== 'approved') return res.status(409).json({ error: 'Tin chưa được duyệt' });
    const seller = db.prepare('SELECT banned FROM users WHERE id = ?').get(listing.seller_id);
    if (seller.banned) return res.status(403).json({ error: 'Người bán hiện không thể giao dịch' });
    db.exec('BEGIN IMMEDIATE');
    let id;
    try {
      db.prepare(`UPDATE price_offers SET status = 'superseded' WHERE listing_id = ? AND buyer_id = ? AND status IN ('pending', 'accepted')`).run(listing.id, req.user.id);
      id = insert(listing.id, req.user.id, listing.seller_id, req.user.id, amount);
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    const offer = row(id);
    publish(offer);
    notifications.send(offer.sellerId, 'offer', 'Có đề nghị giá mới', `${offer.listingTitle}: ${offer.amount.toLocaleString('vi-VN')} đ`, { listingId: offer.listingId, offerId: offer.id });
    res.status(201).json({ offer });
  });

  app.post('/api/offers/:id/respond', auth, requireVerified, (req, res) => {
    expireOffers(db);
    const offer = db.prepare('SELECT * FROM price_offers WHERE id = ?').get(req.params.id);
    if (!offer) return res.status(404).json({ error: 'Không tìm thấy đề nghị' });
    if (![offer.buyer_id, offer.seller_id].includes(req.user.id) || offer.proposer_id === req.user.id) return res.status(403).json({ error: 'Chỉ người nhận mới được xử lý đề nghị' });
    if (offer.status !== 'pending') return res.status(409).json({ error: 'Đề nghị đã được xử lý hoặc hết hiệu lực' });
    const listing = db.prepare('SELECT * FROM listings WHERE id = ?').get(offer.listing_id);
    if (listing.status !== 'Đang bán') return res.status(409).json({ error: 'Sản phẩm không còn mở bán' });
    if (listing.moderation_status !== 'approved') return res.status(409).json({ error: 'Tin chưa được duyệt' });
    const { action, amount } = req.body || {};
    if (!['accept', 'reject', 'counter'].includes(action) || (action === 'counter' && !validAmount(amount))) return res.status(400).json({ error: 'Thao tác hoặc giá đề nghị không hợp lệ' });
    db.exec('BEGIN IMMEDIATE');
    let id = offer.id;
    try {
      db.prepare('UPDATE price_offers SET status = ? WHERE id = ?').run({ accept: 'accepted', reject: 'rejected', counter: 'countered' }[action], offer.id);
      if (action === 'counter') id = insert(offer.listing_id, offer.buyer_id, offer.seller_id, req.user.id, amount, offer.id);
      db.exec('COMMIT');
    } catch (error) { db.exec('ROLLBACK'); throw error; }
    const result = row(id);
    publish(result);
    const recipient = req.user.id === result.buyerId ? result.sellerId : result.buyerId;
    notifications.send(recipient, 'offer', { accept: 'Giá đề nghị được chấp nhận', reject: 'Giá đề nghị bị từ chối', counter: 'Có đề nghị trả giá' }[action], `${result.listingTitle}: ${result.amount.toLocaleString('vi-VN')} đ`, { listingId: result.listingId, offerId: result.id });
    res.json({ offer: result });
  });
}
