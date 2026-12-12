# Hợp đồng của ba máy

Dùng REST JSON dưới /api/v1. Tách đường dẫn theo mục tiêu nghiệp vụ. Mỗi cặp method và path có một operationId duy nhất và x-task-ids. Chỉ duyệt module sau khi mô tả quyền, tham số, dữ liệu vào, validation, kết quả, lỗi, ví dụ và BR. Đọc thêm [quy tắc tích hợp](integration.md).

## Kiểu dùng chung

ID là chuỗi UUID. Thời gian là chuỗi ISO 8601 UTC kết thúc bằng Z. priceVnd là số nguyên không âm. version tăng sau mỗi lần ghi. Phân biệt Favorite.version theo mục với revision theo tài khoản. Retry giữ operationId. Enum và cấu trúc Success, Error nằm trong shared/components.json.

Thành công có data và requestId. Danh sách phân trang dùng data.items và meta.nextCursor (null khi hết trang). Cursor là chuỗi opaque. Lỗi có code, message, requestId và fields nếu cần. Dùng code để rẽ nhánh, message để hiển thị. Không dùng thông báo làm khóa logic.

| HTTP | code mặc định | Cách xử lý |
|---|---|---|
| 400 | VALIDATION_ERROR | Giữ dữ liệu, báo từng trường |
| 401 | UNAUTHENTICATED | Refresh một lần cho phiên hợp lệ, sau đó yêu cầu đăng nhập nếu thất bại |
| 403 | FORBIDDEN | Dừng thao tác và báo thiếu quyền |
| 404 | NOT_FOUND | Thông báo tài nguyên không còn khả dụng |
| 409 | CONFLICT | Đọc lại version, xử lý xung đột trước khi gửi mới |
| 413 | PAYLOAD_TOO_LARGE | Chọn ảnh nhỏ hơn |
| 429 | RATE_LIMITED | Tôn trọng thời gian chờ |
| 500 | INTERNAL_ERROR | Trả requestId, không lộ chi tiết nội bộ |
| 503 | SERVICE_UNAVAILABLE | Chờ rồi thử lại nếu an toàn |

Mã nghiệp vụ chi tiết do hợp đồng module quy định. Máy chủ kiểm tra quyền cho từng thao tác. Không ghi mật khẩu, token, ảnh hay nội dung trò chuyện vào log.

## Cách cập nhật

- TV1 quản lý shared và modules/core. TV2 quản lý modules/communication cùng socket-events.json. TV3 quản lý modules/administration.
- Mỗi tệp HTTP trong modules chứa các path và method của một nhóm. Các tham chiếu #/components được giải quyết khi ghép. Socket.IO và Gemini nằm ngoài danh mục HTTP.
- Từ gốc repository chạy `node specs/001-student-marketplace/contracts/build.cjs` để kiểm tra. Khi thay đổi hợp đồng, TV1 chạy cùng lệnh thêm `--write` trên nhánh tích hợp rồi kiểm tra lại. Bản ghép openapi.json chỉ do TV1 cập nhật.
- Trong lúc soạn riêng, dùng `--validate` để kiểm tra nguồn khi bản ghép chưa cập nhật. Trước merge, TV1 đồng bộ và chạy kiểm tra mặc định. Kiểm tra cấu trúc không thay thế review nội dung hay kiểm thử máy chủ.
