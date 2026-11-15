import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

test('marketplace filters, offers, orders, reviews and account security', async () => {
  const supportDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'csv-support-test-'));
  const child = spawn(process.execPath, ['server.js'], {
    cwd: new URL('.', import.meta.url),
    env: { ...process.env, PORT: '0', MARKET_DB_PATH: ':memory:', MARKET_SUPPORT_DIR: supportDirectory },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', data => { stderr += data; });
  try {
    const port = await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`Server timeout: ${stderr}`)), 15000);
      child.once('exit', () => { clearTimeout(timer); reject(new Error(stderr)); });
      child.stdout.on('data', data => {
        const match = String(data).match(/127\.0\.0\.1:(\d+)/);
        if (match) { clearTimeout(timer); resolve(match[1]); }
      });
    });
    const request = async (path, token, method = 'GET', body) => {
      const multipart = body instanceof FormData;
      const res = await fetch(`http://127.0.0.1:${port}/api${path}`, {
        method, headers: { ...(multipart ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: multipart ? body : body ? JSON.stringify(body) : undefined,
      });
      return { status: res.status, data: await res.json() };
    };
    const login = async (email, password = 'Student123!') => (await request('/auth/login', null, 'POST', { email, password })).data;
    const filtered = (await request('/listings?minPrice=90000&maxPrice=350000&condition=T%E1%BB%91t&sort=price_desc')).data.listings;
    assert.ok(filtered.length > 0);
    assert.ok(filtered.every(l => /\?v=[a-f0-9]{16}$/.test(l.imageUrl)));
    const listingResponse = await fetch(`http://127.0.0.1:${port}/api/listings`);
    assert.equal(listingResponse.headers.get('cache-control'), 'no-store');
    assert.ok(filtered.every(l => l.price >= 90000 && l.price <= 350000 && l.condition === 'Tốt'));
    assert.deepEqual(filtered.map(l => l.price), filtered.map(l => l.price).sort((a, b) => b - a));
    const school = (await request('/listings?university=' + encodeURIComponent('Bách khoa'))).data.listings;
    assert.ok(school.length > 0);
    assert.ok(school.every(l => l.sellerUniversity.includes('Bách khoa')));
    assert.equal((await request('/listings?minPrice=500&maxPrice=1')).status, 400);
    assert.equal((await request('/listings?minPrice=abc')).status, 400);
    assert.equal((await request('/listings?sort=invalid')).status, 400);
    assert.equal((await request('/listings?location=nonexistent-location')).data.listings.length, 0);
    const buyer = await login('binh@student.edu.vn');
    const seller = await login('an@student.edu.vn');
    const admin = await login('admin@chosinhvien.vn', 'Admin123!');
    const originalCategories = (await request('/categories')).data.categories;
    assert.equal(originalCategories.length, 5);
    assert.equal((await request('/admin/categories', buyer.token)).status, 403);
    assert.equal((await request('/admin/categories', null, 'POST', { name: 'Mục mới' })).status, 401);
    assert.equal((await request('/admin/categories', admin.token, 'POST', { name: 'Tất cả' })).status, 400);
    assert.equal((await request('/admin/categories', admin.token, 'POST', { name: '  GIÁO TRÌNH  ' })).status, 409);
    const createdCategory = await request('/admin/categories', admin.token, 'POST', { name: '  Đồ dùng   học tập  ' });
    assert.equal(createdCategory.status, 201);
    assert.equal(createdCategory.data.category.name, 'Đồ dùng học tập');
    const categoryPath = '/admin/categories/' + createdCategory.data.category.id;
    const categoryListing = (await request('/listings', seller.token, 'POST', {
      title: 'Đồ dùng kiểm thử danh mục', description: 'Nội dung đủ dài để kiểm tra đổi danh mục',
      price: 50000, category: 'Đồ dùng học tập', condition: 'Tốt', location: 'Cổng trường',
    })).data.listing;
    assert.ok(categoryListing.id);
    assert.equal((await request(categoryPath, admin.token, 'PATCH', { name: 'Giáo trình' })).status, 409);
    assert.equal((await request(categoryPath, admin.token, 'PATCH', { name: 'Phụ kiện học tập' })).status, 200);
    assert.equal((await request('/listings/' + categoryListing.id, seller.token)).data.listing.category, 'Phụ kiện học tập');
    assert.equal((await request('/listings/' + categoryListing.id, seller.token)).data.listing.moderationStatus, 'pending');
    assert.equal((await request(categoryPath, admin.token, 'DELETE')).status, 409);
    assert.equal((await request(categoryPath, admin.token, 'PATCH', { active: false })).status, 200);
    assert.ok(!(await request('/categories')).data.categories.some(c => c.id === createdCategory.data.category.id));
    assert.equal((await request('/listings', seller.token, 'POST', {
      title: 'Tin không hợp lệ', description: 'Không thể đăng ở danh mục đã ngừng sử dụng', price: 10000, category: 'Phụ kiện học tập', location: 'Cổng trường',
    })).status, 400);
    assert.equal((await request(categoryPath, admin.token, 'PATCH', { active: true })).status, 200);
    const unused = (await request('/admin/categories', admin.token, 'POST', { name: 'Danh mục tạm' })).data.category;
    assert.equal((await request('/admin/categories/' + unused.id, admin.token, 'DELETE')).status, 200);
    for (const c of originalCategories) assert.equal((await request('/admin/categories/' + c.id, admin.token, 'PATCH', { active: false })).status, 200);
    assert.equal((await request(categoryPath, admin.token, 'PATCH', { active: false })).status, 409);
    for (const c of originalCategories) assert.equal((await request('/admin/categories/' + c.id, admin.token, 'PATCH', { active: true })).status, 200);
    assert.ok((await request('/support/faq')).data.faq.length >= 4);
    assert.equal((await request('/support')).status, 401);
    assert.equal((await request('/admin/support', buyer.token)).status, 403);
    assert.equal((await request('/support', buyer.token, 'POST', { subject: 'abc', category: 'Khác', message: 'Mình cần kiểm tra hỗ trợ.' })).status, 400);
    const supportForm = image => {
      const form = new FormData();
      form.set('subject', 'Cần kiểm tra trạng thái đơn'); form.set('category', 'Giao dịch'); form.set('message', 'Mình cần trợ giúp về cách theo dõi trạng thái đơn hàng.');
      form.set('image', new Blob([image], { type: 'image/png' }), 'evidence.png');
      return form;
    };
    assert.equal((await request('/support', buyer.token, 'POST', supportForm(Buffer.from('not a real image')))).status, 400);
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jBz0AAAAASUVORK5CYII=', 'base64');
    const supportCreated = await request('/support', buyer.token, 'POST', supportForm(png));
    assert.equal(supportCreated.status, 201);
    const ticket = supportCreated.data.ticket;
    assert.equal(ticket.status, 'open');
    const supportPath = `/support/${ticket.id}`;
    assert.equal((await request(supportPath, seller.token)).status, 404);
    assert.equal((await request(supportPath + '/replies', seller.token, 'POST', { message: 'Không có quyền' })).status, 404);
    assert.equal((await request(supportPath + '/reopen', seller.token, 'POST')).status, 404);
    assert.equal((await request('/support', seller.token)).data.tickets.length, 0);
    assert.equal((await request('/admin/support', admin.token)).data.tickets[0].id, ticket.id);
    assert.equal((await request(supportPath + '/attachment')).status, 401);
    assert.equal((await request(supportPath + '/attachment', seller.token)).status, 404);
    const attachment = await fetch(`http://127.0.0.1:${port}/api${supportPath}/attachment`, { headers: { Authorization: `Bearer ${buyer.token}` } });
    assert.equal(attachment.status, 200);
    assert.ok(attachment.headers.get('cache-control').includes('no-store'));
    assert.ok(Buffer.from(await attachment.arrayBuffer()).equals(png));
    assert.equal((await request(supportPath + '/replies', buyer.token, 'POST', { message: 'Tự đóng yêu cầu', status: 'resolved' })).status, 400);
    assert.equal((await request(supportPath + '/replies', admin.token, 'POST', { message: 'Bạn vào Cá nhân để xem danh sách đơn.', status: 'in_progress' })).status, 201);
    const supportDetail = (await request(supportPath, buyer.token)).data;
    assert.equal(supportDetail.ticket.status, 'in_progress');
    assert.equal(supportDetail.replies[0].authorRole, 'admin');
    assert.equal((await request(supportPath + '/replies', admin.token, 'POST', { message: 'Đã hoàn tất hướng dẫn.', status: 'resolved' })).status, 201);
    assert.equal((await request(supportPath + '/replies', buyer.token, 'POST', { message: 'Tôi muốn hỏi thêm' })).status, 409);
    assert.equal((await request(supportPath + '/reopen', buyer.token, 'POST')).status, 200);
    assert.equal((await request(supportPath + '/replies', buyer.token, 'POST', { message: 'Tôi muốn hỏi thêm về đơn hủy' })).status, 201);
    assert.ok((await request('/notifications?limit=100', buyer.token)).data.notifications.some(n => n.kind === 'support' && n.data.ticketId === ticket.id));
    const listing = (await request('/listings')).data.listings.find(l => l.sellerId === seller.user.id);
    // Negotiate a separate item so the completed-order/review scenario stays independent.
    const negotiationItem = (await request('/listings', seller.token, 'POST', {
      title: 'Sách thử thương lượng', description: 'Sách còn nguyên vẹn để kiểm thử giao dịch',
      price: 100000, category: 'Giáo trình', condition: 'Tốt', location: 'Cổng trường',
    })).data.listing;
    assert.ok(negotiationItem.id);
    assert.equal(negotiationItem.status, 'Chờ duyệt');
    assert.equal(negotiationItem.moderationStatus, 'pending');
    const moderationPath = `/admin/listings/${negotiationItem.id}/moderation`;
    assert.equal((await request(`/listings/${negotiationItem.id}`)).status, 404);
    assert.equal((await request(`/listings/${negotiationItem.id}`, buyer.token)).status, 404);
    assert.equal((await request(`/listings/${negotiationItem.id}`, seller.token)).status, 200);
    assert.ok(!(await request('/listings')).data.listings.some(l => l.id === negotiationItem.id));
    assert.equal((await request(`/listings/${negotiationItem.id}/status`, seller.token, 'PATCH', { status: 'Đang bán' })).status, 409);
    assert.equal((await request(`/listings/${negotiationItem.id}`, seller.token, 'PUT', { status: 'Đang bán' })).status, 400);
    assert.equal((await request(moderationPath, seller.token, 'POST', { action: 'approve' })).status, 403);
    assert.equal((await request(moderationPath, admin.token, 'POST', { action: 'reject', reason: 'ngắn' })).status, 400);
    const rejected = await request(moderationPath, admin.token, 'POST', { action: 'reject', reason: 'Cần bổ sung mô tả chi tiết hơn' });
    assert.equal(rejected.status, 200);
    assert.equal(rejected.data.listing.moderationReason, 'Cần bổ sung mô tả chi tiết hơn');
    assert.equal((await request(moderationPath, buyer.token)).status, 403);
    const resubmitted = await request(`/listings/${negotiationItem.id}`, seller.token, 'PUT', { description: 'Đã bổ sung thông tin sách và tình trạng chi tiết.' });
    assert.equal(resubmitted.data.listing.moderationStatus, 'pending');
    assert.equal(resubmitted.data.listing.moderationReason, '');
    assert.equal((await request(moderationPath, admin.token, 'POST', { action: 'approve' })).status, 200);
    assert.equal((await request(moderationPath, admin.token, 'POST', { action: 'approve' })).status, 409);
    assert.equal((await request(moderationPath, admin.token)).data.logs.length, 2);
    assert.ok((await request('/listings')).data.listings.some(l => l.id === negotiationItem.id));
    assert.equal((await request('/offers', buyer.token, 'POST', { listingId: negotiationItem.id, amount: 0 })).status, 400);
    assert.equal((await request('/offers', seller.token, 'POST', { listingId: negotiationItem.id, amount: 80000 })).status, 400);
    const first = await request('/offers', buyer.token, 'POST', { listingId: negotiationItem.id, amount: 60000 });
    assert.equal(first.status, 201);
    const firstPath = `/offers/${first.data.offer.id}/respond`;
    assert.equal((await request(firstPath, buyer.token, 'POST', { action: 'accept' })).status, 403);
    assert.equal((await request(firstPath, admin.token, 'POST', { action: 'accept' })).status, 403);
    assert.equal((await request('/offers', admin.token)).data.offers.length, 0);
    assert.equal((await request('/orders', buyer.token, 'POST', { listingId: negotiationItem.id, address: 'Cổng trường', offerId: first.data.offer.id })).status, 409);
    const counter = await request(firstPath, seller.token, 'POST', { action: 'counter', amount: 75000 });
    assert.equal(counter.status, 200);
    assert.equal(counter.data.offer.parentId, first.data.offer.id);
    assert.equal(counter.data.offer.proposerId, seller.user.id);
    assert.equal((await request(firstPath, seller.token, 'POST', { action: 'accept' })).status, 409);
    assert.equal((await request(`/offers/${counter.data.offer.id}/respond`, buyer.token, 'POST', { action: 'accept' })).status, 200);
    await request('/listings/' + negotiationItem.id, seller.token, 'PUT', { price: 130000 });
    assert.equal((await request(moderationPath, admin.token, 'POST', { action: 'approve' })).status, 200);
    assert.equal((await request('/orders', admin.token, 'POST', { listingId: negotiationItem.id, address: 'Cổng trường', offerId: counter.data.offer.id })).status, 409);
    const negotiatedOrder = await request('/orders', buyer.token, 'POST', { listingId: negotiationItem.id, address: 'Cổng trường', offerId: counter.data.offer.id });
    assert.equal(negotiatedOrder.status, 201);
    assert.equal(negotiatedOrder.data.order.price, 75000);
    const offerHistory = (await request('/offers', buyer.token)).data.offers;
    assert.equal(offerHistory.find(o => o.id === counter.data.offer.id).status, 'used');
    assert.equal((await request('/offers', buyer.token, 'POST', { listingId: negotiationItem.id, amount: 80000 })).status, 409);
    await request('/listings/' + negotiationItem.id, seller.token, 'PUT', { price: 150000 });
    const approvedReserved = await request(moderationPath, admin.token, 'POST', { action: 'approve' });
    assert.equal(approvedReserved.data.listing.status, 'Đã đặt trước');
    assert.equal((await request('/orders', buyer.token)).data.orders.find(o => o.id === negotiatedOrder.data.order.id).price, 75000);
    await request('/orders/' + negotiatedOrder.data.order.id, buyer.token, 'PATCH', { status: 'Đã hủy' });
    assert.equal((await request('/orders', buyer.token, 'POST', { listingId: negotiationItem.id, address: 'Cổng trường', offerId: counter.data.offer.id })).status, 409);
    const second = (await request('/offers', buyer.token, 'POST', { listingId: negotiationItem.id, amount: 100000 })).data.offer;
    const third = (await request('/offers', buyer.token, 'POST', { listingId: negotiationItem.id, amount: 110000 })).data.offer;
    assert.equal((await request(`/offers/${second.id}/respond`, seller.token, 'POST', { action: 'accept' })).status, 409);
    assert.equal((await request(`/offers/${third.id}/respond`, seller.token, 'POST', { action: 'reject' })).status, 200);
    assert.equal((await request('/orders', buyer.token, 'POST', { listingId: negotiationItem.id, address: 'Cổng trường', offerId: third.id })).status, 409);
    const concurrent = await Promise.all([buyer.token, admin.token].map(token => request('/orders', token, 'POST', { listingId: negotiationItem.id, address: 'Cổng trường' })));
    assert.equal(concurrent.filter(r => r.status === 201).length, 1);
    assert.equal(concurrent.find(r => r.status === 201).data.order.price, 150000);
    const winnerToken = [buyer.token, admin.token][concurrent.findIndex(r => r.status === 201)];
    const winnerOrder = concurrent.find(r => r.status === 201).data.order;
    assert.equal((await request(`/admin/listings/${negotiationItem.id}`, admin.token, 'DELETE')).status, 200);
    assert.equal((await request(`/listings/${negotiationItem.id}/status`, seller.token, 'PATCH', { status: 'Đang bán' })).status, 409);
    assert.equal((await request(`/orders/${winnerOrder.id}`, winnerToken, 'PATCH', { status: 'Đã hủy' })).status, 200);
    const hidden = (await request(`/listings/${negotiationItem.id}`, seller.token)).data.listing;
    assert.equal(hidden.status, 'Đã ẩn');
    assert.equal(hidden.moderationStatus, 'removed');
    assert.equal((await request(`/listings/${negotiationItem.id}`)).status, 404);
    assert.ok((await request(moderationPath, admin.token)).data.logs.some(log => log.action === 'remove'));
    assert.equal((await request('/notifications')).status, 401);
    const corsResponse = await fetch(`http://127.0.0.1:${port}/api/notifications`, {
      headers: { Authorization: `Bearer ${buyer.token}`, Origin: 'http://127.0.0.1:8080' },
    });
    assert.equal(corsResponse.headers.get('access-control-allow-origin'), 'http://127.0.0.1:8080');
    const chat = await request(`/chats/${listing.id}/${seller.user.id}`, buyer.token, 'POST', { text: 'Mình có thể xem món hàng chiều nay không?' });
    assert.equal(chat.status, 201);
    const sellerInbox = (await request('/notifications?limit=100', seller.token)).data;
    assert.ok(sellerInbox.notifications.some(n => n.kind === 'chat' && n.data.listingId === listing.id && n.data.otherId === buyer.user.id));
    assert.ok(sellerInbox.notifications.some(n => n.kind === 'offer' && n.data.offerId === first.data.offer.id));
    assert.ok(sellerInbox.notifications.some(n => n.kind === 'order' && n.data.orderId === negotiatedOrder.data.order.id));
    assert.ok(sellerInbox.unreadCount > 1);
    const privateNotification = sellerInbox.notifications[0];
    assert.equal((await request(`/notifications/${privateNotification.id}/read`, buyer.token, 'PATCH')).status, 404);
    const firstPage = (await request('/notifications?limit=1', seller.token)).data;
    const secondPage = (await request('/notifications?limit=1&offset=1', seller.token)).data;
    assert.equal(firstPage.notifications.length, 1);
    assert.equal(firstPage.hasMore, true);
    assert.notEqual(firstPage.notifications[0].id, secondPage.notifications[0].id);
    assert.equal((await request('/notifications?limit=101', seller.token)).status, 400);
    assert.equal((await request('/notifications?offset=-1', seller.token)).status, 400);
    assert.equal((await request(`/notifications/${privateNotification.id}/read`, seller.token, 'PATCH')).status, 200);
    assert.equal((await request(`/notifications/${privateNotification.id}/read`, seller.token, 'PATCH')).status, 200);
    assert.equal((await request('/notifications?limit=1', seller.token)).data.unreadCount, sellerInbox.unreadCount - 1);
    await request('/notifications/read-all', buyer.token, 'PATCH');
    assert.equal((await request('/notifications?limit=1', buyer.token)).data.unreadCount, 0);
    assert.equal((await request('/notifications?limit=1', seller.token)).data.unreadCount, sellerInbox.unreadCount - 1);
    await request('/notifications/read-all', seller.token, 'PATCH');
    assert.equal((await request('/notifications?limit=1', seller.token)).data.unreadCount, 0);
    assert.equal((await request('/notifications', seller.token)).data.total, sellerInbox.total);
    const created = await request('/orders', buyer.token, 'POST', { listingId: listing.id, address: 'Cổng trường' });
    assert.equal(created.status, 201);
    const path = `/orders/${created.data.order.id}`;
    const review = { rating: 5, comment: 'Giao dịch đúng hẹn' };
    assert.equal((await request(`${path}/review`, null, 'POST', review)).status, 401);
    assert.equal((await request(`${path}/review`, seller.token, 'POST', review)).status, 403);
    assert.equal((await request(`${path}/review`, buyer.token, 'POST', review)).status, 400);
    for (const [token, status] of [[seller.token, 'Đã xác nhận'], [seller.token, 'Chờ người mua nhận'], [buyer.token, 'Hoàn thành']]) {
      assert.equal((await request(path, token, 'PATCH', { status })).status, 200);
    }
    for (const rating of [0, 6, 2.5, '5']) {
      assert.equal((await request(`${path}/review`, buyer.token, 'POST', { ...review, rating })).status, 400);
    }
    const saved = await request(`${path}/review`, buyer.token, 'POST', review);
    assert.equal(saved.status, 201);
    assert.equal((await request(`${path}/review`, buyer.token, 'POST', review)).status, 409);
    const publicPath = `/users/${seller.user.id}/reviews`;
    const publicReviews = (await request(publicPath)).data;
    assert.equal(publicReviews.count, 1);
    assert.equal(publicReviews.average, 5);
    assert.equal(publicReviews.reviews[0].comment, review.comment);
    const orders = (await request('/orders', buyer.token)).data.orders;
    assert.equal(orders.find(o => o.id === created.data.order.id).reviewed, true);
    const reviewModerationPath = `/admin/reviews/${saved.data.id}`;
    assert.equal((await request(reviewModerationPath, buyer.token, 'PATCH', { hidden: true })).status, 403);
    assert.equal((await request(reviewModerationPath, admin.token, 'PATCH', { hidden: true })).status, 200);
    assert.equal((await request(publicPath)).data.count, 0);
    assert.equal((await request(reviewModerationPath, admin.token, 'PATCH', { hidden: false })).status, 200);
    assert.equal((await request(publicPath)).data.count, 1);
    assert.equal((await request('/me', null, 'PATCH', { name: 'Người khác' })).status, 401);
    assert.equal((await request('/me', buyer.token, 'PATCH', { name: ' ' })).status, 400);
    assert.equal((await request('/me', buyer.token, 'PATCH', { university: 42 })).status, 400);
    const edited = await request('/me', buyer.token, 'PATCH', { name: ' Bình cập nhật ', studentId: '', university: 'Trường mới', role: 'admin', verified: false });
    assert.equal(edited.status, 200);
    assert.equal(edited.data.user.name, 'Bình cập nhật');
    assert.equal(edited.data.user.studentId, '');
    assert.equal(edited.data.user.role, 'student');
    assert.equal(edited.data.user.verified, true);
    assert.equal(edited.data.user.password_hash, undefined);
    assert.equal((await request('/me', seller.token)).data.user.name, seller.user.name);
    const secondSession = await login('binh@student.edu.vn');
    for (const body of [
      { currentPassword: 'wrong', newPassword: 'NewPassword123!' },
      { currentPassword: 'Student123!', newPassword: 'short' },
      { currentPassword: 'Student123!', newPassword: 'Student123!' },
    ]) assert.equal((await request('/me/password', buyer.token, 'POST', body)).status, 400);
    assert.equal((await request('/me/password', buyer.token, 'POST', { currentPassword: 'Student123!', newPassword: 'NewPassword123!' })).status, 200);
    assert.equal((await request('/me', buyer.token)).status, 401);
    assert.equal((await request('/me', secondSession.token)).status, 401);
    assert.equal((await request('/auth/login', null, 'POST', { email: 'binh@student.edu.vn', password: 'Student123!' })).status, 401);
    const newSession = await login('binh@student.edu.vn', 'NewPassword123!');
    assert.equal((await request('/me', newSession.token)).status, 200);
    assert.equal((await request('/me', seller.token)).status, 200);
  } finally {
    child.kill();
    if (child.exitCode === null) await once(child, 'exit');
    if (path.dirname(supportDirectory) !== path.resolve(os.tmpdir()) || !path.basename(supportDirectory).startsWith('csv-support-test-')) throw new Error('Unexpected test cleanup directory');
    fs.rmSync(supportDirectory, { recursive: true, force: true });
  }
});
