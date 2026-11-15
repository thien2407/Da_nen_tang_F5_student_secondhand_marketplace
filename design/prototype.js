// Run with the connected Figma Plugin API. Does not overwrite existing screens.
const page = figma.currentPage;
page.name = 'Chợ Sinh Viên · Prototype';
const created = [], mutated = [];
const buttons = await figma.importComponentSetByKeyAsync('ab924dce8b851fd820bd0d56da24a9c489311ae6');
const fields = await figma.importComponentSetByKeyAsync('a54980c1c99c62912ab39e9e30fe5c267c98edb4');
const buttonBase = buttons.children.find(n => n.name === 'Type=Round, Size=Small, State=Enabled');
const fieldBase = fields.children.find(n => n.name.includes('Style=Outlined, State=Enabled, Text configurations=Input text, Leading icon=False, Trailing icon=False'));
if (!buttonBase || !fieldBase) throw new Error('Material 3 variants not found');
const fontMap = new Map();
for (const base of [buttonBase, fieldBase]) for (const t of base.findAllWithCriteria({ types: ['TEXT'] })) {
  for (const s of t.getStyledTextSegments(['fontName'])) fontMap.set(JSON.stringify(s.fontName), s.fontName);
}
for (const f of fontMap.values()) await figma.loadFontAsync(f);
const fonts = await figma.listAvailableFontsAsync();
for (const style of ['Regular', 'Medium', 'Bold']) {
  if (!fonts.some(f => f.fontName.family === 'Roboto' && f.fontName.style === style)) throw new Error('Roboto missing');
  await figma.loadFontAsync({ family: 'Roboto', style });
}
const green = { r: .09, g: .42, b: .36 }, ink = { r: .08, g: .16, b: .14 }, muted = { r: .35, g: .41, b: .39 };
const track = node => { created.push(node.id); return node; };
function text(parent, str, size = 16, bold = false, color = ink, width = 342) {
  const t = track(figma.createText()); parent.appendChild(t);
  t.fontName = { family: 'Roboto', style: bold ? 'Bold' : 'Regular' }; t.fontSize = size;
  t.characters = str; t.fills = [{ type: 'SOLID', color }]; t.resize(width, 24); t.textAutoResize = 'HEIGHT'; return t;
}
function col(parent, name, pad = 0) {
  const f = track(figma.createAutoLayout('VERTICAL')); parent.appendChild(f);
  f.name = name; f.fills = []; f.itemSpacing = 12;
  f.paddingTop = pad; f.paddingBottom = pad; f.paddingLeft = pad; f.paddingRight = pad;
  f.resize(342, 20); f.layoutSizingHorizontal = 'FILL'; f.primaryAxisSizingMode = 'AUTO'; return f;
}
function field(parent, label, value) {
  const n = track(fieldBase.createInstance()); parent.appendChild(n);
  n.setProperties({ 'Label text#52808:484': label, 'Input text#52808:726': value, 'Show supporting text#52051:0': false });
  n.resize(342, 56); n.layoutSizingHorizontal = 'FILL'; return n;
}
const links = [];
function button(parent, label, target) {
  const n = track(buttonBase.createInstance()); parent.appendChild(n);
  n.setProperties({ 'Label text#58653:0': label, 'Show icon#58653:51': false });
  n.resize(342, 48); n.layoutSizingHorizontal = 'FILL'; n.name = label; links.push([n, target]); return n;
}
function card(parent, title, body) {
  const f = col(parent, title, 16); f.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  f.cornerRadius = 16; f.strokes = [{ type: 'SOLID', color: { r: .83, g: .88, b: .86 } }];
  text(f, title, 18, true, ink, 310); text(f, body, 14, false, muted, 310); return f;
}
const screens = [
  ['login', 'Đăng nhập', 'Chào bạn trở lại', ['Email|an@student.edu.vn', 'Mật khẩu|••••••••'], [['Đăng nhập', 'home'], ['Xem chợ trước', 'home']]],
  ['home', 'Chợ Sinh Viên', 'Mua đồ cũ, tiết kiệm hơn', [], [['Bộ lọc sản phẩm', 'filters'], ['Xem giáo trình', 'detail'], ['Đăng bán sản phẩm', 'editor'], ['Dùng thử mất mạng', 'offline']]],
  ['filters', 'Lọc và sắp xếp', 'Tìm đồ phù hợp với bạn', ['Giá từ|50.000 đ', 'Giá đến|200.000 đ', 'Khu vực|Đà Nẵng', 'Sắp xếp|Mới nhất'], [['Áp dụng bộ lọc', 'home'], ['Xóa bộ lọc', 'home']]],
  ['detail', 'Giáo trình Giải tích 1', '65.000 đ · Tốt · Giáo trình', [], [['Nhắn tin người bán', 'chat'], ['Thương lượng giá', 'offer'], ['Đặt mua', 'checkout'], ['Về trang chủ', 'home']]],
  ['chat', 'Trao đổi với Hoa', 'Giáo trình Giải tích 1', ['Tin nhắn|Nhận ở cổng trường được không?'], [['Gửi tin nhắn', 'detail'], ['Xem đề nghị giá', 'offer']]],
  ['offer', 'Thương lượng giá', 'Đề nghị có hiệu lực 48 giờ', ['Giá đề nghị|55.000 đ'], [['Gửi · mô phỏng chấp nhận', 'checkout'], ['Về chi tiết sản phẩm', 'detail']]],
  ['checkout', 'Xác nhận đặt mua', 'Giá áp dụng 55.000 đ', ['Địa điểm giao dịch|Cổng trường VKU'], [['Xác nhận đặt mua', 'orders'], ['Quay lại', 'detail']]],
  ['orders', 'Đơn hàng của tôi', 'Giá trong đơn giữ nguyên', [], [['Mô phỏng nhận hàng', 'reviews'], ['Xem thông báo đơn', 'detail'], ['Trang chủ', 'home']]],
  ['reviews', 'Đánh giá giao dịch', 'Chỉ đánh giá sau khi hoàn tất', ['Số sao|5 trên 5', 'Nhận xét|Sách đúng mô tả, nhận thuận tiện'], [['Gửi đánh giá', 'home']]],
  ['editor', 'Đăng bán sản phẩm', 'Tin sẽ chờ quản trị viên duyệt', ['Tên sản phẩm|Laptop Dell RAM 8GB SSD', 'Giá bán|4.500.000 đ', 'Mô tả|Laptop dùng học tập, hoạt động tốt'], [['AI gợi ý danh mục', 'ai'], ['Gửi tin để duyệt', 'pending'], ['Trang chủ', 'home']]],
  ['ai', 'Gợi ý từ AI', 'Phân loại từ nội dung tin', [], [['Chọn Điện tử', 'editor'], ['Tự chọn danh mục', 'editor']]],
  ['pending', 'Tin của tôi', 'Tin đã gửi · Chờ duyệt', [], [['Xem luồng quản trị · demo', 'admin'], ['Trang chủ', 'home']]],
  ['admin', 'Kiểm duyệt tin đăng', 'Vai trò quản trị viên · demo', [], [['Duyệt tin', 'home'], ['Từ chối và nêu lý do', 'rejected']]],
  ['rejected', 'Tin cần chỉnh sửa', 'Lý do đã gửi cho người bán', [], [['Sửa và gửi lại', 'editor'], ['Trang chủ', 'home']]],
  ['offline', 'Dữ liệu đã lưu', 'Đang mất kết nối', [], [['Lưu yêu thích khi mất mạng', 'sync'], ['Về trang chủ', 'home']]],
  ['sync', 'Chờ đồng bộ', '1 thay đổi đã lưu trên máy', [], [['Kết nối lại và đồng bộ · demo', 'home'], ['Xem tin đã lưu', 'offline']]],
];
const details = {
  home: ['Giáo trình Giải tích 1', '65.000 đ · Đà Nẵng\nSách còn tốt, có thể nhận gần trường.'],
  detail: ['Người bán Hoa Trần', 'Sinh viên · Đại học Kinh tế\nSách còn mới, có ghi chú vài trang.'],
  chat: ['Hoa Trần', 'Được bạn, chiều nay mình có ở cổng trường.'],
  offer: ['Giá niêm yết 65.000 đ', 'Chấp nhận giá chưa giữ hàng. Máy chủ kiểm tra lại khi đặt mua.'],
  checkout: ['Giá thống nhất 55.000 đ', 'Thanh toán và nhận hàng trực tiếp giữa hai bên.'],
  orders: ['Giáo trình Giải tích 1', '55.000 đ · Chờ người mua nhận\nChỉ xác nhận khi đã kiểm tra sản phẩm.'],
  ai: ['Danh mục đề xuất Điện tử', 'Dựa trên tên và mô tả.\nAI có thể sai, bạn quyết định danh mục cuối.'],
  pending: ['Laptop Dell RAM 8GB SSD', '4.500.000 đ · Chờ duyệt\nTin chưa xuất hiện công khai.'],
  admin: ['Laptop Dell RAM 8GB SSD', 'Xem thông tin trước khi duyệt. Từ chối cần có lý do.'],
  rejected: ['Cần mô tả tình trạng pin', 'Bổ sung tình trạng pin và lỗi nếu có để người mua hiểu rõ.'],
  offline: ['Giáo trình đã lưu', '65.000 đ · Dữ liệu có thể đã cũ\nẢnh chưa được tải xuống ngoại tuyến.'],
  sync: ['Đã lưu yêu thích', 'Chưa gửi lên máy chủ. Có thể đóng mở ứng dụng và đồng bộ sau.'],
};
const frames = {};
const start = Math.max(160, ...page.children.map(n => n.x + n.width + 120));
for (let i = 0; i < screens.length; i++) {
  const [key, title, subtitle, inputs, actions] = screens[i];
  const f = track(figma.createAutoLayout('VERTICAL')); page.appendChild(f); frames[key] = f;
  f.name = String(i + 1).padStart(2, '0') + ' ' + title; f.resize(390, 844);
  f.primaryAxisSizingMode = 'FIXED'; f.counterAxisSizingMode = 'FIXED';
  f.x = start + (i % 4) * 470; f.y = 120 + Math.floor(i / 4) * 940;
  f.paddingTop = 30; f.paddingBottom = 24; f.paddingLeft = 24; f.paddingRight = 24; f.itemSpacing = 16;
  f.fills = [{ type: 'SOLID', color: { r: .965, g: .98, b: .97 } }]; f.cornerRadius = 28; f.clipsContent = true;
  text(f, 'CHỢ SINH VIÊN', 12, true, green); text(f, title, 26, true); text(f, subtitle, 15, false, muted);
  const content = col(f, 'Nội dung'); for (const line of inputs) { const [label, value] = line.split('|'); field(content, label, value); }
  if (details[key]) card(content, ...details[key]);
  const spacer = track(figma.createFrame()); f.appendChild(spacer); spacer.fills = []; spacer.resize(342, 1); spacer.layoutSizingVertical = 'FILL';
  const actionsFrame = col(f, 'Thao tác'); for (const [label, to] of actions) button(actionsFrame, label, to);
  text(f, 'Prototype tương tác · Dữ liệu minh họa', 11, false, muted);
}
for (const [node, key] of links) {
  await node.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: frames[key].id, navigation: 'NAVIGATE', transition: { type: 'DISSOLVE', duration: .18, easing: { type: 'EASE_OUT' } } }] }]);
  mutated.push(node.id);
}
page.flowStartingPoints = [{ nodeId: frames.login.id, name: 'Người mua' }, { nodeId: frames.editor.id, name: 'Người bán và AI' }, { nodeId: frames.admin.id, name: 'Quản trị viên' }, { nodeId: frames.offline.id, name: 'Offline và đồng bộ' }];
figma.viewport.scrollAndZoomIntoView([frames.home, frames.detail]);
return { createdNodeIds: created, mutatedNodeIds: mutated, frames: Object.fromEntries(Object.entries(frames).map(([k, f]) => [k, f.id])), screenCount: screens.length, interactionCount: links.length, flowCount: page.flowStartingPoints.length };
