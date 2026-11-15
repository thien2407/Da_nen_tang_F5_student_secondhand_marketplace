globalThis.MarketOffline = class MarketOffline {
  constructor(storage, session, send, changed = () => {}) {
    Object.assign(this, { storage, session, send, changed, running: false, offline: false, message: '', failures: 0, retryAt: 0 });
  }
  prefix(owner) { return `csv.offline.v1.${owner || 'guest'}.`; }
  read(key, fallback = null) { try { return JSON.parse(this.storage.getItem(key)) ?? fallback; } catch { return fallback; } }
  queue(owner) { return this.read(this.prefix(owner) + 'outbox', []); }
  writeQueue(owner, entries) { this.storage.setItem(this.prefix(owner) + 'outbox', JSON.stringify(entries)); this.changed(); }
  cacheable(path) { return path === '/api/categories' || path === '/api/me' || path === '/api/favorites' || /^\/api\/listings(?:\?|\/[^/?]+$)/.test(path); }
  async request(path, opts = {}) {
    const { owner, token } = this.session(), key = this.prefix(owner) + 'cache.' + path;
    try {
      const value = await this.send(path, opts, token);
      if (this.session().token !== token) throw new Error('Tài khoản đã thay đổi. Hãy tải lại.');
      if ((!opts.method || opts.method === 'GET') && this.cacheable(path)) {
        this.storage.setItem(key, JSON.stringify({ at: new Date().toISOString(), data: value }));
        const keys = Object.keys(this.storage).filter(k => k.startsWith(this.prefix(owner) + 'cache.'));
        if (keys.length > 80) { keys.sort((a, b) => this.read(a).at.localeCompare(this.read(b).at)); for (const k of keys.slice(0, keys.length - 80)) this.storage.removeItem(k); }
      }
      this.offline = false; this.changed(); return this.overlay(path, value, owner);
    } catch (error) {
      if (error.status || !(error instanceof TypeError || ['AbortError', 'TimeoutError'].includes(error.name)) || this.session().token !== token) throw error;
      this.offline = true; this.changed();
      if ((!opts.method || opts.method === 'GET') && this.cacheable(path)) {
        const cached = this.read(key);
        if (cached) return this.overlay(path, structuredClone(cached.data), owner);
        if (path === '/api/favorites') return this.overlay(path, { listings: [] }, owner);
      }
      throw error;
    }
  }
  overlay(path, value, owner) {
    if (!Array.isArray(value.listings) && !value.listing) return value;
    for (const q of this.queue(owner)) {
      if (path === '/api/favorites') { value.listings = value.listings.filter(l => l.id !== q.listingId); if (q.favorite && q.listing) value.listings.push(q.listing); }
      for (const listing of value.listing ? [value.listing] : value.listings) if (listing.id === q.listingId) listing.favorite = q.favorite;
    }
    return value;
  }
  async favorite(listing) {
    const { owner } = this.session(); if (!owner) throw new Error('Cần đăng nhập');
    const queue = this.queue(owner), pending = queue.find(q => q.listingId === listing.id);
    const desired = !(pending ? pending.favorite : listing.favorite);
    this.writeQueue(owner, [...queue.filter(q => q.listingId !== listing.id), { id: crypto.randomUUID(), listingId: listing.id, favorite: desired, listing: { ...listing, favorite: desired } }]);
    await this.sync(true); return desired;
  }
  async sync(force = false) {
    const { owner, token } = this.session();
    if (!owner || !token || this.running || (!force && Date.now() < this.retryAt) || !this.queue(owner).length) return;
    this.running = true;
    try {
      await this.send('/api/me', {}, token);
      while (this.queue(owner).length) {
        if (this.session().token !== token || this.session().owner !== owner) return;
        const first = this.queue(owner)[0];
        await this.send(`/api/listings/${encodeURIComponent(first.listingId)}/favorite`, { method: 'PUT', body: { favorite: first.favorite } }, token);
        for (const key of Object.keys(this.storage).filter(k => k.startsWith(this.prefix(owner) + 'cache.'))) {
          const cached = this.read(key), data = cached?.data;
          if (!data) continue;
          for (const listing of data.listing ? [data.listing] : (data.listings || [])) if (listing.id === first.listingId) listing.favorite = first.favorite;
          if (key.endsWith('/api/favorites')) {
            data.listings = data.listings.filter(l => l.id !== first.listingId);
            if (first.favorite && first.listing) data.listings.push({ ...first.listing, favorite: true });
          }
          this.storage.setItem(key, JSON.stringify(cached));
        }
        this.writeQueue(owner, this.queue(owner).filter(q => q.id !== first.id));
      }
      this.offline = false; this.message = 'Đã đồng bộ yêu thích'; this.failures = 0; this.retryAt = 0;
    } catch (error) {
      this.offline = !error.status; this.message = error.status ? `Chưa đồng bộ: ${error.message}` : 'Chờ kết nối để đồng bộ';
      this.failures++; this.retryAt = Date.now() + Math.min(300000, 5000 * 2 ** Math.min(this.failures, 5)) + Math.random() * 3000;
    } finally { this.running = false; this.changed(); }
  }
  clear(owner) { for (const key of Object.keys(this.storage)) if (key.startsWith(this.prefix(owner))) this.storage.removeItem(key); this.message = ''; this.changed(); }
};
