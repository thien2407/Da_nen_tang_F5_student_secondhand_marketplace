# Hợp đồng tích hợp dự kiến

[OpenAPI](openapi.json) — H01 — 67 thao tác HTTP thuộc 9 module dưới /api/v1. Hoàn thiện và review hợp đồng mỗi module trước khi FE và BE triển khai song song. Chốt tham số, schema, quyền, lỗi, ví dụ và tiêu chí kiểm thử. OpenAPI là danh mục đã duyệt, không phải kết quả triển khai. Gemini và Socket.IO không tính vào 67 thao tác. Đường dẫn mới tính từ /api/v1. JSON thành công chứa data, requestId và meta.nextCursor khi phân trang. Các kết quả bên dưới mô tả phần data.

- AccountVerification dùng chung cho EMAIL_VERIFICATION (24 giờ) và PASSWORD_RESET (15 phút). Mỗi liên kết dùng một lần. Gửi lại chỉ thu hồi yêu cầu cũ cùng tài khoản và mục đích.
- PushDevice là bảng riêng. Một tài khoản có thể nhận push trên nhiều thiết bị. Khi đăng xuất chỉ hủy liên kết phiên tương ứng. Khi đổi tài khoản trên cùng thiết bị, không chuyển thông báo của phiên trước sang phiên mới.
- Đăng nhập trả accessToken và thông tin phiên. Làm mới dùng refresh token trong body trên di động hoặc cookie trên web. Đăng xuất thu hồi phiên và thiết bị push. Phục hồi tài khoản dùng xác thực riêng trong hạn BR-09.
- GET listings trả {data: {items}, meta: {nextCursor}, requestId}. Sắp xếp ổn định theo khóa phụ id. POST listings nhận Idempotency-Key và trả {id,status,version}. Ảnh được Express kiểm tra quyền sở hữu trước khi gắn vào tin.
- PUT favorite nhận present, operationId, version và trả data gồm {present,version,revision}. Thử lại operationId trả kết quả đã ghi. Nếu version của mục yêu thích đã cũ, trả 409 và yêu cầu đọc lại.
- POST /reports nhận listingId, reason thuộc R01–R07, description tùy chọn tối đa 500 ký tự và evidenceId tùy chọn. Chặn báo cáo trùng đang mở và tự báo cáo.
- POST /conversations nhận listingId, trả conversationId của hội thoại mới hoặc đã có. GET và POST /conversations/{id}/messages dùng id này. Đánh dấu đọc và ẩn một phía qua PATCH /conversations/{id}/read và /hide. Áp dụng BR-07. Trong dữ liệu nội bộ, conversationId tương ứng Chat.id. Khi gửi tin, trả {messageId,conversationId,createdAt}. Socket.IO phát message.created và notification.created kèm eventId, targetId sau commit tới đúng thành viên. Client lấy lịch sử qua REST khi kết nối lại. Push chỉ dẫn về mục cần mở, kiểm tra lại quyền khi mở.
- Gemini (tạm hoãn, ML Kit chạy cục bộ) trả {filters,items,advice,source}. Khi không có kết quả, items rỗng. Gợi ý mô tả từ ảnh cần xác nhận mới cho mỗi yêu cầu, không tự sửa biểu mẫu.
- 400 dữ liệu sai, 401 phiên hết hạn, 403 thiếu quyền, 404 không tìm thấy, 409 xung đột, 413 ảnh quá lớn, 429 quá hạn mức, 503 dịch vụ tạm ngừng. Lỗi trả code, message, requestId và fields khi cần. Khi mất mạng vẫn giữ dữ liệu đang soạn.

## Điều kiện duyệt hợp đồng

Trước khi viết mã từng module, duyệt operationId, method, path, xác thực, quyền, tham số, request, validation, phản hồi thành công, lỗi, ví dụ, BR và x-task-ids trong contracts/openapi.json. 67 thao tác gồm 39 bản nháp và 28 mục danh mục tại lần soạn hợp đồng TV1. Xem review.cjs để kiểm tra tình trạng hiện tại. Dùng meta.nextCursor khi phân trang. Cảnh báo FR-018 là hành động trong hợp đồng kiểm duyệt, không mở API riêng.

Favorite.version thuộc từng cặp tài khoản và tin. Outbox.baseVersion gửi dưới tên version. Operation lưu operationId ổn định khi thử lại và sequence theo tài khoản trên thiết bị. Kiểm tra operationId trước version. Khi gặp 409, đọc lại và giải quyết xung đột trước khi ghi tiếp. Không cho phản hồi cũ ghi đè dữ liệu mới.
revision tăng theo tài khoản, gồm cả dấu xóa. GET /favorites/changes trả thay đổi theo revision. Chỉ cập nhật lastSyncedRevision bền vững sau khi áp dụng trọn trang vào SQLite. Khi phiên hết hạn, tạm dừng đến lúc chính tài khoản đó đăng nhập lại.

FR-018 • DISABLED khóa đăng nhập, phiên cũ và mọi thao tác tài khoản, kể cả chat. Ẩn toàn bộ tin của người bán khỏi truy cập công khai mà không đổi trạng thái tin. Chỉ Admin được kích hoạt lại. Chỉ công khai tin ACTIVE khi chủ tin ACTIVE và vẫn áp dụng các hạn chế còn hiệu lực. Không kích hoạt lại PENDING_DELETE hoặc DELETED theo luồng này.

Dùng enum trong components.schemas của openapi.json. School(id, name, shortName, city, active, createdAt, updatedAt) và Area(id, name, city, active, sortOrder) độc lập. Bộ lọc school đối chiếu Account.schoolId của người bán, area đối chiếu Listing.areaId.
MediaAsset(id, ownerId, purpose, providerAssetId, mimeType, sizeBytes, width, height, status, createdAt, deletedAt) dùng chung cho Account.avatarAssetId, Photo.assetId, Message.assetId và Report.evidenceId. Khi gắn ảnh phải kiểm tra chủ và mục đích.
RESTRICTED suy ra từ Restriction, DRAFT chỉ lưu cục bộ. Chat.id được trả dưới tên conversationId.
