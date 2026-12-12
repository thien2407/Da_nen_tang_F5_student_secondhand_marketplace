# TV2 · 125 subtask

[Hướng dẫn Codex](prompts/member-2.md) · [Phụ thuộc](integration.md) · [Quy ước](README.md)

## INDEPENDENT · 8

- T035.01 [DOC] Hợp đồng yêu thích
- T035.02 [DOC] Hợp đồng đồng bộ
- T035.03 [DOC] Hợp đồng xử lý xung đột
- T041.01 [DOC] POST /conversations nhận listingId, trả conversationId của hội thoại mới hoặc đã có. GET và POST /conversations/{id}/messages dùng id này. Đánh dấu đọc và ẩn một phía qua PATCH /conversations/{id}/read và /hide. Áp dụng BR-07. Trong dữ liệu nội bộ, conversationId tương ứng Chat.id.
- T041.02 [DOC] Hợp đồng tin nhắn
- T041.03 [DOC] Hợp đồng sự kiện Socket.IO
- T041.04 [DOC] Hợp đồng thông báo
- T041.05 [DOC] Hợp đồng thiết bị push

## MOCK_READY · 27

- T037.01 [FE] Nối danh sách yêu thích
- T037.02 [FE] Nối thêm và bỏ yêu thích
- T037.03 [FE] Cập nhật lạc quan kèm trạng thái chờ
- T037.04 [FE] Nối danh sách đã xem
- T037.05 [FE] Đọc chi tiết từ cache và tìm cục bộ
- T037.06 [FE] Hiển thị chờ đồng bộ
- T037.07 [FE] Hiển thị lỗi và thử lại
- T038.06 [FE] Tạo operationId và thứ tự
- T038.11 [FE] Thử lại với khoảng chờ tăng dần
- T038.12 [FE] Xử lý xung đột version
- T038.13 [FE] Tách theo tài khoản
- T043.01 [FE] Nối danh sách chat
- T043.02 [FE] Nối chi tiết chat
- T043.03 [FE] Soạn và gửi chữ
- T043.04 [FE] Chọn một ảnh, kiểm tra 5 MB trước nén, xem trước, hủy hoặc nén và gửi
- T043.05 [FE] Hiển thị trạng thái gửi
- T043.06 [FE] Giữ nội dung đang soạn
- T043.07 [FE] Gửi lại thủ công
- T043.08 [FE] Xử lý chat chỉ đọc
- T043.09 [FE] Ẩn hội thoại
- T043.10 [FE] Hiển thị số chưa đọc
- T045.12 [FE] Nối danh sách thông báo
- T045.13 [FE] Nối bộ lọc
- T072.06 [QA] Unit test yêu thích và đồng bộ
- T072.08 [QA] Unit test chat
- T072.09 [QA] Unit test thông báo
- T072.11 [QA] Kiểm thử thành phần FE

## DEPENDENCY_REQUIRED · 38

- T036.01 [BE] Lấy danh sách yêu thích
- T036.02 [BE] PUT present=true để thêm
- T036.03 [BE] PUT present=false để bỏ
- T036.04 [BE] Lấy thay đổi theo revision
- T036.05 [BE] Chống trùng operationId
- T036.06 [BE] So version và trả xung đột
- T036.07 [BE] Lưu dấu xóa
- T036.08 [BE] Kiểm tra chủ danh sách
- T038.01 [FE] Tạo bảng Viewed trong SQLite
- T038.02 [FE] Tạo FavoriteCache theo data-model.md, lưu version và serverRevision
- T038.03 [FE] Tạo Outbox theo data-model.md với Outbox.listingId, Outbox.present, Outbox.createdAt, baseVersion, retryCount, nextRetryAt và lastError
- T038.04 [FE] Lưu bản sao tin đã xem
- T038.05 [FE] Cache ảnh cần thiết
- T038.07 [FE] Ghi dữ liệu và hàng đợi cùng giao dịch
- T038.14 [FE] Dọn tin đã xem sau 30 ngày kể từ lần xem cuối, cache ảnh tối đa 200 MB, dọn ảnh ít dùng trước. Giữ yêu thích, ảnh nháp và hàng chờ
- T042.01 [BE] Tạo hoặc dùng lại hội thoại
- T042.02 [BE] Lấy danh sách hội thoại
- T042.03 [BE] Lấy lịch sử
- T042.04 [BE] Phân trang tin nhắn
- T042.05 [BE] Gửi văn bản
- T042.07 [BE] Kiểm tra thành viên
- T042.09 [BE] Chống trùng tin nhắn
- T042.10 [BE] Đánh dấu đã đọc
- T042.11 [BE] Đếm chưa đọc
- T042.12 [BE] Ẩn hội thoại một phía
- T044.01 [BE] Khởi tạo Socket.IO server
- T044.03 [BE] Quản lý kết nối theo tài khoản và hội thoại
- T044.07 [FE] Khởi tạo socket client
- T044.09 [FE] Loại sự kiện trùng
- T045.01 [BE] Tạo dịch vụ lưu thông báo
- T045.02 [BE] GET /notifications/unread-count và lấy danh sách
- T045.03 [BE] Lọc chưa đọc
- T045.04 [BE] Đánh dấu đã đọc
- T045.05 [BE] Đánh dấu tất cả đã đọc
- T045.06 [BE] Đăng ký nhiều PushDevice theo tài khoản và phiên đã cấp quyền
- T045.07 [BE] Hủy liên kết thiết bị
- T076.16 [DOC] Sơ đồ đồng bộ offline
- T076.17 [DOC] Minh chứng kiểm thử

## INTEGRATION · 52

- T038.08 [FE] Theo dõi mạng qua T014.06
- T038.09 [FE] Đồng bộ khi có mạng
- T038.10 [FE] Tiếp tục khi mở lại
- T039.01 [FE] Kết nối kho cục bộ và kho từ xa
- T039.02 [FE] Đồng bộ SQLite với TanStack Query
- T039.03 [FE] Áp dụng xác nhận máy chủ
- T039.04 [FE] Xử lý tin đã xóa hoặc bị gỡ
- T040.01 [QA] Thử đọc offline
- T040.02 [QA] Thêm và bỏ offline
- T040.03 [QA] Đóng và mở lại
- T040.04 [QA] Mất phản hồi sau khi đã ghi
- T040.05 [QA] Đồng bộ hai thiết bị
- T040.06 [QA] Chuyển tài khoản
- T040.07 [QA] Xung đột và thử lại
- T042.06 [BE] Gửi từng ảnh qua T013.09 cho thành viên hội thoại. JPEG, PNG, WebP, tối đa 5 MB trước nén
- T042.08 [BE] Áp dụng chính sách T049.02 khi gửi
- T044.02 [BE] Xác thực kết nối
- T044.04 [BE] Phát tin nhắn mới
- T044.05 [BE] Phát thay đổi số chưa đọc
- T044.06 [BE] Phát thông báo do T045 tạo
- T044.08 [FE] Kết nối lại và tải bù
- T044.10 [FE] Ngắt kết nối khi đăng xuất
- T045.08 [BE] Tích hợp Expo Push
- T045.09 [BE] Xử lý thiết bị không còn nhận push
- T045.10 [FE] Xin quyền thông báo
- T045.11 [FE] Đăng ký Expo Push Token
- T045.14 [FE] Xử lý sự kiện nhận
- T045.15 [FE] Mở đúng màn đích theo phiên
- T046.01 [FE] Tích hợp REST và Socket.IO
- T046.02 [FE] Đồng bộ chat với thông báo
- T046.03 [FE] Đối soát số chưa đọc
- T046.04 [FE] Kiểm tra khi ứng dụng chạy nền và đang mở
- T047.01 [QA] Chat hai tài khoản
- T047.02 [QA] Thử một ảnh hợp lệ, nhiều ảnh, quá 5 MB, hủy và truy cập ngoài hội thoại
- T047.03 [QA] Kết nối lại
- T047.04 [QA] Tin nhắn trùng
- T047.05 [QA] Quyền truy cập chat
- T047.06 [QA] Ẩn hội thoại
- T047.07 [QA] Thông báo trong ứng dụng
- T047.08 [QA] Thông báo đẩy
- T047.09 [QA] Từ chối quyền thông báo
- T047.10 [QA] Đăng xuất và đổi tài khoản trên một máy, máy thứ hai vẫn nhận đúng thông báo
- T072.14 [QA] Tích hợp realtime
- T072.15 [QA] Tích hợp offline
- T073.05 [QA] Đo cache và thời gian tải ảnh
- T073.07 [QA] Đo dung lượng SQLite và cache
- T073.08 [QA] Kiểm tra sáng và tối
- T073.09 [QA] Vùng an toàn
- T073.10 [QA] Bàn phím và vùng chạm
- T073.11 [QA] Nhiều kích thước Android
- T076.04 [QA] Yêu thích và offline
- T076.05 [QA] Chat và thông báo

