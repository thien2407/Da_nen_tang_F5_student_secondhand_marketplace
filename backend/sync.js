// Set desired state rather than toggle: retries cannot flip the state twice.
export function registerSync(app, { auth, db }) {
  app.put('/api/listings/:id/favorite', auth, (req, res) => {
    if (typeof req.body?.favorite !== 'boolean') return res.status(400).json({ error: 'favorite phải là true hoặc false' });
    const listing = db.prepare('SELECT id, moderation_status, seller_id FROM listings WHERE id = ?').get(req.params.id);
    if (!listing || (listing.moderation_status !== 'approved' && listing.seller_id !== req.user.id && req.user.role !== 'admin')) return res.status(404).json({ error: 'Không tìm thấy sản phẩm công khai' });
    if (req.body.favorite) db.prepare('INSERT OR IGNORE INTO favorites (user_id, listing_id) VALUES (?, ?)').run(req.user.id, listing.id);
    else db.prepare('DELETE FROM favorites WHERE user_id = ? AND listing_id = ?').run(req.user.id, listing.id);
    res.json({ favorite: req.body.favorite });
  });
}
