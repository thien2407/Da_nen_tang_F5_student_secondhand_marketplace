# US9 · Báo cáo và quản trị

Ngày kiểm tra 13/12/2026. Phạm vi TV3 theo mục 5.11 và 5.15.3 của [NOTE ĐNT](https://docs.google.com/document/d/1Yj0fhcE_B2HKsXUCQvzAOSA6VqTwwTQ5JKdigfr1K2E). Gốc là main tại `3d95390`. Chỉ dùng dữ liệu thử cục bộ.

## H12.12 · Tên danh mục duy nhất

Kiểm tra trên PostgreSQL 17 tạm với 11 migration. Khi hai Admin tạo hoặc đổi tên thành Laptop và LAPTOP cùng hậu tố, mỗi ca có một HTTP 200, một HTTP 409 và một bản ghi K11. Bộ kiểm tra database đạt 23/23, gồm hai ca sự kiện giả lập. Kiểm tra schema bao gồm chữ tiếng Việt dạng Unicode tổ hợp và khoảng trắng.

Migration 20261213001100_category_name_unique khóa ghi bảng Category trong lúc kiểm tra và tạo chỉ mục. Nếu có tên trùng sau chuẩn hóa, giao dịch dừng và giữ nguyên các hàng. Đã thử tình huống này cục bộ và chạy lại SQL thành công sau khi đổi tên dữ liệu thử. Không tự xóa hoặc gộp danh mục. Chưa áp dụng lên staging.

## H12.10 · Kiểm chứng tích hợp TV1 trên main db2647b

- PostgreSQL 17 trong Docker cục bộ, 10 migration. H12 dùng 00800 cho lịch sử danh mục, 00900 cho lý do xử lý và 01000 cho hai role. Đối chiếu tên đầy đủ trong backend/prisma/migrations trước khi triển khai.
- Seed hai lần, RLS trước và sau diễn tập rollback, catalog, vòng đời tin và xác thực đều đạt. Chạy node scripts/test-moderation.cjs từ backend sau khi build trên cụm CI tạm. 19 ca US9 qua HTTP nội bộ với login NOINHERIT và 2 ca kiểm tra đường phát sự kiện giả lập đạt. Fixture dùng quyền tạo dữ liệu, dịch vụ ảnh và email giả lập.
- Frontend đạt 39 ca Node, 28 ca Jest Expo, kiểm tra dependency và export web. Hợp đồng đạt 15 ca, 52/67 thao tác đã nối Express. Chưa thử máy thật, staging hoặc realtime TV2.
- Trước khi triển khai cần cấp quyền SET cho vku_report và vku_moderation theo docs/deployment.md. Chưa áp dụng lên Supabase.

## Phạm vi bàn giao ban đầu của TV3

- Nhánh `codex/tv3-moderation-levantien266` chứa hợp đồng nguồn T063, module quản trị T064–T069 và các ca kiểm thử T070. Mỗi mã con có một commit. Bảng phân công và trạng thái duyệt của nhóm được giữ nguyên.
- Nhánh `codex/tv3-integration-levantien266` có thêm phần đề nghị TV1 duyệt. Các kết quả tích hợp bên dưới dùng nhánh này. Cần phần đăng ký router, navigation, media, quyền đăng bán và chat, GET /me, G01, migration, hợp đồng ghép cùng kiểm tra schema để chạy đầy đủ.
- K08 cần migration `20261213000600_category_history`. Dữ liệu khởi tạo lấy từ toàn bộ liên kết Listing hiện có, gồm cả tin xóa mềm. Trigger ghi lại việc gán và đổi danh mục từ khi áp dụng migration. Nếu cơ sở dữ liệu cũ từng thay danh mục và đã mất dấu liên kết trước đó, cần đối chiếu lịch sử cũ trước khi cho xóa.
- T064.16–17, T066.16, T067.10–11 và SC-016a cần TV2 kiểm tra tiếp với dịch vụ thực của US5. Giao dịch ghi Notification rồi phát PostgreSQL NOTIFY trên `moderation_events`. Có thể truyền hàm phát sự kiện cho `moderationRouter` và `expireRestrictions`. Khi dùng Socket.IO, chọn một nguồn phát, lọc theo recipientId và khử trùng theo eventId. Tin thay đổi chỉ mang targetId và version để client đọc lại theo quyền. Kết quả báo cáo mở `moderation/H03/{reportId}`, tác động lên tin mở mục tin của người bán.

## Môi trường và minh chứng

Linux x86_64, Node.js 24.24.0, Prisma 6.19.2, PostgreSQL 17.12, Expo 58.1.3. Dùng Express với JWT và Session thật trong DB thử. Tải minh chứng đi qua multipart và kiểm tra quyền của ứng dụng. Bộ kiểm thử thay phần lưu trữ Cloudinary bằng bộ lưu thử. Các ca React Native dùng API giả riêng trong thư mục tests.

| Phần kiểm tra | Kết quả |
| --- | --- |
| Trước khi sửa | Backend 24/24, frontend Node 35/35, Jest 12/12, kho giả nhóm 5/5 |
| Phân công và hợp đồng | 589 mã duy nhất, 74 bàn giao. OpenAPI ghép 67 thao tác, 15/15 ca đạt. TV3 đủ thông tin review ở 19 Admin và 2 Report. Còn 15 thao tác của TV2 chưa nối |
| Nền tảng | TypeScript và lint của hai ứng dụng đạt. Kiểm tra kiến trúc đạt. 53 ca schema đạt. Migrate, seed hai lần, RLS, catalog, vòng đời tin, xác thực và thử rollback trong giao dịch đều đạt |
| Frontend | 39/39 Node, 25/25 Jest. Expo xuất bản dựng web thành công |
| Backend | 43/43 Jest, gồm 19 ca US9 trên PostgreSQL cho 18 mã T070. T070.17 có hai ca riêng |
| Web cục bộ | Chromium 158.0.8127.0, 440 × 900, ba phiên tách biệt, API Express và PostgreSQL thật, ảnh fixture cục bộ. Đạt C05, H03, K01–K08, K11 và cảnh báo riêng trên G01 theo kịch bản bên dưới |
| SC-012, T070.01 | Đã thử 9 màn với vai trò sinh viên và Admin qua React Native Testing Library. Máy chủ từ chối khách và phiên thường trên các URL quản trị |
| SC-013, SC-021, T070.14–16 | K01 đối chiếu DB, phân trang, đúng P14, K08 tạo, đổi tên, tắt, bật, xóa mục chưa dùng, chặn xóa sau đổi danh mục. K11 có nhật ký và chặn sửa, xóa. Gỡ và khôi phục giữ đúng ACTIVE, SOLD, HIDDEN |
| SC-017, T070.10–13 | Hạn chế khác mức độ và thời điểm, phiên đang mở, đăng nhập lại, quyền đọc, đăng bán, khôi phục sớm, ngay trước và đúng hạn, chờ xóa, DISABLED, tìm kiếm, liên kết trực tiếp và kích hoạt lại |
| SC-023, T070.02–09, T070.17–18 | R01–R07, 500 ký tự Unicode, tự báo cáo, trùng lúc chờ và đang xem xét, hai người gửi, ảnh riêng, cả hai kết luận, thiếu lý do, phân tách người nhận, lỗi giao dịch, hai Admin cùng quyết định |
| SC-016a | Đã kiểm tra DB, sự kiện sau commit, quyền đọc kết quả và thông báo riêng. Chưa kiểm thử Socket.IO với dịch vụ TV2, push hai thiết bị và bộ lọc H01 |

## Giới hạn kiểm thử

Chưa kiểm thử thiết bị Android, iOS, camera thật và Cloudinary thật. Với chat, test gọi trực tiếp chính sách dùng chung `withChatAccess` cho thao tác đọc, tạo và gửi. Hai loại nội dung dùng cùng chốt quyền trước khi ghi. Với yêu thích, test kiểm tra bản ghi còn nguyên và tin không còn khả dụng. Chưa kiểm thử truyền tin nhắn và ảnh qua mạng hoặc đồng bộ yêu thích ngoại tuyến với dịch vụ TV2.

## Chạy lại

Trên nhánh tích hợp, dùng Node 24 và một PostgreSQL 17 **riêng cho kiểm thử** ở máy cục bộ. Các bài thử tạo dữ liệu, không dùng DB chung của nhóm. Tên database cần chứa chữ `test`. Cấu hình biến môi trường DATABASE_URL cho database đó trước khi chạy lệnh PowerShell sau từ gốc repo.

```powershell
node specs/001-student-marketplace/assignments/check.cjs TV3
node specs/001-student-marketplace/contracts/build.cjs
node --test specs/001-student-marketplace/contracts/tests/*.test.cjs
Push-Location backend
npm ci
npm run db:generate
npm run db:deploy
$env:TV3_TEST_DATABASE_URL = $env:DATABASE_URL
$env:TEST_DATABASE_URL = $env:DATABASE_URL
npm run typecheck
npm run lint
npm test
npm run test:schema
npm run test:rls
node scripts/check-routes.cjs
Pop-Location
Push-Location frontend
npm ci
npm run typecheck
npm run lint
npm test
npm run build:web
Pop-Location
node scripts/check-architecture.cjs
```

Bộ kiểm thử PostgreSQL nằm tại `backend/tests/moderation.test.js`. Nếu thiếu TV3_TEST_DATABASE_URL, Jest bỏ qua nhóm này. Hai bộ frontend nằm tại `frontend/tests/moderation.test.cjs` và `frontend/tests/moderation.native.test.js`.

## Thử lại trên web

1. Tạo ba tài khoản thử đã xác minh và một tin ACTIVE có ảnh của người bán. Dùng ba phiên riêng. Thử mở `/moderation/K01` bằng tài khoản sinh viên.
2. Người mua mở tin, gửi C05, mở H03. Lưu mã báo cáo và mã tin riêng biệt.
3. Admin chọn Chờ xử lý tại K01, vào K06 và K07, bắt đầu xem xét, mở thẻ tin rồi quay lại. Xác nhận URL K05 chứa đúng mã tin và K07 giữ trạng thái đang xem xét.
4. Chọn cảnh báo, nhập hai nội dung khác nhau, kiểm tra xem trước rồi xác nhận. Kiểm tra K11, H03 và G01 bằng đúng tài khoản. Chủ tin chỉ thấy cảnh báo dành cho mình.
5. Tìm đúng người bán tại K02. Tại K03 nhập loại, mức độ, lý do và hạn kết thúc. Quay lại kiểm tra dữ liệu còn nguyên rồi xác nhận. Khôi phục sớm và đối chiếu K11. Kiểm tra K04 và tạo danh mục tại K08.

## H12.09 · Bàn giao realtime cho TV2

Chưa nối Socket.IO. Khi có callback, chỉ gọi callback sau commit. Khi thiếu callback, PostgreSQL phát trên moderation_events khi commit. Không đăng ký cả hai nguồn cho cùng luồng.

- notification.created và account.status.changed chỉ đến recipientId tương ứng. Đọc lại REST theo quyền, mở moderation/H03/{reportId} cho kết quả báo cáo và sell cho thông báo của người bán.
- listing.changed mang targetId và version để làm mới tin. Không gửi lý do, thông tin người báo cáo hoặc ảnh minh chứng.
- Khử trùng bằng eventId và đọc lại lịch sử khi kết nối lại. TV2 kiểm tra hai thiết bị, mất mạng và nhận trùng trước khi chốt SC-016a.
