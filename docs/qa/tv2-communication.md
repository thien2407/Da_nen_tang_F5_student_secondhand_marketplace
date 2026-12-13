# TV2 · Bàn giao yêu thích, chat và thông báo

Phạm vi theo [Spec Kit](../../specs/001-student-marketplace/assignments/member-2.md). Mã nằm trong các module TV2 và trên nhánh PR. Các trạng thái trong ma trận tiếp tục chờ TV1 đối soát.

## Mã và cách kiểm tra

| Nhóm | Phần có mã | Kiểm tra trong nhánh |
|---|---|---|
| T035, T041 | 15 thao tác REST và 3 sự kiện Socket.IO | Build hợp đồng nguồn và ghép trên bản sao, kiểm tra cấu trúc và ví dụ |
| T036 | Router yêu thích, biên nhận, delta và tombstone; khóa theo tài khoản, kiểm tra idempotency trước version | Jest/Supertest với kho giả. Phát lại sau mất phản hồi, đổi payload cùng mã, xung đột, xóa và cách ly hai tài khoản |
| T037–T040 | Màn yêu thích và đã xem, SQLite phân vùng, khóa thứ tự hàng đợi, retry, nhận xác nhận và tải delta, adapter HTTP, TanStack Query | Node SQLite thực với API SQLite giả lập của Expo, mạng giả. Có ca giữ cùng mã/version khi thử lại, tách tài khoản, giữ revision lớn và dọn lịch sử 30 ngày |
| T042–T043 | Router chat và lịch sử, tạo hoặc mở lại, quyền BR-07, gửi chữ/ảnh, mốc đã đọc và ẩn một phía. Màn và bản soạn chat, kiểm tra ảnh trước khi nén | Jest/Supertest kiểm tra đọc theo thành viên với kho giả, Node test kiểm tra bản soạn, ảnh vượt giới hạn và gửi lại thủ công |
| T045 | Router hộp thông báo, lưu sự kiện cho người nhận, lọc và đánh dấu đọc. Adapter, truy vấn và màn chi tiết chọn theo thông báo | Jest/Supertest với kho giả kiểm tra người nhận và mốc đọc lặp. Node test kiểm tra đích hợp lệ và khử trùng sự kiện |

```powershell
node specs/001-student-marketplace/assignments/check.cjs TV2
node specs/001-student-marketplace/contracts/build.cjs --validate
Set-Location backend
npm run db:generate
npm test
npm run lint
Set-Location ../frontend
npm run typecheck
npm run lint
npm test
```

## Đầu vào cần TV1 bàn giao

- T035/T041 và T013.08. Duyệt các module và ghép `contracts/openapi.json`, sau đó đối chiếu schema với runtime. Không được mở rộng quyền tài khoản để làm test chạy.
- T036, T042 và T045. Đăng ký các router TV2 trong bootstrap. Bàn giao migration và vai trò DB cho ghi Favorite, Operation, Chat, Membership, Message, Notification và PushDevice. Trigger revision cần cập nhật giới hạn trên tài khoản đúng actor. Chat cần kiểm tra quyền trên tin không công khai của đúng thành viên, thêm cả hai Membership và đọc ảnh CHAT theo T013.09. Kiểm tra bằng hai tài khoản và ca ngoài hội thoại.
- T037–T039 và T043. Nối màn, điều hướng và dependency injection vào bootstrap. Cấp SQLite qua T014.05, vòng đời mạng qua T014.06, client theo phiên và hủy phiên qua T020. Kho ảnh vẫn cần adapter lưu tệp, chính sách dọn tối đa 200 MB và phép đo thiết bị. Chat cần adapter chọn một ảnh, nén, upload và tải tệp có quyền.
- T044–T047. Cấp dependency và cấu hình Socket.IO/Expo Push. Nối sự kiện đã commit từ TV3 qua một đường phát, xác thực handshake và tách phòng theo phiên. Đăng ký thiết bị cần thu hồi riêng liên kết phiên của cùng thiết bị khi đổi tài khoản. Hệ thống tích hợp phải thử máy thứ hai, kết nối lại, app nền và các ca push bị từ chối.
- T073 và T076. Chạy đo cache, SQLite, sáng/tối, vùng an toàn, bàn phím và kích thước màn hình trên thiết bị truy cập được. Cần bằng chứng staging/thật để nghiệm thu. Kiểm thử HTTP cô lập và SQLite trên máy phát triển không xác nhận các ca này.
