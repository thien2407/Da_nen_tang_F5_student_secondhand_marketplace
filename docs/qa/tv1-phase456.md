# TV1 · Kiểm chứng giai đoạn 4–6

Số giai đoạn theo lịch riêng TV1. Trong task-matrix.json, ba nhóm tương ứng phase 5, 8 và 9 của toàn đội. Mốc đầu 1b3dfa0. Mỗi subtask có SHA riêng, kiểm tra cú pháp tệp mã thay đổi và diff trước commit, kiểm tra lại commit và nội dung sau commit. Các bộ kiểm thử hành vi chạy theo nhóm. Cần review chéo trước khi đánh dấu hoàn tất.

| Nhóm | Phạm vi | Chờ review | Bị chặn |
| --- | --- | ---: | --- |
| 4 | T031–T034, tìm kiếm, lọc, phân trang, chi tiết, hồ sơ | 34 | T034.06 |
| 5 | T049–T052, trạng thái, quyền, xung đột | 21 | T051.02 |
| 6 | T054–T057, nháp và ảnh cục bộ | 27 | — |

## Kiểm thử đã chạy

- Backend chạy npm test và npm run lint. 21 test qua. Dùng PostgreSQL local riêng đã migrate và seed. Chỉ đặt DATABASE_URL và TEST_DATABASE_URL trỏ đến cụm thử dùng một lần. Từ backend chạy node scripts/test-catalog.cjs trước node scripts/test-market.cjs.
- Mỗi thứ tự sắp xếp trả đủ 101 ID khác nhau. Lần đo lại HTTP local mất 46, 42 và 41 ms cho ba lượt phân trang. Kiểm tra lọc, cursor lỗi, quyền truy cập tin, hồ sơ, vòng đời tin, xác thực và hai cập nhật cùng phiên bản trả 200 và 409.
- Frontend chạy npm run typecheck, npm run lint, npm test. 27 test Node và 7 test Jest qua. SQLite thật trên Node kiểm tra thoát tiến trình sau khi lưu, giới hạn dung lượng, thứ tự ảnh, bìa và tách tài khoản. Jest dùng mock API, tệp ảnh và repository khi thử đăng lại cùng khóa và kết nối lại. Kiểm thử Jest đặt gcTime vô hạn cho client tạm để tránh timer giữ tiến trình sau khi unmount.
- Xuất bundle thành công bằng npm run build:web và expo export --platform android. Kiểm tra kiến trúc, phân công và OpenAPI từ gốc repo bằng node scripts/check-architecture.cjs, node specs/001-student-marketplace/assignments/check.cjs và node specs/001-student-marketplace/contracts/build.cjs với và không có --validate.

## Điều kiện còn lại

- T034.06 cần đo cuộn trên thiết bị thật 30 giây và đối chiếu ngưỡng 58 FPS. Số đo HTTP chỉ phản ánh máy local.
- T051.02 cần TV2 nối withChatAccess trong transaction của Chat Service tại T042.08. Kiểm thử lại tạo, gửi và đọc với các trạng thái tin, thành viên ngoài cuộc và tài khoản hạn chế. Hiện mới kiểm thử chính sách và build.
- Nháp SQLite và ảnh bền dành cho native. Kiểm tra camera, quyền tệp, đưa app xuống nền, mở lại, xóa tài khoản và thiếu ảnh trên điện thoại. Web chưa có lưu nháp bền. Sau H02, SQLite giữ mã gửi và ID ảnh theo từng phiên bản nháp native. Chỉ gửi lại khi người dùng xác nhận. Nếu đã sửa nội dung sau khi mất phản hồi, kiểm tra Tin của tôi trước khi đăng vì phiên bản mới có mã gửi riêng.
