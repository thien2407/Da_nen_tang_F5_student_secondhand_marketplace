# H13.13 · Truy vết PR 13 tại 33d7332

52 commit, 45 mã trong tiêu đề. Giữ lịch sử gốc. Dấu — chỉ thiếu liên kết trực tiếp, không kết luận thiếu code. Xem [minh chứng module](tv2-communication.md). Các bản sửa sau có commit theo mã H13.

| Mã | Nội dung | Commit trực tiếp |
|---|---|---|
| T035.01 | Hợp đồng yêu thích | d898b6f |
| T035.02 | Hợp đồng đồng bộ | ae47cf7 |
| T035.03 | Hợp đồng xử lý xung đột | 4e66a59 |
| T036.01 | Lấy danh sách yêu thích | cc899f1 |
| T036.02 | PUT present=true để thêm | 2d77e7d |
| T036.03 | PUT present=false để bỏ | — |
| T036.04 | Lấy thay đổi theo revision | 4ef868e |
| T036.05 | Chống trùng operationId | — |
| T036.06 | So version và trả xung đột | — |
| T036.07 | Lưu dấu xóa | — |
| T036.08 | Kiểm tra chủ danh sách | — |
| T037.01 | Nối danh sách yêu thích | 0e0b3e8 |
| T037.02 | Nối thêm và bỏ yêu thích | — |
| T037.03 | Cập nhật lạc quan kèm trạng thái chờ | — |
| T037.04 | Nối danh sách đã xem | — |
| T037.05 | Đọc chi tiết từ cache và tìm cục bộ | — |
| T037.06 | Hiển thị chờ đồng bộ | — |
| T037.07 | Hiển thị lỗi và thử lại | — |
| T038.01 | Tạo bảng Viewed trong SQLite | — |
| T038.02 | Tạo FavoriteCache theo data-model.md, lưu version và serverRevision | — |
| T038.03 | Tạo Outbox theo data-model.md với Outbox.listingId, Outbox.present, Outbox.createdAt, baseVersion, retryCount, nextRetryAt và lastError | 7af337a |
| T038.04 | Lưu bản sao tin đã xem | 63b4181 |
| T038.05 | Cache ảnh cần thiết | 225d928 |
| T038.06 | Tạo operationId và thứ tự | — |
| T038.07 | Ghi dữ liệu và hàng đợi cùng giao dịch | — |
| T038.08 | Theo dõi mạng qua T014.06 | — |
| T038.09 | Đồng bộ khi có mạng | — |
| T038.10 | Tiếp tục khi mở lại | — |
| T038.11 | Thử lại với khoảng chờ tăng dần | 6dadd14 |
| T038.12 | Xử lý xung đột version | — |
| T038.13 | Tách theo tài khoản | — |
| T038.14 | Dọn tin đã xem sau 30 ngày kể từ lần xem cuối, cache ảnh tối đa 200 MB, dọn ảnh ít dùng trước. Giữ yêu thích, ảnh nháp và hàng chờ | — |
| T039.01 | Kết nối kho cục bộ và kho từ xa | 3b6a0c3 |
| T039.02 | Đồng bộ SQLite với TanStack Query | 04f6af8, 09acd00 |
| T039.03 | Áp dụng xác nhận máy chủ | — |
| T039.04 | Xử lý tin đã xóa hoặc bị gỡ | — |
| T040.01 | Thử đọc offline | — |
| T040.02 | Thêm và bỏ offline | — |
| T040.03 | Đóng và mở lại | — |
| T040.04 | Mất phản hồi sau khi đã ghi | — |
| T040.05 | Đồng bộ hai thiết bị | — |
| T040.06 | Chuyển tài khoản | — |
| T040.07 | Xung đột và thử lại | — |
| T041.01 | POST /conversations nhận listingId, trả conversationId của hội thoại mới hoặc đã có. GET và POST /conversations/{id}/messages dùng id này. Đánh dấu đọc và ẩn một phía qua PATCH /conversations/{id}/read và /hide. Áp dụng BR-07. Trong dữ liệu nội bộ, conversationId tương ứng Chat.id. | 4ea2f39 |
| T041.02 | Hợp đồng tin nhắn | d0b2f43 |
| T041.03 | Hợp đồng sự kiện Socket.IO | 7150ef9 |
| T041.04 | Hợp đồng thông báo | cacb6b6 |
| T041.05 | Hợp đồng thiết bị push | d78b8c7 |
| T042.01 | Tạo hoặc dùng lại hội thoại | bad9487 |
| T042.02 | Lấy danh sách hội thoại | f59980d |
| T042.03 | Lấy lịch sử | e965b5f |
| T042.04 | Phân trang tin nhắn | — |
| T042.05 | Gửi văn bản | 777167c |
| T042.06 | Gửi từng ảnh qua T013.09 cho thành viên hội thoại. JPEG, PNG, WebP, tối đa 5 MB trước nén | — |
| T042.07 | Kiểm tra thành viên | — |
| T042.08 | Áp dụng chính sách T049.02 khi gửi | — |
| T042.09 | Chống trùng tin nhắn | — |
| T042.10 | Đánh dấu đã đọc | a5de400 |
| T042.11 | Đếm chưa đọc | — |
| T042.12 | Ẩn hội thoại một phía | 0382a83 |
| T043.01 | Nối danh sách chat | a8bc17e, 3ec47c1 |
| T043.02 | Nối chi tiết chat | — |
| T043.03 | Soạn và gửi chữ | — |
| T043.04 | Chọn một ảnh, kiểm tra 5 MB trước nén, xem trước, hủy hoặc nén và gửi | — |
| T043.05 | Hiển thị trạng thái gửi | — |
| T043.06 | Giữ nội dung đang soạn | — |
| T043.07 | Gửi lại thủ công | — |
| T043.08 | Xử lý chat chỉ đọc | — |
| T043.09 | Ẩn hội thoại | — |
| T043.10 | Hiển thị số chưa đọc | — |
| T044.01 | Khởi tạo Socket.IO server | — |
| T044.02 | Xác thực kết nối | — |
| T044.03 | Quản lý kết nối theo tài khoản và hội thoại | c125941 |
| T044.04 | Phát tin nhắn mới | — |
| T044.05 | Phát thay đổi số chưa đọc | — |
| T044.06 | Phát thông báo do T045 tạo | bb86252 |
| T044.07 | Khởi tạo socket client | — |
| T044.08 | Kết nối lại và tải bù | de6a6db |
| T044.09 | Loại sự kiện trùng | — |
| T044.10 | Ngắt kết nối khi đăng xuất | — |
| T045.01 | Tạo dịch vụ lưu thông báo | 33d7332, 824adc3, e3a45c3 |
| T045.02 | GET /notifications/unread-count và lấy danh sách | 1e7f560 |
| T045.03 | Lọc chưa đọc | — |
| T045.04 | Đánh dấu đã đọc | 583cb94 |
| T045.05 | Đánh dấu tất cả đã đọc | cee4e00 |
| T045.06 | Đăng ký nhiều PushDevice theo tài khoản và phiên đã cấp quyền | 39b148b |
| T045.07 | Hủy liên kết thiết bị | — |
| T045.08 | Tích hợp Expo Push | — |
| T045.09 | Xử lý thiết bị không còn nhận push | 6596015 |
| T045.10 | Xin quyền thông báo | — |
| T045.11 | Đăng ký Expo Push Token | 319c227 |
| T045.12 | Nối danh sách thông báo | 4527eab |
| T045.13 | Nối bộ lọc | — |
| T045.14 | Xử lý sự kiện nhận | — |
| T045.15 | Mở đúng màn đích theo phiên | 28eae50 |
| T046.01 | Tích hợp REST và Socket.IO | — |
| T046.02 | Đồng bộ chat với thông báo | — |
| T046.03 | Đối soát số chưa đọc | — |
| T046.04 | Kiểm tra khi ứng dụng chạy nền và đang mở | — |
| T047.01 | Chat hai tài khoản | — |
| T047.02 | Thử một ảnh hợp lệ, nhiều ảnh, quá 5 MB, hủy và truy cập ngoài hội thoại | — |
| T047.03 | Kết nối lại | — |
| T047.04 | Tin nhắn trùng | d6bddac |
| T047.05 | Quyền truy cập chat | — |
| T047.06 | Ẩn hội thoại | — |
| T047.07 | Thông báo trong ứng dụng | — |
| T047.08 | Thông báo đẩy | — |
| T047.09 | Từ chối quyền thông báo | — |
| T047.10 | Đăng xuất và đổi tài khoản trên một máy, máy thứ hai vẫn nhận đúng thông báo | — |
| T072.06 | Unit test yêu thích và đồng bộ | fddc463, cd245b3 |
| T072.08 | Unit test chat | 3437032 |
| T072.09 | Unit test thông báo | 1eb8754 |
| T072.11 | Kiểm thử thành phần FE | 67d3b36, c85f511 |
| T072.14 | Tích hợp realtime | 1912497 |
| T072.15 | Tích hợp offline | — |
| T073.05 | Đo cache và thời gian tải ảnh | — |
| T073.07 | Đo dung lượng SQLite và cache | — |
| T073.08 | Kiểm tra sáng và tối | — |
| T073.09 | Vùng an toàn | — |
| T073.10 | Bàn phím và vùng chạm | — |
| T073.11 | Nhiều kích thước Android | — |
| T076.04 | Yêu thích và offline | — |
| T076.05 | Chat và thông báo | — |
| T076.16 | Sơ đồ đồng bộ offline | c387e4e |
| T076.17 | Minh chứng kiểm thử | 8ad8862, 92ba321 |
