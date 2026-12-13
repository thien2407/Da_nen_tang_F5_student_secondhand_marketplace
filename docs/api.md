# API TV1

Hợp đồng [OpenAPI](../specs/001-student-marketplace/contracts/openapi.json) dùng tiền tố /api/v1. Xem GET /api/health riêng cho trạng thái tiến trình. Sau npm run build ở backend, từ gốc chạy node backend/scripts/check-routes.cjs. Đã đối chiếu 31 cặp phương thức và đường dẫn. 36 thao tác còn lại trong hợp đồng chưa được mount trong bộ router này.

| Nhu cầu | Request | Lưu ý |
|---|---|---|
| Xác thực | POST /auth/login | Web dùng X-Platform web và cookie, app lưu refresh token trong SecureStore |
| Danh sách | GET /listings?q=... | Giữ bộ lọc, lấy tiếp bằng meta.nextCursor |
| Đăng bán | POST /listings | Bearer, Idempotency-Key, ảnh đã tải lên /media/images |
| Sửa tin | PATCH /listings/{id} | Gửi version hiện tại. 409 yêu cầu tải lại |
| Tin cá nhân | GET /me/listings | Phạm vi tài khoản hiện tại |
| Hồ sơ công khai | GET /users/{id} | Không trả email |

Đối chiếu requestId khi cần xem log. Không ghi lại token. Xem schema, mã phản hồi và ràng buộc từng trường trong OpenAPI. Kiểm tra route không chứng minh mọi payload đã khớp.
