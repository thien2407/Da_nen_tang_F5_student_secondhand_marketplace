# TV1 · Tích hợp TV2 từ PR 13

Bản kiểm tra trên nhánh tv1-tv2-integration lấy từ main 0d2fcc7, giữ 52 commit của 33d7332. Đối chiếu 125 mã trong [bảng truy vết](pr13-trace.md). Chưa đóng checkbox Spec Kit hoặc nghiệm thu thiết bị.

## Phạm vi đã thử

| Mã | Kiểm tra |
| --- | --- |
| H13.01–03 | Ghép OpenAPI và so khớp 67 cặp phương thức/đường dẫn. Supertest kiểm 15 đường dẫn có xác thực. Có lối vào yêu thích, nhắn tin, thông báo từ ứng dụng. |
| H13.04 | PostgreSQL 17 cục bộ, 12 migration, 9 role. Thử rollback trong giao dịch. Kịch bản communication tạo login NOINHERIT tạm và dùng SET ROLE trong từng giao dịch. |
| H13.05, H13.11, H13.14 | SQLite ở Node với adapter mô phỏng Expo. Thử thêm tin đã gỡ trước tin hợp lệ, retry và tải snapshot thiếu. Web dùng API khi online. |
| H13.06, H13.08 | HTTP và Socket.IO trên loopback, ba tài khoản giả. Kiểm tra phát sự kiện một lần sau gửi lại. Unit test thu hồi phiên khác trong lúc kết nối. |
| H13.07 | Test giả lập Expo ticket và receipt, không gửi ra thiết bị. Kiểm tra gửi bị tắt theo mặc định. |
| H13.09 | Test tín hiệu TV3 và lọc người nhận. Còn cần thao tác admin trên bản cài thật. |
| H13.10 | Ảnh thử bằng provider giả. Kiểm tra người nhận được đọc và người ngoài nhận 403 qua API thật. |
| H13.12 | Mở lại sau khi ẩn trả đúng ID và xuất hiện trong danh sách của người mở. |
| H13.13 | 45 mã trong tiêu đề 52 commit gốc. Không viết lại lịch sử. |
| H13.15 | Tắt publisher rồi gửi lại cùng clientMessageId. Chỉ lưu một thông báo. |
| H13.16 | Kịch bản CI database bổ sung backend/scripts/check-communication.cjs. Expo export web và Android chỉ kiểm tra đóng gói. |

## Cách tái kiểm

Dùng database PostgreSQL 17 dùng một lần trên 127.0.0.1 tên marketplace_test. Đặt DATABASE_URL và TEST_DATABASE_URL trùng nhau như job database trong Marketplace CI. Cài npm ci ở backend, chạy npm run db:generate, npm run db:deploy, npm run build, node scripts/check-routes.cjs và node scripts/check-communication.cjs. Kịch bản tạo dữ liệu thử trong DB tạm, không dùng DB chia sẻ.

## Chưa nghiệm thu

- Không áp dụng migration lên Supabase. Trước khi chạy dịch vụ trên môi trường khác cần áp dụng migration và quyền SET ROLE theo docs/deployment.md sau khi được duyệt.
- Push provider chỉ hoạt động khi EXPO_PUSH_ENABLED=true. EXPO_ACCESS_TOKEN chỉ ở backend nếu dự án bật yêu cầu xác thực Expo. Cần cấu hình FCM/APNs, build lại native có plugin và kiểm tra trên thiết bị. Migration 015 tạo PushOutbox trong cùng giao dịch với thông báo khi bật push. Worker quét lúc khởi động, khi có thông báo và mỗi 30 giây khi server hoạt động. Mỗi lượt tối đa 20 job, khóa 90 giây, tối đa 6 lần mỗi giai đoạn, hết hạn sau 24 giờ. Tra receipt sau 15 phút. DELIVERED chỉ xác nhận receipt của Expo. Render ngủ làm chậm xử lý đến khi thức. Nếu tiến trình dừng sau khi Expo nhận nhưng trước khi lưu ticket, có thể gửi trùng. Không bật push trước khi áp dụng migration.
- Kiểm thử thiết bị Android theo T040, T046, T047, T072 và T073 trong [bảng bàn giao](tv2-communication.md). Cần kiểm tra mất mạng, tắt và mở lại, hai thiết bị, đổi tài khoản, quyền thông báo, mở từ push, truy cập từ màn hình thật, hiệu năng ảnh và SQLite, sáng tối, bàn phím, Safe Area và kích thước màn hình.
- Chưa có APK mới, số đo thiết bị hoặc minh chứng release T076.04–05. Không coi bản export là APK đã cài.
