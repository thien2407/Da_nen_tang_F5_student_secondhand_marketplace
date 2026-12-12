# Dùng kho giả trên ba máy

Ví dụ độc lập TypeScript trong repository.ts minh họa lấy danh sách qua interface. Chạy từ gốc bằng Node 22.18+ với node --test docs/team/mock/repository.test.mjs. Ví dụ chạy trong bộ nhớ, không kết nối server hay thay cấu hình ứng dụng.

1. TV1 cung cấp kiểu dùng chung và duyệt hợp đồng. TV2 dùng T035/T041, TV3 dùng T063. Đặt interface riêng ở domain của feature. Giữ cùng chữ ký hàm, dữ liệu và lỗi cho cả hai adapter.
2. Implement mock và HTTP ở data. Chỉ bootstrap được chọn nguồn bằng cấu hình tường minh. Chặn mock ngoài dev/test. Hiện nhãn “Dữ liệu mẫu” trên màn hình dùng mock. HTTP lỗi phải hiện lỗi, không tự chuyển sang mock.
3. Mỗi ca tạo một kho mới, tách theo tài khoản. Dùng UUID giả, thời gian cố định và ảnh mẫu. Không dùng dữ liệu cá nhân. Chạy đủ thành công, rỗng, mất mạng, thiếu quyền, xung đột. Mock lỗi truyền code cho lớp xử lý, không ghi thay đổi vào DB thật.
4. TV2 chuẩn bị tin ACTIVE/SOLD, chat chỉ đọc, gửi lại cùng operationId. TV3 chuẩn bị báo cáo trùng và Admin thiếu quyền. TV1 kiểm tra phiên hết hạn và chủ sở hữu. Dùng chung case cho adapter thật sau khi ghép API, so kết quả trước khi đóng task.
5. PR ghi nguồn dữ liệu, lệnh test, kết quả và các ca chưa chạy thật. Kết quả mock không chứng minh tính bền vững SQLite, quyền máy chủ hoặc đồng bộ đa thiết bị.
