# F10 · Kiểm thử Web ngày 13/12/2026

TV1, nhánh codex/f10-web từ main 635a804. Chưa phát hành. Các kết quả dưới đây là local, dùng PostgreSQL 17 riêng, Playwright headless và dữ liệu giả. Email và lưu ảnh của máy chủ thử nghiệm được mô phỏng.

## H10.09 · FE08, FE10, FE16–FE21

- Chạy backend/scripts/test-catalog.cjs trên cụm mới sau 17 migration và seed. Đạt 101 tin mỗi cách sắp xếp, kiểm tra ảnh bìa đầu tiên. Kiểm thử catalog phía client xác nhận thứ tự ảnh.
- backend/scripts/test-market.cjs đạt. Cập nhật phiên bản cũ trả 409, người khác sửa và xóa trả 403. Chủ tin chuyển HIDDEN → ACTIVE → SOLD → ACTIVE rồi xóa thành công. Kiểm thử tích hợp xác thực đạt.
- Khi dùng database thứ hai trong cùng cụm đã có role vku_runtime, migration 003 báo role đã tồn tại. Tái chạy với cụm độc lập thành công. Chưa thay đổi migration.
- Còn kiểm tra ảnh thật và hai tab mở đồng thời khi giá thay đổi. Tab cũ từng giữ giá cũ đến khi tải lại.
