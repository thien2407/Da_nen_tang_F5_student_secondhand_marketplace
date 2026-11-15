import crypto from 'node:crypto';

export const demoPhotos = [
  ['books', '1585521549926-ca6526bda09e', 'https://unsplash.com/photos/stack-of-books-on-white-table-FSLWtjqMa0c'],
  ['study-books', '1520467795206-62e33627e6ce', 'https://unsplash.com/photos/MiJTU6lqksg'],
  ['laptop', '1722864671434-cedda1132d82', 'https://unsplash.com/photos/v6vxTvqeVuo'],
  ['lamp', '1621447980929-6638614633c8', 'https://unsplash.com/s/photos/desk-lamp'],
  ['jacket', '1551537482-f2075a1d41f2', 'https://unsplash.com/photos/i49yJtWD57w'],
  ['keyboard', '1632079003110-d694908500da', 'https://unsplash.com/photos/4GzqVNX0TCQ'],
  ['headphones', '1505740420928-5e560c06d30e', 'https://unsplash.com/photos/PDX_a_82obo'],
  ['backpack', '1553062407-98eeb64c6a62', 'https://unsplash.com/s/photos/school-bag'],
  ['books-year-one', '1736874557045-ce7c22c2b01b', 'https://unsplash.com/s/photos/books-on-table'],
  ['books-english', '1443140570159-279cf334cf24', 'https://unsplash.com/s/photos/open-book'],
  ['books-skills', '1689023538184-b8b7a292bdd8', 'https://unsplash.com/s/photos/books-on-table'],
  ['books-first-year', '1656746337411-eb66d1163fb1', 'https://unsplash.com/s/photos/books-on-table'],
  ['books-weekend', '1644404004992-5c3777f98e84', 'https://unsplash.com/s/photos/books-on-table'],
  ['laptop-dell', '1593642632559-0c6d3fc62b89', 'https://unsplash.com/photos/g2E2NQ5SWSU'],
  ['laptop-backup', '1693596936248-8fab255a3de1', 'https://unsplash.com/photos/d_Vo4cKkiBY'],
  ['lamp-table', '1685735852762-e1325a20da68', 'https://unsplash.com/photos/4wCZCx3aKow'],
  ['lamp-room', '1559234698-07927b48f729', 'https://unsplash.com/s/photos/table-lamp'],
  ['jacket-m', '1555583743-991174c11425', 'https://unsplash.com/s/photos/man-jacket'],
  ['jacket-l', '1681510322309-3cfaceb80119', 'https://unsplash.com/s/photos/denim-jackets'],
  ['keyboard-75', '1625130694338-4110ba634e59', 'https://unsplash.com/photos/c4a_0kycTUE'],
  ['keyboard-study', '1734126048491-a98cd0bef202', 'https://unsplash.com/photos/qPMncUPGceE'],
  ['headphones-language', '1585298723682-7115561c51b7', 'https://unsplash.com/s/photos/headphones'],
  ['backpack-laptop', '1693389986782-78fed79e0e9e', 'https://unsplash.com/photos/9JHClkc2X8Q'],
  ['backpack-clearance', '1528384389982-64b0c3dbc32f', 'https://unsplash.com/photos/sheVJSpXmww'],
];

export const demoPhotoAssignments = {
  'Giáo trình Giải tích 1': 'books', 'Bộ sách tiếng Anh': 'study-books',
  'Laptop Dell Latitude': 'laptop-dell', 'Đèn học để bàn': 'lamp-table',
  'Áo khoác jean': 'jacket', 'Bàn phím cơ': 'keyboard',
  'Bộ giáo trình năm nhất': 'books-year-one', 'Sách luyện đọc tiếng Anh': 'books-english',
  'Combo sách kỹ năng học tập': 'books-skills', 'Tủ sách nhỏ cho tân sinh viên': 'books-first-year',
  'Laptop học tập văn phòng': 'laptop', 'Tai nghe không dây chụp tai': 'headphones',
  'Bàn phím cơ nhỏ gọn 75%': 'keyboard-75', 'Laptop dự phòng cho sinh viên': 'laptop-backup',
  'Đèn bàn cổ mềm màu hồng': 'lamp', 'Đèn học cho phòng trọ': 'lamp-room',
  'Áo khoác denim xanh size M': 'jacket-m', 'Áo khoác jean dáng rộng size L': 'jacket-l',
  'Balo đi học màu xanh navy': 'backpack', 'Balo đựng laptop 14 inch': 'backpack-laptop',
  'Tai nghe học ngoại ngữ': 'headphones-language', 'Bộ sách đọc cuối tuần': 'books-weekend',
  'Bàn phím cơ cho góc học tập': 'keyboard-study', 'Balo sinh viên thanh lý': 'backpack-clearance',
};

if (new Set(demoPhotos.map(([, photo]) => photo)).size !== demoPhotos.length ||
    new Set(Object.values(demoPhotoAssignments)).size !== Object.keys(demoPhotoAssignments).length) {
  throw new Error('Dữ liệu mẫu không được dùng ảnh nguồn trùng nhau');
}

// Stable IDs make re-running the seed safe; existing user listings are never replaced.
export function seedDemoCatalog(db) {
  const sellers = ['an@student.edu.vn', 'binh@student.edu.vn', 'hoa@student.edu.vn', 'minh@student.edu.vn', 'tuan@student.edu.vn']
    .map(email => db.prepare('SELECT id FROM users WHERE email = ?').get(email)?.id).filter(Boolean);
  if (!sellers.length) return 0;
  const items = [
    ['Bộ giáo trình năm nhất', 180000, 'Giáo trình', 'Tốt', 'Liên Chiểu, Đà Nẵng', 'books', 'Bộ sách các môn đại cương, bìa còn nguyên, có ghi chú bằng bút chì. Hẹn xem sách tại cổng trường.'],
    ['Sách luyện đọc tiếng Anh', 95000, 'Giáo trình', 'Như mới', 'Hải Châu, Đà Nẵng', 'study-books', 'Sách luyện đọc và từ vựng cho sinh viên, ít sử dụng, không rách trang.'],
    ['Combo sách kỹ năng học tập', 120000, 'Giáo trình', 'Tốt', 'Ngũ Hành Sơn, Đà Nẵng', 'books', 'Thanh lý sách về phương pháp học và quản lý thời gian. Có thể kiểm tra trước khi nhận.'],
    ['Tủ sách nhỏ cho tân sinh viên', 75000, 'Giáo trình', 'Đã sử dụng', 'Thanh Khê, Đà Nẵng', 'study-books', 'Một bộ sách đọc thêm đã qua sử dụng, có dấu gấp nhẹ. Giá dành cho cả bộ.'],
    ['Laptop học tập văn phòng', 5200000, 'Điện tử', 'Tốt', 'Hải Châu, Đà Nẵng', 'laptop', 'Máy dùng học trực tuyến và soạn bài, RAM 8 GB, SSD 256 GB. Kèm sạc, cho kiểm tra trực tiếp.'],
    ['Tai nghe không dây chụp tai', 280000, 'Điện tử', 'Tốt', 'Liên Chiểu, Đà Nẵng', 'headphones', 'Tai nghe dùng học ngoại ngữ và nghe nhạc, đệm tai sạch, pin dùng được khoảng 5 giờ.'],
    ['Bàn phím cơ nhỏ gọn 75%', 420000, 'Điện tử', 'Như mới', 'Sơn Trà, Đà Nẵng', 'keyboard', 'Bàn phím có dây, đầy đủ phím, gõ ổn định. Đã vệ sinh, kèm cáp kết nối.'],
    ['Laptop dự phòng cho sinh viên', 3300000, 'Điện tử', 'Đã sử dụng', 'Cẩm Lệ, Đà Nẵng', 'laptop', 'Máy cũ dùng Word, Excel và trình duyệt. Pin yếu nên ưu tiên dùng cắm sạc; kiểm tra tại chỗ.'],
    ['Đèn bàn cổ mềm màu hồng', 85000, 'Đồ gia dụng', 'Tốt', 'Ngũ Hành Sơn, Đà Nẵng', 'lamp', 'Đèn học điều chỉnh được hướng chiếu, có bóng và dây nguồn. Phù hợp bàn học ký túc xá.'],
    ['Đèn học cho phòng trọ', 60000, 'Đồ gia dụng', 'Đã sử dụng', 'Thanh Khê, Đà Nẵng', 'lamp', 'Đèn vẫn sáng ổn định, đế có vết xước nhỏ. Chuyển trọ nên thanh lý, nhận trực tiếp.'],
    ['Áo khoác denim xanh size M', 150000, 'Thời trang', 'Tốt', 'Hải Châu, Đà Nẵng', 'jacket', 'Áo jean dáng cơ bản, đã giặt sạch. Có thể hẹn thử và kiểm tra trước khi mua.'],
    ['Áo khoác jean dáng rộng size L', 190000, 'Thời trang', 'Như mới', 'Sơn Trà, Đà Nẵng', 'jacket', 'Áo mặc vài lần, đường chỉ còn đẹp, phù hợp đi học hoặc đi chơi.'],
    ['Balo đi học màu xanh navy', 160000, 'Khác', 'Tốt', 'Liên Chiểu, Đà Nẵng', 'backpack', 'Balo có ngăn laptop và túi trước, khóa kéo hoạt động tốt. Đã vệ sinh sạch.'],
    ['Balo đựng laptop 14 inch', 220000, 'Khác', 'Như mới', 'Cẩm Lệ, Đà Nẵng', 'backpack', 'Balo gọn nhẹ có đệm lưng, ngăn chứa laptop và giáo trình. Dùng ít, không rách.'],
    ['Tai nghe học ngoại ngữ', 180000, 'Điện tử', 'Đã sử dụng', 'Ngũ Hành Sơn, Đà Nẵng', 'headphones', 'Tai nghe âm thanh rõ, dùng ôn nghe và học trực tuyến. Có thể thử bằng điện thoại khi nhận.'],
    ['Bộ sách đọc cuối tuần', 110000, 'Giáo trình', 'Tốt', 'Sơn Trà, Đà Nẵng', 'study-books', 'Bộ sách đọc thêm dành cho sinh viên, giấy còn tốt, bán theo bộ để tiết kiệm.'],
    ['Bàn phím cơ cho góc học tập', 300000, 'Điện tử', 'Tốt', 'Thanh Khê, Đà Nẵng', 'keyboard', 'Bàn phím cũ đã kiểm tra toàn bộ phím, không liệt. Kèm dây, hẹn giao gần trường.'],
    ['Balo sinh viên thanh lý', 90000, 'Khác', 'Đã sử dụng', 'Hải Châu, Đà Nẵng', 'backpack', 'Balo dùng đi học hằng ngày, có vết sờn nhẹ, các ngăn và dây đeo vẫn tốt.'],
  ];
  const insert = db.prepare(`INSERT OR IGNORE INTO listings
    (id, title, description, price, category, condition, seller_id, location, image_url, status, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Đang bán', ?)`);
  let added = 0;
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const [index, [title, price, category, condition, location, photo, description]] of items.entries()) {
      const id = 'demo-catalog-' + crypto.createHash('sha256').update(title).digest('hex').slice(0, 20);
      added += Number(insert.run(id, title, description + '\n\n[Dữ liệu demo – ảnh minh họa, không phải tin rao bán thực tế.]', price, category, condition, sellers[index % sellers.length], location,
        `/uploads/demo-${demoPhotoAssignments[title] || photo}.jpg`, new Date(Date.now() - index * 3600000).toISOString()).changes);
    }
    for (const [old, photo] of [['book','books'], ['toeic','study-books'], ['laptop','laptop'], ['lamp','lamp'], ['jacket','jacket'], ['keyboard','keyboard']]) {
      db.prepare('UPDATE listings SET image_url = ? WHERE image_url = ?').run(`/uploads/demo-${photo}.jpg`, `/uploads/seed-${old}.svg`);
    }
    for (const [title, photo] of Object.entries(demoPhotoAssignments)) {
      db.prepare(`UPDATE listings SET image_url = ? WHERE title = ? AND image_url LIKE '/uploads/demo-%'
        AND seller_id IN (SELECT id FROM users WHERE email IN ('an@student.edu.vn', 'binh@student.edu.vn', 'hoa@student.edu.vn', 'minh@student.edu.vn', 'tuan@student.edu.vn'))`)
        .run(`/uploads/demo-${photo}.jpg`, title);
    }
    db.prepare(`UPDATE listings SET description = description || ?
      WHERE image_url LIKE '/uploads/demo-%' AND description NOT LIKE '%[Dữ liệu demo%'
      AND id NOT LIKE 'demo-catalog-%'`).run('\n\n[Dữ liệu demo – ảnh minh họa, không phải tin rao bán thực tế.]');
    db.exec('COMMIT');
  } catch (error) { db.exec('ROLLBACK'); throw error; }
  return added;
}
