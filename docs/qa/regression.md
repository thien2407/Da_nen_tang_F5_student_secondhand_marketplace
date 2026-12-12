# Hồi quy TV1

Từ backend chạy npm run db:generate, npm test, npm run typecheck và npm run lint. Từ frontend chạy npm run typecheck, npm run lint và npm test. Tại gốc chạy node scripts/tv1-check.cjs để đối chiếu route và phân công.

Kiểm thử tích hợp dùng PostgreSQL riêng cục bộ đã migration và seed. Đặt DATABASE_URL và TEST_DATABASE_URL bằng nhau, TV1_DISPOSABLE=yes rồi chạy node scripts/tv1-check.cjs --integration. Không dùng trên DB chia sẻ. Bài thử vòng đời tài khoản thay đổi ngày hết hạn thử.

Phạm vi gồm token sai, người sở hữu, hai phiên chỉnh sửa, quyền khôi phục, lọc kết hợp, dữ liệu nháp, kết nối lại và ánh xạ nhãn giả lập. Không thay thế kiểm thử Chat Service, dịch vụ kiểm duyệt hoặc ML Kit thực.
