# Hồi quy TV1

Từ backend chạy npm run db:generate, npm test, npm run typecheck và npm run lint. Từ frontend chạy npm run typecheck, npm run lint và npm test. Tại gốc chạy node scripts/tv1-check.cjs để đối chiếu route và phân công.

Kiểm thử tích hợp dùng PostgreSQL riêng cục bộ đã migration và seed. Đặt DATABASE_URL và TEST_DATABASE_URL bằng nhau, TV1_DISPOSABLE=yes rồi chạy node scripts/tv1-check.cjs --integration. Không dùng trên DB chia sẻ. Bài thử vòng đời tài khoản thay đổi ngày hết hạn thử.

Phạm vi gồm token sai, người sở hữu, hai phiên chỉnh sửa, quyền khôi phục, lọc kết hợp, dữ liệu nháp, kết nối lại và ánh xạ nhãn giả lập. Không thay thế kiểm thử Chat Service, dịch vụ kiểm duyệt hoặc ML Kit thực.

## Hồi quy H01–H04 · TV1

Từ frontend chạy npm run typecheck, npm run lint và npm test. Các trường hợp dùng SQLite của Node kiểm tra lưu bền. Các test giao diện dùng mock API, ảnh và SecureStore. Cần nghiệm thu lại trên điện thoại thật.

| Mã | Hành vi cần giữ | Kiểm thử |
|---|---|---|
| H01 | Sau đăng nhập, tắt mạng và khởi động lại. Mở nháp từ màn hình đầu, chỉ cho soạn và xem trước. Khi có mạng, xác minh lại. Nếu phiên bị từ chối thì bỏ quyền cục bộ. | sessionRestore.test.cjs, launch.native.test.js, draftPublish.native.test.js |
| H02 | Ngắt kết nối sau gửi, đóng màn hình và thử lại cùng nội dung. Dùng lại mã yêu cầu và các ID ảnh đã lưu. Không tự đăng. | draftPersistence.test.cjs và draftPublish.native.test.js |
| H03 | Nâng cấp SQLite cũ hai lần. Giá bằng 0, chuỗi có dấu phân cách, số 0 đầu và giá vượt giới hạn vẫn khôi phục được. Chỉ cho đăng giá hợp lệ. | draftPersistence.test.cjs |
| H04 | Khi xóa tài khoản, đợi ghi đang chạy, từ chối ghi chờ và callback từ màn hình cũ. Không tác động tài khoản khác. | draftPersistence.test.cjs |

Phiên từ bản cũ chỉ có refresh token cần xác thực trực tuyến một lần để bổ sung ID chủ nháp trong SecureStore. Muốn thử khởi động nguội không mạng cần APK chứa bundle độc lập. Development build đang có cần Metro.
