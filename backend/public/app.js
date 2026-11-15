let categories = ['Tất cả', 'Giáo trình', 'Điện tử', 'Đồ gia dụng', 'Thời trang', 'Khác'];
const conditions = ['Như mới', 'Tốt', 'Đã sử dụng'];
const money = (n) => Number(n).toLocaleString('vi-VN') + ' đ';
const root = document.getElementById('app');

const state = {
  view: 'home',
  tab: 'home',
  token: localStorage.getItem('csv_token') || '',
  user: JSON.parse(localStorage.getItem('csv_user') || 'null'),
  listings: [],
  q: '',
  category: 'Tất cả',
  filters: {},
  listing: null,
  chats: [],
  messages: [],
  chatOther: null,
  orders: [],
  offers: [],
  notifications: [],
  unreadCount: 0,
  notificationsMore: false,
  notification: null,
  orderFocus: null,
  supportTickets: [], supportFaq: [], supportStatus: '', supportMore: false, supportAdmin: false,
  supportTicket: null, supportReplies: [], supportImage: null,
  offerListing: null,
  checkoutOffer: null,
  mine: [],
  favorites: [],
  admin: { stats: null, users: [], listings: [], orders: [], reports: [] },
  adminTab: 'stats',
  adminPendingOnly: true,
  toast: '',
  socket: null,
};

let toastTimer;
function toast(msg) {
  state.toast = msg;
  document.querySelector('.toast')?.remove();
  const element = document.createElement('div');
  element.className = 'toast';
  element.textContent = msg;
  root.append(element);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { state.toast = ''; document.querySelector('.toast')?.remove(); }, 2400);
}

async function sendRequest(path, opts = {}, token = state.token) {
  const headers = { ...(opts.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }) };
  if (token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(path, { cache: 'no-store', ...opts, signal: AbortSignal.timeout(8000), headers, body: opts.body instanceof FormData ? opts.body : (opts.body ? JSON.stringify(opts.body) : undefined) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) { const error = new Error(data.error || 'Lỗi máy chủ'); error.status = res.status; throw error; }
  return data;
}
const offline = new MarketOffline(localStorage, () => ({ owner: state.user?.id, token: state.token }), sendRequest, updateSyncBanner);
async function api(path, opts = {}) { return offline.request(path, opts); }
function updateSyncBanner() {
  const target = document.getElementById('sync-status'); if (!target) return;
  const pending = offline.queue(state.user?.id).length;
  target.hidden = !offline.offline && !pending;
  target.textContent = `${offline.offline ? 'Mất kết nối · Dữ liệu đã lưu có thể đã cũ. ' : ''}${pending ? `${pending} yêu thích chờ đồng bộ. ` : ''}${offline.message}`;
  if (pending) {
    const button = document.createElement('button'); button.className = 'chip'; button.textContent = 'Đồng bộ'; button.disabled = offline.running; button.onclick = () => offline.sync(true); target.append(button);
    const discard = document.createElement('button'); discard.className = 'chip'; discard.textContent = 'Bỏ thay đổi chờ gửi'; discard.disabled = offline.running;
    discard.onclick = () => offline.writeQueue(state.user?.id, []); target.append(discard);
  }
}

function saveAuth(token, user) {
  state.token = token || state.token;
  state.user = user;
  if (token) localStorage.setItem('csv_token', token);
  localStorage.setItem('csv_user', JSON.stringify(user));
  connectSocket();
}

function logout() {
  const previousOwner = state.user?.id;
  if (state.supportImage) URL.revokeObjectURL(state.supportImage);
  Object.assign(state, { supportTickets: [], supportTicket: null, supportReplies: [], supportImage: null, supportAdmin: false });
  state.notifications = [];
  state.unreadCount = 0;
  state.notification = null;
  state.orderFocus = null;
  state.offers = [];
  state.offerListing = null;
  state.checkoutOffer = null;
  state.token = '';
  state.user = null;
  offline.clear(previousOwner);
  localStorage.removeItem('csv_token');
  localStorage.removeItem('csv_user');
  state.socket?.disconnect();
  state.socket = null;
  go('home');
}

function connectSocket() {
  if (!state.token || typeof io === 'undefined') return;
  state.socket?.disconnect();
  state.socket = io({ auth: { token: state.token } });
  state.socket.on('connect', refreshNotificationCount);
  state.socket.on('categories:update', async () => {
    try {
      await loadCategories();
      if (state.view === 'home') await loadListings();
      else if (state.view === 'admin') await loadAdmin();
      else if (state.view === 'editor') {
        const select = document.getElementById('category');
        const selected = select.value;
        select.innerHTML = [...new Set([...categories.slice(1), selected])].map(c => `<option value="${escapeHtml(c)}" ${c === selected ? 'selected' : ''}>${escapeHtml(c)}${categories.includes(c) ? '' : ' (đã ngừng sử dụng)'}</option>`).join('');
      }
    } catch (e) { toast(e.message); }
  });
  const notificationChanged = () => {
    refreshNotificationCount();
    if (state.view === 'notifications') loadNotifications(false, true).catch(error => toast(error.message));
  };
  state.socket.on('notification:new', notificationChanged);
  state.socket.on('notification:read', notificationChanged);
  state.socket.on('chat:new', (msg) => {
    if (state.view === 'chat' && state.listing && (msg.listingId === state.listing.id)) {
      state.messages.push(msg);
      render();
    }
  });
  state.socket.on('order:new', () => toast('Bạn có đơn hàng mới'));
  state.socket.on('offer:update', () => { if (state.view === 'offers') loadOffers(); else toast('Có cập nhật đề nghị giá'); });
  state.socket.on('order:update', () => { if (state.view === 'orders') loadOrders(); });
}

function go(view, extra = {}) {
  Object.assign(state, extra, { view });
  if (view === 'home' || view === 'explore') { state.tab = 'home'; state.view = 'home'; loadListings(); return; }
  if (view === 'fav') { state.tab = 'fav'; loadFavorites(); return; }
  if (view === 'sell') { state.tab = 'sell'; loadMine(); return; }
  if (view === 'chats') { state.tab = 'chats'; loadChats(); return; }
  if (view === 'profile') { state.tab = 'profile'; render(); return; }
  render();
}

async function loadListings() {
  await loadCategories();
  const p = new URLSearchParams({ q: state.q, category: state.category, ...state.filters });
  const data = await api('/api/listings?' + p);
  state.listings = data.listings;
  render();
}
async function loadCategories() {
  const data = await api('/api/categories');
  categories = ['Tất cả', ...data.categories.map(category => category.name)];
  if (!categories.includes(state.category)) state.category = 'Tất cả';
}
async function loadFavorites() {
  if (!state.user) return render();
  state.favorites = (await api('/api/favorites')).listings;
  render();
}
async function loadMine() {
  if (!state.user) return render();
  state.mine = (await api('/api/me/listings')).listings;
  render();
}
async function loadChats() {
  if (!state.user) return render();
  state.chats = (await api('/api/chats')).chats;
  render();
}
async function loadOrders(orderFocus = null) {
  state.orderFocus = orderFocus;
  state.orders = (await api('/api/orders')).orders;
  state.view = 'orders';
  render();
}
async function refreshNotificationCount() {
  if (!state.token) return;
  const token = state.token;
  try {
    const data = await api('/api/notifications?limit=1');
    if (state.token !== token) return;
    state.unreadCount = data.unreadCount;
    document.querySelectorAll('[data-unread]').forEach(element => { element.textContent = state.unreadCount ? ` (${state.unreadCount})` : ''; });
  } catch { /* Retain the count if the network is unavailable. */ }
}
async function loadNotifications(more = false, background = false) {
  if (!ensureAuth()) return;
  const token = state.token;
  const data = await api(`/api/notifications?limit=20&offset=${more ? state.notifications.length : 0}`);
  if (state.token !== token) return;
  if (background && state.view !== 'notifications') return;
  state.notifications = more ? [...new Map([...state.notifications, ...data.notifications].map(n => [n.id, n])).values()] : data.notifications;
  state.notificationsMore = data.hasMore;
  state.unreadCount = data.unreadCount;
  state.view = 'notifications';
  render();
}
async function loadOffers(listing = state.offerListing) {
  if (!ensureAuth()) return;
  state.offerListing = listing;
  state.offers = (await api('/api/offers' + (listing ? '?listingId=' + encodeURIComponent(listing.id) : ''))).offers;
  state.view = 'offers';
  render();
}
async function openListing(id) {
  state.listing = (await api('/api/listings/' + id)).listing;
  state.view = 'detail';
  render();
}
async function openChat(listing, otherId) {
  if (!ensureAuth()) return;
  state.listing = listing;
  state.chatOther = otherId;
  state.messages = (await api(`/api/chats/${listing.id}/${otherId}`)).messages;
  state.view = 'chat';
  render();
}

function ensureAuth() {
  if (state.user) return true;
  go('login');
  return false;
}

function img(url) {
  return url ? url : 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect fill="#e0efea" width="100%" height="100%"/></svg>');
}

function layout(title, body, back) {
  return `
    <header class="top">
      ${back ? `<button class="chip" id="back">←</button>` : ''}
      <h1>${title}</h1>
      ${state.view === 'home' ? '<button class="chip" id="refresh-products" aria-label="Làm mới sản phẩm">↻</button>' : ''}
      ${state.user ? `<button class="chip" id="notification-bell" aria-label="Thông báo">🔔<span data-unread>${state.unreadCount ? ` (${state.unreadCount})` : ''}</span></button>` : ''}
    </header>
    <div class="notice" id="sync-status" role="status" hidden></div>
    ${body}
    ${nav()}
    ${state.toast ? `<div class="toast">${escapeHtml(state.toast)}</div>` : ''}
  `;
}

function nav() {
  if (['login', 'register', 'detail', 'chat', 'orders', 'checkout', 'editor', 'admin', 'verify'].includes(state.view)) {
    if (state.view === 'admin' || state.view === 'orders' || state.view === 'verify') {
      return `<nav class="nav">
        ${[['home','Trang chủ'],['fav','Yêu thích'],['sell','Đăng bán'],['chats','Tin nhắn'],['profile','Cá nhân']].map(([id,l]) =>
          `<button data-tab="${id}" class="${state.tab===id?'on':''}">${l}</button>`).join('')}
      </nav>`;
    }
  }
  return `<nav class="nav">
    ${[['home','Trang chủ'],['fav','Yêu thích'],['sell','Đăng bán'],['chats','Tin nhắn'],['profile','Cá nhân']].map(([id,l]) =>
      `<button data-tab="${id}" class="${state.tab===id?'on':''}">${l}</button>`).join('')}
  </nav>`;
}

function listingCard(p) {
  return `<article class="card" data-open="${p.id}">
    <img class="thumb" src="${img(p.imageUrl)}" alt="" />
    <div class="meta">
      <h3>${escapeHtml(p.title)}</h3>
      <div class="price">${money(p.price)}</div>
      <div class="sub">${escapeHtml(p.condition)} · ${escapeHtml(p.category)}</div>
      <div class="sub">${escapeHtml(p.location)}</div>
    </div>
  </article>`;
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function homeView() {
  return layout('Chợ Sinh Viên', `
    <section class="hero"><h2>Mua đồ cũ, tiết kiệm hơn</h2><p>Kết nối sinh viên – trao đổi dễ dàng</p></section>
    <div class="pad">
      <input class="search" id="q" placeholder="Tìm sách, laptop, đồ dùng..." value="${escapeHtml(state.q)}" />
      <details><summary>Lọc và sắp xếp</summary><form id="filters">
        <input class="field" name="minPrice" type="number" min="0" placeholder="Giá từ (đ)" value="${escapeHtml(state.filters.minPrice)}">
        <input class="field" name="maxPrice" type="number" min="0" placeholder="Giá đến (đ)" value="${escapeHtml(state.filters.maxPrice)}">
        <select class="field" name="condition"><option value="">Mọi tình trạng</option>${conditions.map(c => `<option ${state.filters.condition === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
        <input class="field" name="location" placeholder="Khu vực" value="${escapeHtml(state.filters.location)}">
        <input class="field" name="university" placeholder="Trường của người bán" value="${escapeHtml(state.filters.university)}">
        <select class="field" name="sort">${[['newest','Mới nhất'],['price_asc','Giá tăng dần'],['price_desc','Giá giảm dần']].map(([v,l]) => `<option value="${v}" ${state.filters.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <button class="btn" type="submit">Áp dụng</button> <button class="chip" type="button" id="reset-filters">Xóa bộ lọc</button>
      </form></details>
      <div class="chips">${categories.map((c) => `<button class="chip ${state.category===c?'on':''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`).join('')}</div>
      <p><b>${state.listings.length}</b> sản phẩm đang bán</p>
      ${state.listings.map(listingCard).join('') || `<div class="empty">Không tìm thấy sản phẩm phù hợp</div>`}
    </div>
  `);
}

function favView() {
  if (!state.user) return layout('Đã yêu thích', `<div class="empty">Đăng nhập để lưu sản phẩm yêu thích</div>`);
  return layout('Đã yêu thích', `<div class="pad">${state.favorites.map(listingCard).join('') || `<div class="empty">Bạn chưa lưu sản phẩm nào</div>`}</div>`);
}

function sellView() {
  if (!state.user) return layout('Tin của tôi', `<div class="pad"><button class="btn" id="to-login">Đăng nhập để đăng bán</button></div>`);
  return layout('Tin của tôi', `
    <div class="pad">
      ${!state.user.verified ? `<div class="notice">Tài khoản chưa xác minh sinh viên. Vào Cá nhân để nhập mã.</div>` : ''}
      <button class="btn" id="new-listing">+ Đăng bán</button>
      <div style="height:12px"></div>
      ${state.mine.map((p) => `${listingCard(p)}<div class="sub" style="margin:-6px 0 14px">Trạng thái: ${p.status}</div>`).join('') || `<div class="empty">Chưa có tin đăng</div>`}
    </div>
  `);
}

function chatsView() {
  if (!state.user) return layout('Tin nhắn', `<div class="empty">Đăng nhập để xem tin nhắn</div>`);
  return layout('Tin nhắn', `<div class="pad">${state.chats.map((c) => `
    <div class="list-item chat-open" data-listing="${c.listingId}" data-other="${c.otherId}" data-title="${escapeHtml(c.listingTitle)}">
      <b>${escapeHtml(c.listingTitle)}</b>
      <div class="sub">${escapeHtml(c.otherName)} · ${escapeHtml(c.lastText)}</div>
    </div>`).join('') || `<div class="empty">Chưa có cuộc trò chuyện nào</div>`}</div>`);
}

function profileView() {
  const u = state.user;
  return layout('Tài khoản', `
    <div class="pad" style="text-align:center;padding-top:24px">
      <div style="font-size:42px">${u?.role==='admin' ? '🛡️' : '🎓'}</div>
      <h2>${escapeHtml(u?.name || 'Khách')}</h2>
      <p class="sub">${u ? escapeHtml(u.email) : 'Chợ đồ cũ cho sinh viên'}</p>
      ${u?.verified ? `<div class="ok">Đã xác minh sinh viên</div>` : u ? `<div class="warn">Chưa xác minh sinh viên</div>` : ''}
    </div>
    <div class="pad">
      ${u ? `
        <button class="btn ghost" id="edit-profile" style="width:100%">Chỉnh sửa hồ sơ</button>
        <div style="height:10px"></div>
        <button class="btn ghost" id="change-password" style="width:100%">Đổi mật khẩu</button>
        <div style="height:10px"></div>
        <button class="btn ghost" id="all-offers" style="width:100%">Đề nghị giá của tôi</button>
        <div style="height:10px"></div>
        <button class="btn ghost" id="profile-notifications" style="width:100%">Thông báo<span data-unread>${state.unreadCount ? ` (${state.unreadCount})` : ''}</span></button>
        <div style="height:10px"></div>
        ${!u.verified ? `<button class="btn" id="to-verify">Xác minh sinh viên</button><div style="height:10px"></div>` : ''}
        <button class="btn ghost" id="to-orders" style="width:100%">Đơn mua và đơn bán</button>
        <div style="height:10px"></div>
        ${u.role==='admin' ? `<button class="btn ghost" id="to-admin" style="width:100%">Quản trị hệ thống</button><div style="height:10px"></div>` : ''}
        <button class="btn out" id="logout" style="width:100%">Đăng xuất</button>
      ` : `<button class="btn" id="to-login" style="width:100%">Đăng nhập / Đăng ký</button>`}
      <p class="sub" style="margin-top:18px">Dữ liệu lưu trên máy chủ SQLite. Chat dùng Socket.io thời gian thực.</p>
      <button class="btn ghost" id="support-center">Trung tâm hỗ trợ</button>
    </div>
  `);
}

function accountView() {
  if (!state.user) return loginView();
  const password = state.view === 'password';
  return layout(password ? 'Đổi mật khẩu' : 'Chỉnh sửa hồ sơ', `<div class="pad">
    <form id="account-form">
      ${password ? `
        <p>Sau khi đổi mật khẩu, bạn cần đăng nhập lại trên các thiết bị.</p>
        <input class="field" name="currentPassword" type="password" autocomplete="current-password" required placeholder="Mật khẩu hiện tại">
        <input class="field" name="newPassword" type="password" autocomplete="new-password" required minlength="8" maxlength="128" placeholder="Mật khẩu mới (8–128 ký tự)">
        <input class="field" name="confirmation" type="password" autocomplete="new-password" required placeholder="Nhập lại mật khẩu mới">
      ` : `
        <p>${escapeHtml(state.user.email)}</p>
        <label>Họ tên<input class="field" name="name" required minlength="2" maxlength="100" value="${escapeHtml(state.user.name)}"></label>
        <label>Mã sinh viên<input class="field" name="studentId" maxlength="50" value="${escapeHtml(state.user.studentId)}"></label>
        <label>Trường học<input class="field" name="university" maxlength="200" value="${escapeHtml(state.user.university)}"></label>
      `}
      <button class="btn" type="submit">${password ? 'Đổi mật khẩu' : 'Lưu hồ sơ'}</button>
    </form></div>`, true);
}

function loginView() {
  return layout('Đăng nhập', `
    <div class="pad">
      <p class="sub">Tài khoản demo: <b>an@student.edu.vn</b> / <b>Student123!</b><br>Admin: <b>admin@chosinhvien.vn</b> / <b>Admin123!</b></p>
      <input class="field" id="email" placeholder="Email" />
      <input class="field" id="password" type="password" placeholder="Mật khẩu" />
      <button class="btn" id="do-login" style="width:100%">Đăng nhập</button>
      <p style="text-align:center"><button class="chip" id="to-register">Chưa có tài khoản? Đăng ký</button></p>
    </div>
  `, true);
}

function registerView() {
  return layout('Đăng ký', `
    <div class="pad">
      <div class="notice">Email <b>.edu.vn</b> được đánh dấu là email sinh viên. Sau đăng ký, dùng mã xác minh (hiện trên màn hình, demo chưa gửi SMTP).</div>
      <input class="field" id="name" placeholder="Họ tên" />
      <input class="field" id="email" placeholder="Email" />
      <input class="field" id="password" type="password" placeholder="Mật khẩu (tối thiểu 6 ký tự)" />
      <input class="field" id="studentId" placeholder="Mã sinh viên" />
      <input class="field" id="university" placeholder="Trường đại học" />
      <button class="btn" id="do-register" style="width:100%">Tạo tài khoản</button>
    </div>
  `, true);
}

function verifyView() {
  return layout('Xác minh sinh viên', `
    <div class="pad">
      <p>Nhập mã 6 số. Admin cũng có thể duyệt thủ công trong trang quản trị.</p>
      <input class="field" id="code" placeholder="Mã xác minh" />
      <button class="btn" id="do-verify" style="width:100%">Xác minh</button>
      <p><button class="chip" id="resend">Gửi lại mã</button></p>
    </div>
  `, true);
}

function detailView() {
  const p = state.listing;
  if (!p) return layout('Chi tiết', `<div class="empty">Không có dữ liệu</div>`, true);
  const mine = state.user && p.sellerId === state.user.id;
  return layout('Chi tiết sản phẩm', `
    <div class="pad">
      <img class="detail-img" src="${img(p.imageUrl)}" alt="" />
      <h2>${escapeHtml(p.title)}</h2>
      <div class="price" style="font-size:24px">${money(p.price)}</div>
      <div class="row" style="margin:10px 0">
        <span class="badge">${escapeHtml(p.category)}</span>
        <span class="badge">${escapeHtml(p.condition)}</span>
        <span class="badge">${escapeHtml(p.status)}</span>
        ${p.sellerVerified ? `<span class="badge">Người bán đã xác minh</span>` : ''}
      </div>
      <h3>Mô tả</h3>
      <p>${escapeHtml(p.description)}</p>
      ${p.moderationStatus && p.moderationStatus !== 'approved' ? `<p class="notice">${p.moderationStatus === 'pending' ? 'Tin đang chờ quản trị viên duyệt' : escapeHtml(p.moderationReason || 'Tin chưa được duyệt')}</p>` : ''}
      <p><b>${escapeHtml(p.sellerName)}</b><br><span class="sub">${escapeHtml(p.sellerUniversity || p.location)}</span></p>
      <button class="btn ghost" id="listing-offers">${mine ? 'Xem đề nghị giá' : 'Thương lượng giá'}</button>
      <div style="height:8px"></div>
      ${mine ? `
        <button class="btn out" id="edit-listing">Sửa tin đăng</button>
        <div style="height:8px"></div>
        ${p.moderationStatus === 'approved' ? `<button class="btn ghost" id="toggle-status">${p.status === 'Đã ẩn' ? 'Hiện tin' : 'Ẩn tin'}</button>` : ''}
      ` : p.status === 'Đang bán' ? `
        <button class="btn" id="buy" style="width:100%">Đặt mua</button>
        <div style="height:8px"></div>
        <button class="btn out" id="chat" style="width:100%">Nhắn tin người bán</button>
        <div style="height:8px"></div>
        <button class="btn ghost" id="fav">${p.favorite ? 'Bỏ yêu thích' : 'Yêu thích'}</button>
        <button class="btn ghost" id="report">Báo cáo tin</button>
      ` : `<p class="sub">Tin không còn mở bán.</p>`}
    </div>
  `, true);
}

function checkoutView() {
  const p = state.listing;
  return layout('Xác nhận đặt mua', `
    <div class="pad">
      <div class="list-item"><b>${escapeHtml(p.title)}</b><div class="price">${money(state.checkoutOffer?.amount ?? p.price)}</div>${state.checkoutOffer ? '<p>Áp dụng giá đã thương lượng</p>' : ''}</div>
      <textarea class="field" id="address" rows="3" placeholder="Địa điểm hẹn giao dịch, ví dụ: cổng trường..."></textarea>
      <p class="sub">Thanh toán trực tiếp khi nhận hàng.</p>
      <button class="btn" id="confirm-buy" style="width:100%">Xác nhận đặt mua</button>
    </div>
  `, true);
}

const offerLabels = { pending: 'Đang chờ', accepted: 'Đã chấp nhận', rejected: 'Đã từ chối', countered: 'Đã trả giá', superseded: 'Đã thay bằng đề nghị mới', expired: 'Hết hiệu lực', used: 'Đã dùng đặt mua' };
function offersView() {
  const listing = state.offerListing;
  return layout('Đề nghị giá', `<div class="pad">
    ${listing ? `<h2>${escapeHtml(listing.title)}</h2>` : ''}
    <p>Đề nghị có hiệu lực 48 giờ. Chấp nhận giá chưa giữ hàng; sản phẩm được giữ khi đặt mua thành công.</p>
    ${listing && listing.sellerId !== state.user.id && listing.status === 'Đang bán' ? `
      <form id="new-offer"><label>Giá đề nghị (đ)<input class="field" name="amount" type="number" required min="1" max="1000000000" step="1"></label><button class="btn" type="submit">Gửi đề nghị</button></form>` : ''}
    ${state.offers.map(o => `<div class="list-item">
      <b>${escapeHtml(o.listingTitle)}</b><div class="price">${money(o.amount)}</div>
      <p>${escapeHtml(o.buyerName)} ↔ ${escapeHtml(o.sellerName)}</p>
      <p>${offerLabels[o.status] || escapeHtml(o.status)} · ${o.proposerId === state.user.id ? 'Bạn đề nghị' : 'Đối phương đề nghị'}</p>
      <p class="sub">Hết hạn: ${new Date(o.expiresAt).toLocaleString('vi-VN')}</p>
      ${o.status === 'pending' && o.proposerId !== state.user.id ? `<div class="row"><button class="btn" data-offer="${o.id}" data-action="accept">Chấp nhận</button><button class="btn out" data-offer="${o.id}" data-action="reject">Từ chối</button><button class="chip" data-offer="${o.id}" data-action="counter">Đề nghị giá khác</button></div>` : ''}
      ${o.status === 'accepted' && o.buyerId === state.user.id ? `<button class="btn" data-buy-offer="${o.id}">Đặt mua với giá này</button>` : ''}
    </div>`).join('') || '<div class="empty">Chưa có đề nghị giá</div>'}
  </div>`, true);
}

function editorView() {
  const p = state.listing || {};
  return layout(p.id ? 'Chỉnh sửa tin' : 'Đăng bán sản phẩm', `
    <div class="pad">
      <input class="field" id="title" placeholder="Tên sản phẩm *" value="${escapeHtml(p.title || '')}" />
      <input class="field" id="price" type="number" placeholder="Giá bán (VNĐ) *" value="${p.price || ''}" />
      <select class="field" id="category">${[...new Set([...categories.slice(1), ...(p.category ? [p.category] : [])])].map((c) => `<option value="${escapeHtml(c)}" ${p.category===c?'selected':''}>${escapeHtml(c)}${categories.includes(c) ? '' : ' (đã ngừng sử dụng)'}</option>`).join('')}</select>
      <select class="field" id="condition">${conditions.map((c) => `<option ${p.condition===c?'selected':''}>${c}</option>`).join('')}</select>
      <input class="field" id="location" placeholder="Khu vực giao dịch *" value="${escapeHtml(p.location || '')}" />
      <textarea class="field" id="description" rows="5" placeholder="Mô tả chi tiết *">${escapeHtml(p.description || '')}</textarea>
      <button class="chip" type="button" id="ai-category">AI gợi ý danh mục từ nội dung</button>
      <div class="sub" id="ai-category-result" aria-live="polite"></div>
      <input class="field" id="image" type="file" accept="image/*" />
      <p class="sub">Tin mới hoặc nội dung chỉnh sửa sẽ được quản trị viên duyệt trước khi công khai.</p>
      <button class="btn" id="save-listing" style="width:100%">Gửi tin để duyệt</button>
    </div>
  `, true);
}

function chatView() {
  const p = state.listing;
  return layout(escapeHtml(p?.title || 'Chat'), `
    <div class="chat-wrap">
      <div class="msgs" id="msgs">${state.messages.map((m) => `
        <div class="chat-bubble ${m.senderId === state.user.id ? 'me' : 'them'}">${escapeHtml(m.text)}</div>
      `).join('') || `<div class="empty">Hãy gửi tin nhắn đầu tiên</div>`}</div>
      <div class="composer">
        <input class="field" id="msg" placeholder="Nhập tin nhắn..." style="margin:0" />
        <button class="btn" id="send">Gửi</button>
      </div>
    </div>
  `, true);
}

function notificationsView() {
  return layout('Thông báo', `<div class="pad">
    <button class="chip" id="read-all-notifications">Đánh dấu tất cả đã đọc</button>
    <button class="chip" id="reload-notifications">Làm mới</button>
    ${state.notifications.map(n => `<button type="button" class="list-item notification-item ${n.readAt ? '' : 'unread'}" data-notification="${n.id}">
      <b>${escapeHtml(n.title)}</b><p>${escapeHtml(n.body)}</p><small>${new Date(n.createdAt).toLocaleString('vi-VN')} · ${n.readAt ? 'Đã đọc' : 'Chưa đọc'}</small>
    </button>`).join('') || '<div class="empty">Bạn chưa có thông báo</div>'}
    ${state.notificationsMore ? '<button class="btn" id="more-notifications">Xem thêm</button>' : ''}
  </div>`, true);
}
function notificationDetailView() {
  const n = state.notification;
  if (!n) return notificationsView();
  return layout('Chi tiết thông báo', `<div class="pad"><h2>${escapeHtml(n.title)}</h2><p>${new Date(n.createdAt).toLocaleString('vi-VN')}</p><p>${escapeHtml(n.body)}</p>
    ${n.data.listingId || n.data.orderId || n.data.ticketId ? '<button class="btn" id="open-notification-target">Mở nội dung liên quan</button>' : ''}</div>`, true);
}

function ordersView() {
  return layout('Đơn hàng của tôi', `
    <div class="pad">${state.orders.filter(o => !state.orderFocus || o.id === state.orderFocus).map((o) => {
      const seller = o.sellerId === state.user.id;
      return `<div class="list-item">
        <div class="ok">${seller ? 'ĐƠN BÁN' : 'ĐƠN MUA'}</div>
        <b>${escapeHtml(o.title)}</b>
        <div>${money(o.price)}</div>
        <div class="sub">Địa điểm: ${escapeHtml(o.address)}</div>
        <div class="badge">${escapeHtml(o.status)}</div>
        ${!seller && o.status === 'Hoàn thành' ? (o.reviewed ? '<p>Đã đánh giá giao dịch</p>' : `
          <form data-review="${o.id}">
            <label>Số sao <select name="rating">${[5,4,3,2,1].map(n => `<option value="${n}">${n} sao</option>`).join('')}</select></label>
            <textarea class="field" name="comment" required minlength="3" maxlength="1000" placeholder="Nhận xét về giao dịch"></textarea>
            <button class="btn" type="submit">Gửi đánh giá</button>
          </form>`) : ''}
        <button class="chip" data-reviews="${o.sellerId}">Xem đánh giá người bán</button>
        <div class="row" style="margin-top:8px">
          ${seller && o.status==='Chờ xác nhận' ? `<button class="btn" data-order="${o.id}" data-st="Đã xác nhận">Xác nhận</button>
            <button class="btn out" data-order="${o.id}" data-st="Đã từ chối">Từ chối</button>` : ''}
          ${seller && o.status==='Đã xác nhận' ? `<button class="btn" data-order="${o.id}" data-st="Chờ người mua nhận">Đã giao sản phẩm</button>` : ''}
          ${!seller && o.status==='Chờ người mua nhận' ? `<button class="btn" data-order="${o.id}" data-st="Hoàn thành">Đã nhận hàng</button>` : ''}
          ${!seller && ['Chờ xác nhận','Đã xác nhận'].includes(o.status) ? `<button class="btn ghost" data-order="${o.id}" data-st="Đã hủy">Hủy đơn</button>` : ''}
        </div>
      </div>`;
    }).join('') || `<div class="empty">Chưa có đơn hàng</div>`}</div>
  `, true);
}

const supportStatuses = { open: 'Chờ xử lý', in_progress: 'Đang xử lý', resolved: 'Đã giải quyết' };
async function loadSupport(admin = false, more = false) {
  if (admin && state.user?.role !== 'admin') return toast('Không có quyền quản trị');
  const token = state.token;
  const faq = admin ? { faq: [] } : await api('/api/support/faq');
  const result = state.user ? await api(`/api/${admin ? 'admin/support' : 'support'}?status=${state.supportStatus}&offset=${more ? state.supportTickets.length : 0}`) : { tickets: [], hasMore: false };
  if (state.token !== token) return;
  state.supportFaq = faq.faq;
  state.supportTickets = more ? [...new Map([...state.supportTickets, ...result.tickets].map(t => [t.id, t])).values()] : result.tickets;
  state.supportMore = result.hasMore;
  state.supportAdmin = admin;
  go('support');
}
async function openSupport(id) {
  if (!ensureAuth()) return;
  const token = state.token;
  const result = await api('/api/support/' + id);
  if (state.token !== token) return;
  if (state.supportImage) URL.revokeObjectURL(state.supportImage);
  state.supportImage = null;
  state.supportTicket = result.ticket; state.supportReplies = result.replies;
  go('support-ticket');
  if (result.ticket.attachmentUrl) {
    try {
      const response = await fetch(result.ticket.attachmentUrl, { headers: { Authorization: 'Bearer ' + token } });
      if (!response.ok) throw new Error('Không tải được ảnh đính kèm');
      const blob = await response.blob();
      if (state.token !== token || state.supportTicket?.id !== id || state.view !== 'support-ticket') return;
      state.supportImage = URL.createObjectURL(blob);
      const image = document.getElementById('support-image');
      if (image) { image.src = state.supportImage; image.hidden = false; }
    } catch (e) { toast(e.message); }
  }
}
function supportView() {
  return layout(state.supportAdmin ? 'Quản lý hỗ trợ' : 'Trung tâm hỗ trợ', `<div class="pad">
    ${!state.supportAdmin ? `<h2>Câu hỏi thường gặp</h2>${state.supportFaq.map(q => `<details class="list-item"><summary>${escapeHtml(q.question)}</summary><p>${escapeHtml(q.answer)}</p></details>`).join('')}<h2>Yêu cầu của tôi</h2>${state.user ? '<button class="btn" id="new-support">Gửi yêu cầu hỗ trợ</button>' : '<p>Đăng nhập từ tab Cá nhân để gửi và theo dõi yêu cầu.</p>'}` : ''}
    ${state.user ? `<label>Trạng thái<select class="field" id="support-filter"><option value="">Tất cả</option>${Object.entries(supportStatuses).map(([v,l]) => `<option value="${v}" ${state.supportStatus === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
    ${state.supportTickets.map(t => `<button class="list-item notification-item" data-ticket="${t.id}"><b>${escapeHtml(t.subject)}</b><p>${supportStatuses[t.status]} · ${escapeHtml(t.category)}${state.supportAdmin ? ' · ' + escapeHtml(t.ownerName) : ''}</p></button>`).join('') || (state.user ? '<p>Chưa có yêu cầu hỗ trợ phù hợp</p>' : '')}
    ${state.supportMore ? '<button class="btn" id="support-more">Xem thêm</button>' : ''}
  </div>`, true);
}
function supportCreateView() {
  return layout('Gửi yêu cầu hỗ trợ', `<div class="pad"><p>Không gửi mật khẩu hoặc mã xác thực trong nội dung hay ảnh đính kèm.</p><form id="support-create-form">
    <label>Tiêu đề<input class="field" name="subject" required minlength="5" maxlength="120"></label>
    <label>Nhóm hỗ trợ<select class="field" name="category">${['Tài khoản','Tin đăng','Giao dịch','Khác'].map(c => `<option>${c}</option>`).join('')}</select></label>
    <label>Mô tả vấn đề<textarea class="field" name="message" rows="6" required minlength="10" maxlength="4000"></textarea></label>
    <label>Ảnh minh chứng (tối đa 5 MB)<input class="field" name="image" type="file" accept="image/jpeg,image/png,image/webp"></label>
    <button class="btn" type="submit">Gửi yêu cầu</button></form></div>`, true);
}
function supportTicketView() {
  const t = state.supportTicket;
  if (!t) return supportView();
  const admin = state.user?.role === 'admin';
  return layout('Chi tiết hỗ trợ', `<div class="pad"><h2>${escapeHtml(t.subject)}</h2><p>${supportStatuses[t.status]} · ${escapeHtml(t.category)}<br>Người gửi: ${escapeHtml(t.ownerName)}</p>
    <p style="white-space:pre-wrap">${escapeHtml(t.message)}</p>
    ${t.attachmentUrl ? `<img id="support-image" class="detail-img" alt="Ảnh đính kèm riêng tư" ${state.supportImage ? `src="${state.supportImage}"` : 'hidden'}>` : ''}
    <h3>Trao đổi hỗ trợ</h3>${state.supportReplies.map(r => `<div class="list-item"><b>${escapeHtml(r.authorName)} · ${r.authorRole === 'admin' ? 'Quản trị viên' : 'Sinh viên'}</b><p style="white-space:pre-wrap">${escapeHtml(r.message)}</p><small>${new Date(r.createdAt).toLocaleString('vi-VN')}</small></div>`).join('') || '<p>Chưa có phản hồi</p>'}
    ${t.status !== 'resolved' || admin ? `<form id="support-reply-form">
      ${admin ? `<label>Trạng thái sau phản hồi<select class="field" name="status">${Object.entries(supportStatuses).map(([v,l]) => `<option value="${v}" ${(t.status === 'open' ? 'in_progress' : t.status) === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>` : ''}
      <label>Nội dung phản hồi<textarea class="field" name="message" rows="4" required minlength="3" maxlength="4000"></textarea></label><button class="btn" type="submit">Gửi phản hồi</button></form>` : '<button class="btn ghost" id="support-reopen">Vấn đề chưa được giải quyết — Mở lại yêu cầu</button>'}
  </div>`, true);
}

async function openModeration(id) {
  const [detail, history] = await Promise.all([api('/api/listings/' + id), api(`/api/admin/listings/${id}/moderation`)]);
  const p = detail.listing;
  const dialog = document.createElement('dialog');
  dialog.innerHTML = `<h2>Kiểm duyệt tin đăng</h2>
    <img class="detail-img" src="${img(p.imageUrl)}" alt="${escapeHtml(p.title)}">
    <h3>${escapeHtml(p.title)}</h3><p>${money(p.price)} · ${escapeHtml(p.category)} · ${escapeHtml(p.condition)}</p>
    <p>Người bán: ${escapeHtml(p.sellerName)}<br>Khu vực: ${escapeHtml(p.location)}<br>Trạng thái: ${escapeHtml(p.status)}</p>
    <p>${escapeHtml(p.description)}</p>
    ${p.moderationReason ? `<p>Lý do: ${escapeHtml(p.moderationReason)}</p>` : ''}
    ${p.moderationStatus === 'pending' ? `<form id="moderation-form"><label>Ghi chú / lý do từ chối<textarea class="field" name="reason" rows="3" maxlength="1000"></textarea></label><p>Từ chối cần lý do ít nhất 8 ký tự.</p><button type="submit" class="btn" data-action="approve">Duyệt tin</button> <button type="submit" class="btn out" data-action="reject">Từ chối</button><p role="alert" id="moderation-error"></p></form>` : ''}
    <h3>Lịch sử kiểm duyệt</h3>
    ${history.logs.map(log => `<p><b>${escapeHtml(log.adminName)} · ${{approve:'Duyệt',reject:'Từ chối',remove:'Ẩn tin'}[log.action] || escapeHtml(log.action)}</b><br>${escapeHtml(log.reason)}<br>${new Date(log.createdAt).toLocaleString('vi-VN')}</p>`).join('') || '<p>Chưa có lịch sử</p>'}
    <button class="chip" id="close-moderation">Đóng</button>`;
  dialog.querySelector('#close-moderation').onclick = () => dialog.close();
  dialog.addEventListener('close', () => dialog.remove());
  dialog.querySelector('form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const action = event.submitter.dataset.action;
    const reason = new FormData(event.target).get('reason').trim();
    const error = dialog.querySelector('#moderation-error');
    if (action === 'reject' && reason.length < 8) { error.textContent = 'Nhập lý do từ chối ít nhất 8 ký tự'; return; }
    const buttons = [...event.target.querySelectorAll('button')];
    buttons.forEach(button => { button.disabled = true; });
    try {
      await api(`/api/admin/listings/${id}/moderation`, { method: 'POST', body: { action, reason } });
      dialog.close();
      await loadAdmin();
      toast('Đã kiểm duyệt và thông báo người bán');
    } catch (e) { buttons.forEach(button => { button.disabled = false; }); error.textContent = e.message; }
  });
  document.body.append(dialog);
  dialog.showModal();
}

function adminView() {
  const t = state.adminTab;
  const s = state.admin.stats || {};
  return layout('Quản trị hệ thống', `
    <div class="pad">
      <div class="chips">
        ${[['stats','Tổng quan'],['users','Người dùng'],['listings','Tin đăng'],['orders','Đơn hàng'],['reports','Báo cáo'],['reviews','Đánh giá'],['categories','Danh mục'],['support','Hỗ trợ']].map(([id,l]) =>
          `<button class="chip ${t===id?'on':''}" data-admin="${id}">${l}</button>`).join('')}
      </div>
      ${t==='stats' ? `
        ${[['Người dùng', s.users],['Đã xác minh', s.verified],['Chờ xác minh', s.pendingVerify],['Tin đăng', s.listings],['Tin chờ duyệt', s.pendingListings],['Đang bán', s.selling],['Đơn hàng', s.orders],['Báo cáo chờ', s.reports]].map(([k,v]) =>
          `<div class="stat"><span>${k}</span><b>${v ?? 0}</b></div>`).join('')}
      ` : ''}
      ${t === 'categories' ? `<p>Ngừng sử dụng để chặn đăng tin mới; tin cũ vẫn được giữ. Chỉ xóa được danh mục chưa có tin.</p><button class="btn" id="add-category">Thêm danh mục</button>${state.admin.categories.map(c => `<div class="list-item"><b>${escapeHtml(c.name)}</b><p>${c.listingCount} tin · ${c.active ? 'Đang sử dụng' : 'Đã ngừng sử dụng'}</p><button class="chip" data-edit-category="${c.id}">Đổi tên</button> <button class="chip" data-toggle-category="${c.id}" data-active="${c.active ? 'false' : 'true'}">${c.active ? 'Ngừng sử dụng' : 'Sử dụng lại'}</button> ${c.listingCount === 0 ? `<button class="chip" data-delete-category="${c.id}">Xóa</button>` : ''}</div>`).join('')}` : ''}
      ${t==='users' ? state.admin.users.map((u) => `
        <div class="list-item">
          <b>${escapeHtml(u.name)}</b> · ${escapeHtml(u.email)}<br>
          <span class="sub">${u.university || ''} · ${u.verified ? 'Đã xác minh' : 'Chưa xác minh'} · ${u.banned ? 'Đã khóa' : u.role}</span>
          <div class="row" style="margin-top:8px">
            ${!u.verified ? `<button class="btn" data-user="${u.id}" data-act="verify">Duyệt SV</button>` : ''}
            <button class="btn ghost" data-user="${u.id}" data-act="${u.banned?'unban':'ban'}">${u.banned?'Mở khóa':'Khóa'}</button>
          </div>
        </div>`).join('') : ''}
      ${t==='listings' ? `<label><input type="checkbox" id="pending-only" ${state.adminPendingOnly ? 'checked' : ''}> Chỉ xem tin chờ duyệt</label>` : ''}
      ${t==='listings' ? state.admin.listings.filter(p => !state.adminPendingOnly || p.moderationStatus === 'pending').map((p) => `
        <div class="list-item">
          <b>${escapeHtml(p.title)}</b><div class="sub">${escapeHtml(p.sellerName)} · ${escapeHtml(p.status)}</div>
          <button class="btn" data-moderate-listing="${p.id}">Xem nội dung / Kiểm duyệt</button>
          <button class="btn ghost" data-hide="${p.id}">Ẩn tin</button>
        </div>`).join('') || '<div class="empty">Không có tin phù hợp</div>' : ''}
      ${t==='orders' ? state.admin.orders.map((o) => `
        <div class="list-item"><b>${escapeHtml(o.title)}</b><div class="sub">${escapeHtml(o.status)} · ${money(o.price)}</div></div>
      `).join('') : ''}
      ${t==='reviews' ? state.admin.reviews.map(r => `<div class="list-item"><b>${r.rating}/5 · ${r.hidden ? 'Đã ẩn' : 'Công khai'}</b><p>${escapeHtml(r.comment)}</p><button class="btn ghost" data-moderate-review="${r.id}" data-hidden="${r.hidden ? 'false' : 'true'}">${r.hidden ? 'Hiện lại' : 'Ẩn đánh giá'}</button></div>`).join('') || '<p>Chưa có đánh giá</p>' : ''}
      ${t==='reports' ? state.admin.reports.map((r) => `
        <div class="list-item">
          <b>${escapeHtml(r.status)}</b>
          <p>${escapeHtml(r.reason)}</p>
          ${r.status==='Chờ xử lý' ? `<button class="btn" data-report="${r.id}">Đã xử lý</button>` : ''}
        </div>`).join('') || `<div class="empty">Không có báo cáo</div>` : ''}
    </div>
  `, true);
}

function render() {
  const map = {
    home: homeView, fav: favView, sell: sellView, chats: chatsView, profile: profileView,
    account: accountView, password: accountView,
    offers: offersView,
    notifications: notificationsView, notification: notificationDetailView,
    support: supportView, 'support-create': supportCreateView, 'support-ticket': supportTicketView,
    login: loginView, register: registerView, verify: verifyView, detail: detailView,
    checkout: checkoutView, editor: editorView, chat: chatView, orders: ordersView, admin: adminView,
  };
  root.innerHTML = (map[state.view] || homeView)();
  updateSyncBanner();
  bind();
  const msgs = document.getElementById('msgs');
  if (msgs) msgs.scrollTop = msgs.scrollHeight;
}

function bind() {
  document.getElementById('add-category')?.addEventListener('click', () => editCategory());
  document.querySelectorAll('[data-edit-category]').forEach(button => button.addEventListener('click', () => editCategory(state.admin.categories.find(c => c.id === button.dataset.editCategory))));
  document.querySelectorAll('[data-toggle-category]').forEach(button => button.addEventListener('click', async () => {
    button.disabled = true;
    try { await api('/api/admin/categories/' + button.dataset.toggleCategory, { method: 'PATCH', body: { active: button.dataset.active === 'true' } }); await loadCategories(); await loadAdmin(); }
    catch (e) { button.disabled = false; toast(e.message); }
  }));
  document.querySelectorAll('[data-delete-category]').forEach(button => button.addEventListener('click', async () => {
    if (!confirm('Xóa danh mục chưa có tin này?')) return;
    button.disabled = true;
    try { await api('/api/admin/categories/' + button.dataset.deleteCategory, { method: 'DELETE' }); await loadCategories(); await loadAdmin(); }
    catch (e) { button.disabled = false; toast(e.message); }
  }));
  document.getElementById('refresh-products')?.addEventListener('click', () => loadListings().catch(error => toast(error.message)));
  document.getElementById('support-center')?.addEventListener('click', () => loadSupport(false).catch(error => toast(error.message)));
  document.getElementById('new-support')?.addEventListener('click', () => { if (ensureAuth()) go('support-create'); });
  document.getElementById('support-filter')?.addEventListener('change', event => { state.supportStatus = event.target.value; loadSupport(state.supportAdmin).catch(error => toast(error.message)); });
  document.getElementById('support-more')?.addEventListener('click', async event => {
    event.target.disabled = true;
    try { await loadSupport(state.supportAdmin, true); } catch (e) { event.target.disabled = false; toast(e.message); }
  });
  document.querySelectorAll('[data-ticket]').forEach(button => button.addEventListener('click', () => openSupport(button.dataset.ticket).catch(e => toast(e.message))));
  document.getElementById('support-create-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const form = new FormData(event.target);
    const file = form.get('image');
    if (file?.size > 5 * 1024 * 1024) return toast('Ảnh tối đa 5 MB');
    if (!file?.size) form.delete('image');
    const button = event.target.querySelector('button'); button.disabled = true;
    try { const result = await api('/api/support', { method: 'POST', body: form }); await openSupport(result.ticket.id); }
    catch (e) { button.disabled = false; toast(e.message); }
  });
  document.getElementById('support-reply-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.target.querySelector('button'); button.disabled = true;
    try { await api(`/api/support/${state.supportTicket.id}/replies`, { method: 'POST', body: Object.fromEntries(new FormData(event.target)) }); await openSupport(state.supportTicket.id); }
    catch (e) { button.disabled = false; toast(e.message); }
  });
  document.getElementById('support-reopen')?.addEventListener('click', async () => {
    try { await api(`/api/support/${state.supportTicket.id}/reopen`, { method: 'POST' }); await openSupport(state.supportTicket.id); }
    catch (e) { toast(e.message); }
  });
  document.getElementById('pending-only')?.addEventListener('change', event => { state.adminPendingOnly = event.target.checked; render(); });
  document.querySelectorAll('[data-moderate-listing]').forEach(button => button.addEventListener('click', () => openModeration(button.dataset.moderateListing).catch(error => toast(error.message))));
  for (const id of ['notification-bell', 'profile-notifications', 'reload-notifications']) {
    document.getElementById(id)?.addEventListener('click', () => loadNotifications().catch(error => toast(error.message)));
  }
  document.getElementById('more-notifications')?.addEventListener('click', async event => {
    event.target.disabled = true;
    try { await loadNotifications(true); } catch (error) { event.target.disabled = false; toast(error.message); }
  });
  document.getElementById('read-all-notifications')?.addEventListener('click', async () => {
    try { await api('/api/notifications/read-all', { method: 'PATCH' }); await loadNotifications(); }
    catch (error) { toast(error.message); }
  });
  document.querySelectorAll('[data-notification]').forEach(button => button.addEventListener('click', async () => {
    try {
      const notification = state.notifications.find(n => n.id === button.dataset.notification);
      await api(`/api/notifications/${notification.id}/read`, { method: 'PATCH' });
      state.notification = notification;
      await refreshNotificationCount();
      go('notification');
    } catch (error) { toast(error.message); }
  }));
  document.getElementById('open-notification-target')?.addEventListener('click', async () => {
    const n = state.notification;
    try {
      if (n.kind === 'order' && n.data.orderId) return await loadOrders(n.data.orderId);
      if (n.kind === 'support' && n.data.ticketId) return await openSupport(n.data.ticketId);
      if (n.kind === 'chat' || n.kind === 'offer') {
        const listing = (await api('/api/listings/' + n.data.listingId)).listing;
        if (n.kind === 'chat') await openChat(listing, n.data.otherId);
        else await loadOffers(listing);
      } else if (n.data.listingId) await openListing(n.data.listingId);
    } catch (error) { toast(error.message); }
  });
  document.getElementById('all-offers')?.addEventListener('click', () => loadOffers(null).catch(error => toast(error.message)));
  document.getElementById('listing-offers')?.addEventListener('click', () => loadOffers(state.listing).catch(error => toast(error.message)));
  document.getElementById('new-offer')?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.target.querySelector('button');
    button.disabled = true;
    try {
      await api('/api/offers', { method: 'POST', body: { listingId: state.offerListing.id, amount: Number(new FormData(event.target).get('amount')) } });
      await loadOffers();
      toast('Đã gửi đề nghị giá');
    } catch (error) { button.disabled = false; toast(error.message); }
  });
  document.querySelectorAll('[data-offer]').forEach(button => button.addEventListener('click', async () => {
    const body = { action: button.dataset.action };
    if (body.action === 'counter') {
      const value = prompt('Nhập giá đề nghị mới (đồng):');
      if (value === null) return;
      body.amount = Number(value);
    }
    button.disabled = true;
    try { await api(`/api/offers/${button.dataset.offer}/respond`, { method: 'POST', body }); await loadOffers(); }
    catch (error) { button.disabled = false; toast(error.message); }
  }));
  document.querySelectorAll('[data-buy-offer]').forEach(button => button.addEventListener('click', async () => {
    try {
      const offer = state.offers.find(o => o.id === button.dataset.buyOffer);
      state.listing = (await api('/api/listings/' + offer.listingId)).listing;
      state.checkoutOffer = offer;
      go('checkout');
    } catch (error) { toast(error.message); }
  }));
  document.getElementById('edit-profile')?.addEventListener('click', () => go('account'));
  document.getElementById('change-password')?.addEventListener('click', () => go('password'));
  document.getElementById('account-form')?.addEventListener('submit', async event => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.target));
    const password = state.view === 'password';
    if (password && body.newPassword !== body.confirmation) return toast('Mật khẩu nhập lại chưa khớp');
    const button = event.target.querySelector('button');
    button.disabled = true;
    try {
      if (password) {
        await api('/api/me/password', { method: 'POST', body });
        logout();
        go('login');
        toast('Đã đổi mật khẩu. Vui lòng đăng nhập lại');
      } else {
        const data = await api('/api/me', { method: 'PATCH', body });
        saveAuth(null, data.user);
        go('profile');
        toast('Đã cập nhật hồ sơ');
      }
    } catch (error) { button.disabled = false; toast(error.message); }
  });
  document.getElementById('filters')?.addEventListener('submit', async event => {
    event.preventDefault();
    const previous = state.filters;
    state.filters = Object.fromEntries(new FormData(event.target));
    try { await loadListings(); } catch (error) { state.filters = previous; toast(error.message); }
  });
  document.getElementById('reset-filters')?.addEventListener('click', () => { state.filters = {}; loadListings().catch(error => toast(error.message)); });
  document.querySelectorAll('[data-moderate-review]').forEach(button => button.addEventListener('click', async () => {
    try {
      await api(`/api/admin/reviews/${button.dataset.moderateReview}`, { method: 'PATCH', body: { hidden: button.dataset.hidden === 'true' } });
      await loadAdmin();
    } catch (error) { toast(error.message); }
  }));
  document.querySelectorAll('[data-review]').forEach(form => form.addEventListener('submit', async event => {
    event.preventDefault();
    const button = form.querySelector('button');
    button.disabled = true;
    try {
      const fields = new FormData(form);
      await api(`/api/orders/${form.dataset.review}/review`, { method: 'POST', body: { rating: Number(fields.get('rating')), comment: fields.get('comment') } });
      await loadOrders();
      toast('Đã gửi đánh giá');
    } catch (error) { button.disabled = false; toast(error.message); }
  }));
  document.querySelectorAll('[data-reviews]').forEach(button => button.addEventListener('click', async () => {
    try {
      const data = await api(`/api/users/${button.dataset.reviews}/reviews`);
      const dialog = document.createElement('dialog');
      dialog.innerHTML = `<h2>Đánh giá người bán</h2><p>${data.average.toFixed(1)}/5 · ${data.count} đánh giá</p>${data.reviews.map(r => `<p><b>${escapeHtml(r.reviewerName)} · ${r.rating}/5</b><br>${escapeHtml(r.comment)}</p>`).join('') || '<p>Chưa có đánh giá</p>'}<button class="btn">Đóng</button>`;
      dialog.querySelector('button').onclick = () => dialog.close();
      dialog.addEventListener('close', () => dialog.remove());
      document.body.append(dialog);
      dialog.showModal();
    } catch (error) { toast(error.message); }
  }));
  document.getElementById('back')?.addEventListener('click', () => go(state.tab === 'profile' ? 'profile' : 'home'));
  document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => go(b.dataset.tab)));
  document.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { state.category = b.dataset.cat; loadListings(); }));
  document.getElementById('q')?.addEventListener('change', (e) => { state.q = e.target.value; loadListings(); });
  document.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => openListing(el.dataset.open)));
  document.getElementById('to-login')?.addEventListener('click', () => go('login'));
  document.getElementById('to-register')?.addEventListener('click', () => go('register'));
  document.getElementById('to-verify')?.addEventListener('click', () => go('verify'));
  document.getElementById('to-orders')?.addEventListener('click', () => { if (ensureAuth()) loadOrders(); });
  document.getElementById('to-admin')?.addEventListener('click', loadAdmin);
  document.getElementById('logout')?.addEventListener('click', logout);
  document.getElementById('new-listing')?.addEventListener('click', () => {
    if (!ensureAuth()) return;
    if (!state.user.verified && state.user.role !== 'admin') return go('verify');
    state.listing = null; go('editor');
  });
  document.getElementById('do-login')?.addEventListener('click', async () => {
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: { email: document.getElementById('email').value, password: document.getElementById('password').value } });
      saveAuth(data.token, data.user);
      go('home');
      toast('Đăng nhập thành công');
    } catch (e) { toast(e.message); }
  });
  document.getElementById('do-register')?.addEventListener('click', async () => {
    try {
      const body = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        studentId: document.getElementById('studentId').value,
        university: document.getElementById('university').value,
      };
      const data = await api('/api/auth/register', { method: 'POST', body });
      const login = await api('/api/auth/login', { method: 'POST', body: { email: body.email, password: body.password } });
      saveAuth(login.token, login.user);
      state.pendingCode = data.verifyCode;
      go('verify');
      toast('Mã xác minh: ' + data.verifyCode);
    } catch (e) { toast(e.message); }
  });
  document.getElementById('do-verify')?.addEventListener('click', async () => {
    try {
      const data = await api('/api/auth/verify', { method: 'POST', body: { code: document.getElementById('code').value } });
      saveAuth(null, data.user);
      go('profile');
      toast(data.message);
    } catch (e) { toast(e.message); }
  });
  document.getElementById('resend')?.addEventListener('click', async () => {
    try {
      const data = await api('/api/auth/resend-code', { method: 'POST' });
      toast('Mã mới: ' + data.verifyCode);
    } catch (e) { toast(e.message); }
  });
  document.getElementById('buy')?.addEventListener('click', () => { if (ensureAuth()) { if (!state.user.verified) return go('verify'); state.checkoutOffer = null; go('checkout'); } });
  document.getElementById('chat')?.addEventListener('click', () => openChat(state.listing, state.listing.sellerId));
  document.getElementById('fav')?.addEventListener('click', async () => {
    if (!ensureAuth()) return;
    try { state.listing.favorite = await offline.favorite(state.listing); render(); }
    catch (error) { toast(error.message); }
  });
  document.getElementById('report')?.addEventListener('click', async () => {
    const reason = prompt('Lý do báo cáo (tối thiểu 8 ký tự)');
    if (!reason) return;
    try { await api('/api/reports', { method: 'POST', body: { listingId: state.listing.id, reason } }); toast('Đã gửi báo cáo'); }
    catch (e) { toast(e.message); }
  });
  document.getElementById('edit-listing')?.addEventListener('click', () => go('editor'));
  document.getElementById('toggle-status')?.addEventListener('click', async () => {
    const status = state.listing.status === 'Đã ẩn' ? 'Đang bán' : 'Đã ẩn';
    await api(`/api/listings/${state.listing.id}/status`, { method: 'PATCH', body: { status } });
    openListing(state.listing.id);
  });
  document.getElementById('confirm-buy')?.addEventListener('click', async () => {
    try {
      await api('/api/orders', { method: 'POST', body: { listingId: state.listing.id, address: document.getElementById('address').value, offerId: state.checkoutOffer?.id } });
      toast('Đặt mua thành công');
      loadOrders();
    } catch (e) { toast(e.message); }
  });
  document.getElementById('save-listing')?.addEventListener('click', async () => {
    const fd = new FormData();
    fd.append('title', document.getElementById('title').value);
    fd.append('price', document.getElementById('price').value);
    fd.append('category', document.getElementById('category').value);
    fd.append('condition', document.getElementById('condition').value);
    fd.append('location', document.getElementById('location').value);
    fd.append('description', document.getElementById('description').value);
    const file = document.getElementById('image').files[0];
    if (file) fd.append('image', file);
    try {
      if (state.listing?.id) await api('/api/listings/' + state.listing.id, { method: 'PUT', body: fd });
      else await api('/api/listings', { method: 'POST', body: fd });
      toast('Đã gửi tin để quản trị viên duyệt');
      go('sell');
    } catch (e) { toast(e.message); }
  });
  document.getElementById('ai-category')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    const result = document.getElementById('ai-category-result');
    button.disabled = true;
    try {
      const config = await api('/api/ai/status');
      if (config.sendsExternally && !confirm('Gửi tên và mô tả sản phẩm tới OpenAI để gợi ý danh mục? Không gửi thông tin riêng tư.')) return;
      const response = await api('/api/ai/suggest-category', { method: 'POST', body: { title: document.getElementById('title').value, description: document.getElementById('description').value } });
      result.replaceChildren();
      const note = document.createElement('p'); note.textContent = response.reason; result.append(note);
      if (!response.abstained) for (const suggestion of response.suggestions) {
        const option = document.createElement('button'); option.className = 'chip'; option.type = 'button'; option.textContent = suggestion.category;
        option.addEventListener('click', () => { document.getElementById('category').value = suggestion.category; toast('Đã chọn danh mục. Bạn có thể đổi lại.'); });
        result.append(option);
      }
    } catch (error) { result.textContent = 'Chưa kết nối được AI. Bạn vẫn có thể tự chọn danh mục.'; }
    finally { button.disabled = false; }
  });
  document.getElementById('send')?.addEventListener('click', sendChat);
  document.getElementById('msg')?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendChat(); });
  document.querySelectorAll('[data-order]').forEach((b) => b.addEventListener('click', async () => {
    await api('/api/orders/' + b.dataset.order, { method: 'PATCH', body: { status: b.dataset.st } });
    loadOrders();
  }));
  document.querySelectorAll('.chat-open').forEach((el) => el.addEventListener('click', async () => {
    const listing = { id: el.dataset.listing, title: el.dataset.title };
    openChat(listing, el.dataset.other);
  }));
  document.querySelectorAll('[data-admin]').forEach((b) => b.addEventListener('click', () => { if (b.dataset.admin === 'support') return loadSupport(true).catch(e => toast(e.message)); state.adminTab = b.dataset.admin; render(); }));
  document.querySelectorAll('[data-user]').forEach((b) => b.addEventListener('click', async () => {
    const act = b.dataset.act;
    const body = act === 'verify' ? { verified: true } : { banned: act === 'ban' };
    await api('/api/admin/users/' + b.dataset.user, { method: 'PATCH', body });
    loadAdmin();
  }));
  document.querySelectorAll('[data-hide]').forEach((b) => b.addEventListener('click', async () => {
    await api('/api/admin/listings/' + b.dataset.hide, { method: 'DELETE' });
    loadAdmin();
  }));
  document.querySelectorAll('[data-report]').forEach((b) => b.addEventListener('click', async () => {
    await api('/api/admin/reports/' + b.dataset.report, { method: 'PATCH', body: { status: 'Đã xử lý' } });
    loadAdmin();
  }));
}

async function sendChat() {
  const input = document.getElementById('msg');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  await api(`/api/chats/${state.listing.id}/${state.chatOther}`, { method: 'POST', body: { text } });
  state.messages = (await api(`/api/chats/${state.listing.id}/${state.chatOther}`)).messages;
  render();
}

function editCategory(category) {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = `<h2>${category ? 'Đổi tên danh mục' : 'Thêm danh mục'}</h2><form><label>Tên danh mục<input class="field" name="name" value="${escapeHtml(category?.name)}" required minlength="2" maxlength="60"></label><p role="alert"></p><button class="btn" type="submit">Lưu</button> <button class="chip" type="button">Hủy</button></form>`;
  dialog.querySelector('[type="button"]').onclick = () => dialog.close();
  dialog.addEventListener('close', () => dialog.remove());
  dialog.querySelector('form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.target.querySelector('[type="submit"]'); button.disabled = true;
    try {
      await api('/api/admin/categories' + (category ? '/' + category.id : ''), { method: category ? 'PATCH' : 'POST', body: { name: new FormData(event.target).get('name').trim() } });
      dialog.close(); await loadCategories(); await loadAdmin();
    } catch (e) { button.disabled = false; dialog.querySelector('[role="alert"]').textContent = e.message; }
  });
  document.body.append(dialog); dialog.showModal();
}

async function loadAdmin() {
  if (!state.user || state.user.role !== 'admin') return toast('Không có quyền quản trị');
  const [stats, users, listings, orders, reports, reviews, categoryData] = await Promise.all([
    api('/api/admin/stats'),
    api('/api/admin/users'),
    api('/api/admin/listings'),
    api('/api/admin/orders'),
    api('/api/admin/reports'),
    api('/api/admin/reviews'),
    api('/api/admin/categories'),
  ]);
  state.admin = { stats, users: users.users, listings: listings.listings, orders: orders.orders, reports: reports.reports, reviews: reviews.reviews, categories: categoryData.categories };
  state.view = 'admin';
  render();
}

connectSocket();
setInterval(() => { offline.sync().catch(() => {}); }, 20000);
window.addEventListener('online', () => { offline.sync(true).then(() => loadListings()).catch(() => {}); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
loadListings().catch((e) => { root.innerHTML = `<div class="empty">${e.message}</div>`; });
