# F10 · Kiểm thử Web ngày 13/12/2026

TV1, nhánh codex/f10-web từ main 635a804. Chưa phát hành. Các kết quả dưới đây là local, dùng PostgreSQL 17 riêng, Playwright headless và dữ liệu giả. Email và lưu ảnh của máy chủ thử nghiệm được mô phỏng.

## H10.09 · FE08, FE10, FE16–FE21

- Chạy backend/scripts/test-catalog.cjs trên cụm mới sau 17 migration và seed. Đạt 101 tin mỗi cách sắp xếp, kiểm tra ảnh bìa đầu tiên. Kiểm thử catalog phía client xác nhận thứ tự ảnh.
- backend/scripts/test-market.cjs đạt. Cập nhật phiên bản cũ trả 409, người khác sửa và xóa trả 403. Chủ tin chuyển HIDDEN → ACTIVE → SOLD → ACTIVE rồi xóa thành công. Kiểm thử tích hợp xác thực đạt.
- Khi dùng database thứ hai trong cùng cụm đã có role vku_runtime, migration 003 báo role đã tồn tại. Tái chạy với cụm độc lập thành công. Chưa thay đổi migration.
- Còn kiểm tra ảnh thật và hai tab mở đồng thời khi giá thay đổi. Tab cũ từng giữ giá cũ đến khi tải lại.

## H10.10 · FE12–FE14, FE22–FE23

- backend/scripts/check-communication.cjs đạt với PostgreSQL, REST, quyền ảnh và Socket.IO. Các test tv2-delivery, chatTv2, notificationsTv2 đạt trên local, bao gồm gửi lại tin, điều hướng thông báo và tách người nhận.
- Hai phiên độc lập đã nhận tin hai chiều ở vòng kiểm tra ban đầu. Playwright sau sửa hiển thị chờ khi offline, kết nối lại một PUT 200, cập nhật đã lưu. Mở bản lưu khi offline thấy giá, thời gian, mô tả.
- Chưa xác nhận thông báo từ thiết bị, Expo Push hoặc mở lại ứng dụng từ đầu khi mất mạng. Bản lưu Web là văn bản, không lưu ảnh. Chưa bật push Render.

## H10.11 · FE15, FE24–FE27

- backend/scripts/test-moderation.cjs đạt 23/23. T070.10–11 kiểm tra quyền và khôi phục. T070.14–18 kiểm tra vòng đời tin, audit chỉ đọc, thông báo giao dịch và hai quản trị viên.
- Vòng đầu Web kiểm tra tạo báo cáo, quyết định và khôi phục quyền sớm (HTTP 200). Còn nghiệm thu xuyên suốt cùng một báo cáo trên Staging.

## H10.12 · Đối chiếu bổ sung

| Story | Bằng chứng và phần cần xác nhận |
|---|---|
| FE01–03 | Khách duyệt chợ và bị yêu cầu đăng nhập khi lưu. Đăng ký local 200, có nút mở Gmail. Test Axios kiểm tra chuyển tiếp login, refresh, logout tại hostname Staging. Chờ xác nhận F5 sau khi triển khai proxy. |
| FE04–07 | Gửi lại yêu cầu khôi phục hai lần 200 với mail giả. Vòng đầu đổi tên, mật khẩu và hủy xóa thành công. Chờ email thật. |
| FE09 | Playwright giữ từ khóa khi bỏ lọc và hiển thị lại 17 tin khi chọn xem tất cả. |
| FE11 | Đã mở đúng hồ sơ demo trên Staging ở vòng đầu. |
| FE17 | Chọn thủ công trên Web. ML Kit chờ thiết bị Android. |
| FE28–30 | Thêm 2 tin vào so sánh bằng Playwright, test giới hạn 3 tin. Vòng đầu bảng AI dùng phản hồi mô phỏng, luồng ảnh giữ nháp khi từ chối. Gemini thật chưa nghiệm thu. Kiểm tra local bằng node --env-file=.env scripts/check-ai.cjs trong backend sau build cho biết AI_ENABLED chưa bật. Render chưa xác minh. |

Kết quả local gồm 86 test Node frontend, 62 Jest frontend, 131 Jest backend đạt và 21 ca bỏ qua trong lượt mặc định. Báo riêng 23 ca quản trị PostgreSQL vì có trùng phạm vi. Không dùng kết quả local để đóng nghiệm thu Staging.
