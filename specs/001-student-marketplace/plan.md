# 4. Plan — Chợ Sinh Viên
Ngày 13/12/2026 | 001-student-marketplace | Constitution 2.6.0

### UI-00 · Mốc triển khai FE

Áp dụng mục XIV và [quy tắc UI-00](spec.md) cho từng thay đổi. Khôi phục phần trình bày từ mốc `8c03a1e` trên kiến trúc của `2443989`. Dùng component và theme chung, giữ tầng nghiệp vụ, lưu trữ, phiên, API, socket và hàng đợi. Không nhập JSON prototype vào runtime. Ghi khác biệt theo [sổ đối chiếu](../../docs/qa/UI-00.md). Chỉ chuyển sang thực hiện FE sau khi trình kết quả. Khi triển khai, kiểm tra từng nhóm trên Web và ghi riêng phần chờ thiết bị. Không coi bản Web giả lập là kết quả Android/iOS.

### Phạm vi kế hoạch
Kế hoạch kỹ thuật cho FE01–FE30. UX/UI trong Bàn giao Figma là đầu vào đã có. Có thể chuẩn bị dữ liệu, hợp đồng và kiểm thử độc lập. Cần giảng viên xác nhận React Native thay Flutter trước khi kết luận đạt đề cương.

## 4.1. Kiến trúc tổng thể
PL-01A — Client–Server. Express chạy một ứng dụng chia module tài khoản, tin đăng, yêu thích, chat, thông báo, quản trị và AI.
PL-02A — React Native, Expo và TypeScript. Android nghiệm thu chính. Triển khai website Expo Web và kiểm tra iOS khi đủ điều kiện.
PL-03A — Giữ monorepo. frontend/ chứa ứng dụng, backend/ chứa dịch vụ, docs/ chứa bàn giao, specs/ chứa yêu cầu và thiết kế.

## 4.2. Backend
PL-04A — Kiến trúc đích theo Plan gồm Express, TypeScript, Prisma và Supabase PostgreSQL. Sinh mã mới theo từng module từ Specification và hợp đồng đã duyệt. Không phụ thuộc server.js.
PL-05A — REST JSON dưới /api/v1. Phân trang bằng cursor, trả mã lỗi ổn định và mã yêu cầu để đối chiếu.
PL-06A — OpenAPI mô tả đường dẫn, dữ liệu và lỗi. Kiểm tra bằng Swagger UI trên môi trường thử trước khi nối màn hình.

## 4.3. Dữ liệu và ảnh
PL-07A — PostgreSQL giữ quan hệ chủ tin, người mua, báo cáo và nhật ký. Dùng giao dịch cho thay đổi trạng thái.
PL-08A — Prisma quản lý lược đồ và migration. Tạo migration ban đầu từ mô hình đã duyệt và chạy trên database thử riêng.
PL-09A — Supabase cấp PostgreSQL. Express truyền danh tính đã xác thực trong phạm vi giao dịch, dùng vai trò chịu RLS và thử đọc chéo tài khoản.
PL-10A — Cloudinary lưu ảnh đã tải lên. Giữ mã tài sản, thứ tự và ảnh bìa. Kiểm soát truy cập ảnh riêng và thu hồi khi gỡ tin.

## 4.4. Frontend
PL-11A — Giữ React Navigation theo package.json. Đã đồng bộ frontend/AGENTS.md với React Navigation.
PL-12B — Zustand tách phiên, bộ lọc và mã tin đang chọn. TanStack Query quản lý dữ liệu từ máy chủ theo tài khoản. Xóa cache phiên cũ khi đổi người dùng.
PL-13A — Axios xử lý lỗi tập trung. Khi hết phiên, chỉ chạy một lần làm mới đồng thời. Thử lại thao tác ghi với cùng mã yêu cầu.
PL-14A — React Hook Form và Zod kiểm tra biểu mẫu. Express kiểm tra lại trước khi ghi.
PL-15A — StyleSheet và token dùng chung theo Material 3 sáng/tối. Đối chiếu frame, bàn phím, vùng chạm, tải, trống, lỗi và thử lại.

## 4.5. Phiên và quyền
PL-16A — Express cấp JWT truy cập và quản lý phiên làm mới có thể thu hồi. Giữ xác minh email, đặt lại mật khẩu và khôi phục trước hạn 30 ngày.
PL-17A — Di động giữ refresh token trong SecureStore, access token trong bộ nhớ. Web dùng cookie HttpOnly, Secure cho phiên làm mới và kiểm tra nguồn yêu cầu.
PL-18B — Kiểm tra vai trò, chủ sở hữu, hạn chế và trạng thái tin tại thời điểm ghi theo bảng 2.7. CL-08 yêu cầu căn cứ, mức độ, lý do và hạn riêng.

## 4.6. Hội thoại và thông báo
PL-19A — REST ghi và đọc lịch sử. Socket.IO báo thay đổi sau khi lưu. Khi kết nối lại, tải phần thiếu và loại trùng theo mã tin nhắn.
PL-20B — Lưu thông báo trong ứng dụng trước. Gửi Expo Push tới thiết bị di động đã cấp quyền. Thu hồi liên kết thiết bị khi đăng xuất.
PL-21B — Giữ nội dung đang soạn khi mất mạng. Người dùng chủ động gửi lại sau khi kiểm tra quyền theo BR-07.

## 4.7. Ngoại tuyến và ảnh
PL-22B — AsyncStorage giữ tùy chọn nhỏ. SQLite giữ nháp, tin đã xem, yêu thích và hàng đợi theo tài khoản. Sao chép ảnh nháp vào thư mục bền của ứng dụng.
PL-23B — Tìm trong dữ liệu đã lưu và ghi rõ phạm vi. Chỉ yêu thích tự đồng bộ theo thứ tự với mã duy nhất và dấu xóa. Nháp không tự đăng.
PL-24A — Expo Image Picker và Image Manipulator. Kiểm tra 1–5 ảnh JPEG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh trước nén. Giữ thứ tự và bìa.

## 4.8. AI

F07-AI thay F02-11. T058, T061, FR-009a–f, SC-010/011 và phần Gemini của SC-019 thuộc phạm vi nghiệm thu.
PL-25A — Gemini cho tác vụ trực tuyến. ML Kit Image Labeling đóng gói trên máy gợi ý danh mục từ ảnh bìa khi ngoại tuyến. Người bán được sửa hoặc bỏ qua.
PL-26A — Express giữ khóa, giới hạn lượt và thời gian chờ. Chỉ gửi ảnh đã chọn khi người bán đồng ý cho lần phân tích đó. Không gửi hồ sơ hoặc chat riêng.
PL-27A — Chuyển câu hỏi thành bộ lọc hợp lệ rồi truy vấn tin ACTIVE. Tách trường của người bán và khu vực giao dịch.
PL-28A — Chỉ tư vấn trên tập tin công khai phù hợp. Kiểm tra lại mã, giá và thông số trước khi trả kết quả. Báo rõ nếu thiếu dữ liệu.
PL-29A — Khi hết quota, tìm bằng từ khóa và bộ lọc trên máy chủ nếu còn mạng. Khi ngoại tuyến, dùng cache và quy tắc cục bộ. Luôn giữ nhập tay.

## 4.9. Kiểm thử
PL-30B — Kiểm thử đơn vị, tích hợp và thủ công FE01–FE30. Ghi kết quả từng nền tảng theo SC-001–024, SC-016a và SC-AI-01–12.
PL-31A — Jest, React Native Testing Library và Supertest. Dùng các ca kiểm thử theo Specification để phát hiện lỗi hồi quy.

## 4.10. Triển khai và phối hợp
PL-32A — Render chạy Express và Socket.IO. Kiểm tra /api/health và kết nối lại sau triển khai.
PL-33A — EAS Build tạo APK demo. Fastlane tạo Android Release đã ký từ mã vượt kiểm tra. Đối chiếu chữ ký và thử cài trên thiết bị.
PL-34A — GitHub Actions chạy lint, typecheck và test khi push hoặc mở PR. Chỉ cấp khóa ký từ GitHub Secrets cho tác vụ phát hành tin cậy.
PL-35A — GitHub Flow với nhánh tính năng, Conventional Commits, PR gắn mã FE, tiêu chí và minh chứng. Có người khác rà soát trước khi hợp nhất. Mỗi subtask phải có commit riêng theo Conventional Commits, kèm mã subtask. Ví dụ `feat(chat): [T043.04] xem trước ảnh trước khi gửi`. Không gộp nhiều subtask trong một commit. Một PR có thể gồm nhiều commit. Ghi mã commit và minh chứng khi đóng việc. Quy tắc áp dụng từ khi bắt đầu triển khai, không viết lại lịch sử Git.

## 4.11. Quyết định bổ sung và trình tự chuyển đổi

PL-36A — Resend gửi email xác minh và khôi phục mật khẩu qua Express.

PL-37A — Vercel triển khai Expo Web từ frontend/. Website và APK dùng chung API trên Render trong cùng môi trường.

PL-38B — Tách Development, Staging và Production. Bản xem trước dùng dữ liệu thử.

PL-39A — Chia FE theo tính năng. Mỗi tính năng tách Presentation, Domain và Data theo Clean Architecture.

PL-40A — Mỗi module Express tách Controller, Service và Repository.

PL-41A — Thống nhất JSON thành công và lỗi, có mã yêu cầu để tra cứu.

PL-42A — API mới dùng /api/v1. Không yêu cầu tái tạo các tuyến /api cũ trong bản sinh mới.

PL-43A — Prisma Migrate quản lý thay đổi lược đồ có phiên bản.

PL-44A — Pino ghi nhật ký có cấu trúc và loại dữ liệu nhạy cảm.

PL-45B — Giai đoạn đầu dùng nhật ký nội bộ để theo dõi lỗi. Chưa tích hợp Sentry.

PL-46A — Dùng version để phát hiện xung đột và operationId để tránh áp dụng lặp.

PL-47A — Dùng chung hợp đồng sự kiện Socket.IO cho các màn hình.

PL-48A — Chuẩn bị dữ liệu thử theo vai trò và trạng thái nghiệp vụ.

PL-49A — Markdown lưu tài liệu, Mermaid mô tả sơ đồ, OpenAPI mô tả HTTP.

PL-50A — Triển khai theo P1, P2, P3. Hoàn thành phụ thuộc trước tính năng sử dụng chúng.

### Trình tự chuyển đổi
1. H04 — Lấy Specification làm chuẩn khi sinh mã mới. Hai bên thỏa thuận qua chat, giao nhận và thanh toán trực tiếp. Không đưa Orders, Offers có quy trình trả giá riêng hoặc Reviews vào phạm vi v1. Không xóa dữ liệu hay mã cũ.
2. Khởi tạo lược đồ mới và dữ liệu thử riêng. Không chạy migration lên kho dữ liệu cũ.
3. Kiểm tra hai tài khoản trên staging. Nếu sai lệch, dừng chuyển môi trường và phục hồi bản thử ổn định.
4. Nối từng hành trình với API theo Flow. Kiểm tra mất mạng, quyền, ML Kit và hiệu năng. Ghi riêng mock và kết quả Gemini thật.

## 4.12. Kiến trúc tổng thể

Expo Android, iOS và Web → HTTPS /api/v1 → Express trên Render → Prisma → PostgreSQL trên Supabase.

Express → Cloudinary lưu ảnh, Resend gửi email, Expo Push báo cho thiết bị đã đồng ý. Express phát sự kiện Socket.IO sau khi giao dịch thành công.

Trên di động, Domain gọi kho dữ liệu. Data đọc SQLite khi mất mạng và gửi thay đổi yêu thích khi kết nối lại. SecureStore giữ phiên làm mới. Vercel chỉ phân phối bản web.

Kiểm tra bằng hai tài khoản. A đăng tin trên điện thoại, B mở trên web và gửi tin. Sau khi nối lại mạng, hai bên xem được cùng lịch sử.

```mermaid
flowchart LR
  Web[Vercel Expo Web] --> API[Express Render]
  Mobile[Expo Mobile] --> API
  Mobile --> SQLite
  API --> DB[Supabase PostgreSQL]
  API --> Cloudinary
  API --> Resend
  API --> Push[Expo Push]
  API <-->|Socket.IO| Mobile
  API <-->|Socket.IO| Web
```

## 4.13. Cơ sở dữ liệu và sơ đồ quan hệ

Account 1–n Session, Listing, Report và Notification. Listing 1–n Photo. Account n–n Listing qua Favorite. Listing 1–n Chat, Chat 1–n Message và có hai Membership.

Quy ước thiết kế mới dùng id UUID, thời gian UTC, giá VND số nguyên không âm, version số nguyên tăng khi ghi. Không phụ thuộc khóa của source cũ. Tham chiếu chủ tin, danh mục và người gửi bằng khóa ngoại.

Ràng buộc duy nhất cho email chuẩn hóa, cặp người dùng và tin yêu thích, bộ tin và hai bên chat, cặp tài khoản và operationId. Mỗi tin công khai có 1–5 ảnh, đúng một bìa. Mỗi báo cáo mở chỉ xuất hiện một lần cho cùng người gửi và tin.

Đề xuất chỉ mục theo trạng thái tin và ngày tạo, hội thoại và thời điểm gửi, người nhận và thời điểm đọc. Lưu mã xác minh ở dạng băm cùng mục đích, thời hạn và thời điểm đã dùng. AccountVerification dùng chung cho EMAIL_VERIFICATION (24 giờ) và PASSWORD_RESET (15 phút). Mỗi liên kết dùng một lần. Gửi lại chỉ thu hồi yêu cầu cũ cùng tài khoản và mục đích. PushDevice là bảng riêng. Một tài khoản có thể nhận push trên nhiều thiết bị. Khi đăng xuất chỉ hủy liên kết phiên tương ứng. Khi đổi tài khoản trên cùng thiết bị, không chuyển thông báo của phiên trước sang phiên mới.

PL-43A áp dụng migration trên bản sao trước. Đối soát số bản ghi, chủ sở hữu và đường dẫn ảnh. Dừng chuyển đổi nếu sai lệch. Xóa tài khoản theo BR-09, giữ nhật ký theo chính sách.

## 4.14. Hợp đồng API

H01 — 72 thao tác HTTP thuộc 10 module dưới /api/v1. Hoàn thiện và review hợp đồng mỗi module trước khi FE và BE triển khai song song. Chốt tham số, schema, quyền, lỗi, ví dụ và tiêu chí kiểm thử. OpenAPI là danh mục đã duyệt, không phải kết quả triển khai. Gemini gồm 5 thao tác, Socket.IO nằm ngoài HTTP.

Thành công trả data và requestId, kèm meta.nextCursor khi phân trang. Lỗi trả code, message, requestId và fields nếu có lỗi nhập liệu.

Khách dùng GET /listings với q, school, area, cursor. Chỉ trả tin ACTIVE. Người bán dùng POST /listings với Idempotency-Key, thông tin tin, photoIds và coverId. Trả id, status, version trong data.

Chủ tin gửi PATCH /listings/{id}/status với status và version. Kiểm tra quyền và phiên bản trước khi cập nhật. Người dùng gửi PUT /listings/{id}/favorite với present, operationId và version.

Hội thoại — POST /conversations nhận listingId, trả conversationId của hội thoại mới hoặc đã có. GET và POST /conversations/{id}/messages dùng id này. Đánh dấu đọc và ẩn một phía qua PATCH /conversations/{id}/read và /hide. Áp dụng BR-07. Trong dữ liệu nội bộ, conversationId tương ứng Chat.id. Báo cáo dùng POST /reports. Admin dùng POST /admin/users/{id}/restrictions với căn cứ và thời hạn.

T017, T024, T030, T035, T041 và T063 hoàn thiện hợp đồng từng module. Tên đường dẫn dưới đây tính từ /api/v1.


### Authentication
- `POST /auth/register` — Đăng ký
- `POST /auth/verify-email` — Xác minh email
- `POST /auth/resend-verification` — Gửi lại xác minh
- `POST /auth/login` — Đăng nhập
- `POST /auth/logout` — Đăng xuất
- `POST /auth/refresh` — Làm mới phiên
- `POST /auth/forgot-password` — Yêu cầu đặt lại mật khẩu
- `POST /auth/reset-password` — Đặt lại mật khẩu
- `POST /auth/restore-account` — Khôi phục trước hạn
### User & Profile
- `GET /me` — Hồ sơ của tôi
- `PATCH /me` — Cập nhật hồ sơ
- `PUT /me/avatar` — Cập nhật ảnh đại diện
- `DELETE /me/avatar` — Xóa ảnh đại diện
- `PUT /me/password` — Đổi mật khẩu
- `POST /me/deletion` — Yêu cầu xóa tài khoản
- `GET /users/{id}` — Hồ sơ công khai
- `GET /users/{id}/listings` — Tin đang bán của người bán
- `GET /schools` — Danh sách trường
### Product & Listing
- `GET /listings` — Duyệt, tìm và lọc tin
- `GET /listings/{id}` — Chi tiết công khai
- `POST /listings` — Đăng tin
- `PATCH /listings/{id}` — Sửa tin
- `DELETE /listings/{id}` — Xóa mềm
- `PATCH /listings/{id}/status` — Đổi trạng thái
- `GET /me/listings` — Tin của tôi
- `GET /me/listings/{id}` — Chi tiết quản lý
- `GET /categories` — Danh mục khả dụng
- `GET /areas` — Khu vực giao dịch
### Media
- `POST /media/images` — Tải ảnh lên
- `DELETE /media/images/{id}` — Xóa ảnh được phép
- `GET /media/images/{id}` — Đọc ảnh theo quyền
### Favorite & Sync
- `GET /favorites` — Yêu thích
- `PUT /listings/{id}/favorite` — Đặt trạng thái yêu thích
- `GET /favorites/changes` — Thay đổi kể cả dấu xóa
### Chat
- `GET /conversations` — Danh sách hội thoại
- `POST /conversations` — Tạo hoặc mở lại theo tin
- `GET /conversations/{id}/messages` — Lịch sử tin nhắn
- `POST /conversations/{id}/messages` — Gửi tin nhắn
- `PATCH /conversations/{id}/read` — Đánh dấu đã đọc
- `PATCH /conversations/{id}/hide` — Ẩn một phía
### Notification
- `GET /notifications` — Danh sách và lọc
- `GET /notifications/unread-count` — Đếm chưa đọc
- `PATCH /notifications/{id}/read` — Đánh dấu đã đọc
- `PATCH /notifications/read-all` — Đánh dấu tất cả đã đọc
- `POST /devices` — Đăng ký thiết bị
- `DELETE /devices/{id}` — Hủy liên kết thiết bị
### Report
- `POST /reports` — Báo cáo vi phạm
- `GET /me/reports/{id}` — Xem kết quả của mình
### Admin
- `GET /admin/dashboard` — Thống kê
- `GET /admin/users` — Danh sách tài khoản
- `GET /admin/users/{id}` — Chi tiết tài khoản
- `POST /admin/users/{id}/restrictions` — Hạn chế
- `DELETE /admin/users/{id}/restrictions/current` — Khôi phục quyền
- `PATCH /admin/users/{id}/status` — Vô hiệu hóa hoặc kích hoạt lại
- `GET /admin/listings` — Danh sách tin
- `GET /admin/listings/{id}` — Chi tiết kiểm duyệt
- `POST /admin/listings/{id}/moderation` — Gỡ hoặc khôi phục
- `GET /admin/reports` — Danh sách báo cáo
- `GET /admin/reports/{id}` — Chi tiết báo cáo
- `PATCH /admin/reports/{id}/review` — Bắt đầu xem xét
- `PATCH /admin/reports/{id}/resolution` — Xử lý hoặc bác bỏ
- `GET /admin/categories` — Quản lý danh mục
- `POST /admin/categories` — Tạo danh mục
- `PATCH /admin/categories/{id}` — Sửa, tắt hoặc bật lại
- `DELETE /admin/categories/{id}` — Xóa danh mục chưa sử dụng
- `GET /admin/audit-logs` — Nhật ký quản trị
- `GET /admin/audit-logs/{id}` — Chi tiết nhật ký

## 4.15. Kiến trúc ứng dụng

frontend/src/features/ chia auth, listings, favorites, chat, notifications, profile và admin. shared/ giữ thành phần hiển thị và token. navigation/ giữ React Navigation. bootstrap/ nối kho dữ liệu với ca sử dụng.

Presentation → Domain ← Data. Ví dụ màn yêu thích gọi ca sử dụng đổi trạng thái. Domain kiểm tra điều kiện và gọi hợp đồng kho. Data ghi SQLite cùng hàng đợi rồi đồng bộ với API. Domain không import React Native hoặc SQLite.

Zustand giữ phiên và bộ lọc. TanStack Query giữ phản hồi theo tài khoản. Đổi tài khoản phải hủy truy vấn đang chạy và loại dữ liệu phiên cũ khỏi màn hình.

Đối chiếu tab Flow và giữ React Navigation theo PL-11A. Kiểm tra màn tải, trống, lỗi, quay lại và sáng/tối.

## 4.16. Kiến trúc máy chủ

backend/src/modules/ chia auth, users, listings, favorites, chat, notifications, reports và admin. middleware/ xử lý phiên và lỗi. sockets/ chuyển sự kiện. backend/prisma/ lưu lược đồ và migration.

Controller kiểm tra định dạng và trả JSON. Service kiểm tra quyền, điều phối ca sử dụng và giao dịch. Repository thực hiện truy vấn Prisma. Không cho Controller ghi trực tiếp vào cơ sở dữ liệu.

Ví dụ xử lý báo cáo. Service đọc trạng thái hiện tại, xác minh Admin và lý do, ghi quyết định, nhật ký và thông báo trong cùng giao dịch. Chỉ phát sự kiện sau khi lưu thành công. Gửi push lỗi không đảo ngược quyết định.

Sinh từng module mới theo hợp đồng. Kiểm thử thao tác đọc, ghi và quyền trước khi nối với màn hình.

## 4.17. Xác thực và phân quyền

Đăng ký → Express tạo yêu cầu xác minh → Resend gửi liên kết → người dùng xác minh → đăng nhập. Khi liên kết đã dùng hoặc hết hạn, không đổi tài khoản và cho yêu cầu lại. Đặt lại mật khẩu dùng liên kết riêng. AccountVerification dùng chung cho EMAIL_VERIFICATION (24 giờ) và PASSWORD_RESET (15 phút). Mỗi liên kết dùng một lần. Gửi lại chỉ thu hồi yêu cầu cũ cùng tài khoản và mục đích.

Đăng nhập → cấp JWT truy cập và phiên làm mới. Khi hết hạn, Axios chỉ thực hiện một lần làm mới đồng thời. Nếu thất bại, yêu cầu đăng nhập lại. Đăng xuất thu hồi phiên và liên kết thiết bị push.

Mỗi thao tác ghi kiểm tra phiên → vai trò → sở hữu → hạn chế → trạng thái và version. Restricted vẫn đọc và lưu yêu thích, không đăng bán hoặc gửi tin. Kiểm tra cả khi màn hình đang mở.

Yêu cầu xóa → xác nhận mật khẩu → ngừng phiên và xóa nháp → chỉ cho khôi phục trước 30 ngày. Từ đúng hạn xử lý theo BR-09. Khôi phục không xóa hạn chế còn hiệu lực.

## 4.18. Ngoại tuyến và đồng bộ

Đọc tin → lưu bản xem theo tài khoản → khi ngoại tuyến hiển thị nhãn dữ liệu đã lưu. Nhập nháp → lưu trường và ảnh vào bộ nhớ bền → chỉ báo thành công sau khi ghi xong. Một tài khoản được lưu nhiều nháp SQLite, mỗi nháp có id riêng. Bảng drafts tách các cột id, account_id, title, description, price_vnd, category_id, condition, area, photo_paths, cover_index, created_at, updated_at và schema_version. photo_paths chứa JSON tối đa 5 đường dẫn bền theo thứ tự. cover_index phải trỏ tới ảnh có sẵn hoặc để trống. updated_at là lần lưu thành công gần nhất. Chỉ yêu cầu nhập đủ khi xác nhận đăng.

Chạm yêu thích → ghi SQLite và hàng đợi cùng giao dịch → PENDING_SYNC → gửi theo thứ tự khi có mạng → xác nhận phiên bản mới → SYNCED. Lỗi tạm thời giữ mã cũ, cho thử lại. Lỗi quyền dừng và thông báo.

Máy chủ tra operationId trước khi so version. Nếu đã xử lý, trả lại kết quả cũ. Nếu version lệch, trả 409. Tải bản hiện tại, đối chiếu ý định gần nhất và dấu xóa. Nếu cần gửi thay đổi mới, dùng version hiện hành và mã mới. Không hồi sinh tin đã xóa.

Kiểm tra thêm → bỏ → thêm, mất phản hồi sau khi ghi, mở lại ứng dụng và đổi tài khoản. Hai máy thống nhất trong 60 giây theo SC-004. Nháp và chat không tự gửi.

## 4.19. Tích hợp AI

Triển khai ML Kit Image Labeling đóng gói sẵn trên thiết bị cho FE17, không tự huấn luyện. Chạy từ ảnh bìa khi tắt mạng, cho sửa hoặc bỏ qua. Dùng Gemini qua Express cho FR-009a, FR-009b và phần tư vấn của FR-004a. Giữ tìm kiếm thủ công.

## 4.20. Chat và thông báo

REST lưu lịch sử. Socket.IO chuyển sự kiện sau khi ghi. Mỗi sự kiện có eventId, thời điểm và mã đối tượng. Bên nhận loại trùng theo eventId. Khi kết nối lại, tải lịch sử thiếu và số chưa đọc qua REST.

message.created gửi cho hai thành viên với conversationId và messageId. Không cho người ngoài nhận. Chỉ tăng số chưa đọc một lần ở phía người nhận.

notification.created gửi riêng cho recipientId với notificationId, type và targetId. Thông báo kết quả báo cáo cho người gửi và thông báo gỡ tin cho chủ tin là hai nội dung riêng.

Quyền push bị từ chối vẫn có H01. PushDevice là bảng riêng. Một tài khoản có thể nhận push trên nhiều thiết bị. Khi đăng xuất chỉ hủy liên kết phiên tương ứng. Khi đổi tài khoản trên cùng thiết bị, không chuyển thông báo của phiên trước sang phiên mới. Sau đăng xuất, thiết bị không nhận thông báo phiên cũ. Thử hai tài khoản, gửi một tin chữ và một ảnh, kiểm tra số chưa đọc tăng hai rồi giảm khi mở đúng hội thoại.

## 4.21. Xử lý lỗi

400 hoặc 413 — Đánh dấu ô sai hoặc ảnh quá lớn. Giữ phần hợp lệ. Người dùng sửa trước khi gửi lại.

401 — Làm mới phiên một lần. Nếu thất bại, chuyển đăng nhập và giữ đúng điểm quay lại.

403 hoặc 404 — Chặn thao tác và giải thích quyền hoặc đối tượng không còn khả dụng. Không thử lại tự động.

409 — Tải trạng thái mới. Không ghi đè thay đổi của thiết bị khác. Áp dụng quy tắc ở 4.18 cho yêu thích.

429 hoặc 503 — Báo tạm thời không thể xử lý. Chờ theo hướng dẫn của máy chủ nếu có. Thử lại cùng mã cho thao tác ghi chưa rõ kết quả.

Pino ghi requestId, module, mã lỗi và thời gian xử lý. Không ghi mật khẩu, token, ảnh hay nội dung chat. Tra cứu nội bộ theo requestId, chưa bật Sentry.

## 4.22. Triển khai

Development dùng dữ liệu thử độc lập. Staging dùng dịch vụ và tài khoản thử để chạy tích hợp. Production chỉ nhận bản đã duyệt. Không đưa dữ liệu thật vào preview.

Web — GitHub → kiểm tra CI → xuất Expo Web từ frontend/ → Vercel Preview nối Staging → duyệt → Production. Thử mở trực tiếp liên kết, tải lại trang, đăng nhập và chat với Android.

Backend — Render chạy Express và Socket.IO. Kiểm tra /api/health, kết nối lại và quyền truy cập trước khi chuyển lưu lượng. Resend, Cloudinary và PostgreSQL cấu hình riêng theo môi trường.

Di động — EAS tạo APK demo. Fastlane ký bản nghiệm thu sau khi vượt kiểm tra. Xác minh chữ ký, cài thử và ghi commit. Lỗi triển khai thì phục hồi bản ổn định tương thích lược đồ và đối soát dữ liệu trước khi mở ghi.

## 4.23. Kiểm thử và đối chiếu yêu cầu

PL-48A chuẩn bị khách, hai người mua, người bán, Admin, tài khoản hạn chế và chờ xóa. Có tin ACTIVE, SOLD, HIDDEN, REMOVED, DELETED, báo cáo đang mở và đã xử lý. Chỉ seed dữ liệu thử.

PL-50A ưu tiên P1 cho đăng nhập, duyệt, đăng, lưu và trao đổi. P2 mở rộng tài khoản, ngoại tuyến và thông báo. P3 xử lý báo cáo và quản trị. Chuẩn bị kiểm tra quyền và nhật ký trước các luồng phụ thuộc.

Mỗi dòng nối User Story với yêu cầu, tiêu chí và quyết định chính. Kiểm thử FE17 ngoại tuyến. Kiểm tra Gemini ở FE09, FE10, FE17 và FE28–30. Vẫn kiểm tra tìm kiếm thủ công. FR-011 áp dụng chéo FE16, FE18, FE20 và FE22.

FE01 (P1) — CL-06 / FR-022 / SC-014 / PL-18

FE02 (P1) — CL-06 / FR-001, FR-023 / SC-015 / PL-16, PL-36

FE03 (P1) — CL-06, CL-15 / FR-001, FR-026 / SC-024 / PL-16, PL-17

FE04 (P2) — CL-06 / FR-023 / SC-015 / PL-16, PL-36

FE05 (P2) — CL-06, CL-11 / FR-001, FR-004a / SC-002, SC-020 / PL-14, PL-18

FE06 (P2) — CL-06 / FR-023 / SC-015 / PL-16, PL-17

FE07 (P2) — CL-10, CL-15 / FR-010, FR-026 / SC-006, SC-024 / PL-15, PL-16

FE08 (P1) — CL-05, CL-12 / FR-004, FR-020 / SC-003, SC-013 / PL-12, PL-13

FE09 (P1) — CL-03, CL-11 / FR-004a, FR-009b, FR-014 / SC-010, SC-020 / PL-12, PL-23, PL-27

FE10 (P1) — CL-09, CL-12 / FR-005, FR-015 / SC-008, SC-018 / PL-12, PL-18

FE11 (P1) — CL-06, CL-15 / FR-024, FR-026 / SC-016, SC-024 / PL-18

FE12 (P1) — CL-02, CL-08 / FR-006, FR-007, FR-016 / SC-004, SC-009 / PL-22, PL-23, PL-46

FE13 (P2) — CL-01, CL-10 / FR-006, FR-007 / SC-004, SC-019 / PL-22, PL-23

FE14 (P1) — CL-04, CL-13 / FR-008, FR-008a / SC-001, SC-022 / PL-18, PL-19

FE15 (P3) — CL-14 / FR-019 / SC-023 / PL-14, PL-18

FE16 (P1) — CL-09, CL-11 / FR-002, FR-012, FR-013 / SC-007, SC-018 / PL-14, PL-22, PL-24

FE17 (P2) — CL-03, CL-09 / FR-009, FR-009a / SC-005, SC-011 / PL-24, PL-25, PL-26

FE18 (P1) — CL-08, CL-12 / FR-003, FR-016, FR-018a / SC-009, SC-021 / PL-18, PL-46

FE19 (P1) — CL-12 / FR-003 / SC-021 / PL-12, PL-18

FE20 (P1) — CL-04, CL-12 / FR-003, FR-015 / SC-008, SC-021 / PL-18, PL-46

FE21 (P2) — CL-12 / FR-003, FR-018 / SC-021 / PL-18, PL-46

FE22 (P1) — CL-07, CL-08, CL-13 / FR-008, FR-025, FR-025a / SC-016a, SC-022 / PL-19, PL-21, PL-47

FE23 (P2) — CL-07, CL-14 / FR-024, FR-025a / SC-016a, SC-023 / PL-20, PL-47

FE24 (P3) — CL-05, CL-08 / FR-017, FR-018a / SC-012, SC-017 / PL-18, PL-40

FE25 (P3) — CL-05, CL-12 / FR-018, FR-020 / SC-013, SC-021 / PL-18, PL-40

FE26 (P3) — CL-05, CL-14 / FR-019 / SC-023 / PL-18, PL-40

FE27 (P3) — CL-05, CL-08, CL-14 / FR-018a, FR-021 / SC-013, SC-017, SC-023 / PL-18, PL-44

Lưu commit, nền tảng, dữ liệu, bước thử, kết quả mong đợi và thực tế. Chỉ đánh dấu đạt sau khi có minh chứng.

## 4.24. Rủi ro và chi phí

Đề xuất phân công theo vai trò. Ưu tiên gói miễn phí. Phải được duyệt trước khi phát sinh chi phí. Ghi lượng sử dụng và chi phí thực tế theo môi trường trước mỗi đợt demo.

Trưởng nhóm — Xác nhận với giảng viên việc thay Flutter bằng React Native trước khi kết luận đạt đề cương. Lưu phản hồi cùng tài liệu bảo vệ.

Backend — Kiểm tra số tài khoản, tin và ảnh thử sau migration. Nếu sai lệch, dừng ghi và đối soát trên bản sao trước khi chuyển tiếp.

Vận hành — Theo dõi lưu lượng Vercel, thời gian chạy Render, dung lượng PostgreSQL, ảnh Cloudinary và số email Resend. Khi gần chạm hạn mức, giảm dữ liệu demo, dọn tài sản thử và xin duyệt trước khi nâng gói.

FE và kiểm thử — Nếu không đồng bộ sau 60 giây, lưu mã thao tác, trạng thái hàng đợi và kết quả hai thiết bị. Nếu có nguy cơ lộ dữ liệu giữa tài khoản, chặn phát hành đến khi xác minh lại.

## Phụ lục A. Constitution Check trước và sau thiết kế

Đối chiếu thiết kế với [đặc tả](spec.md) và [30 hành trình FE](user-stories-fe.md). Cột sau là điều kiện kiểm chứng, chưa phải kết quả chạy.

| Nguyên tắc | Trước thiết kế | Sau thiết kế |
|---|---|---|
| I | FE01–30 | Mỗi PR có ca thành công và ca lỗi cho vai trò liên quan |
| II | Bảng 2.7 | Express kiểm tra quyền và RLS, SC-002/012/017 |
| III | Môi trường sinh mới | Tách dữ liệu thử theo 4.11, đối soát và thử quay lui |
| IV | Demo có dữ liệu mẫu | Tách cấu hình, hiển thị trạng thái chờ xác nhận, SC-009 |
| V | Ba nền tảng | Lưu kết quả và môi trường riêng, SC-019 |
| VI | Cần tách nghiệp vụ | Presentation → Domain ← Data, chỉ bootstrap nối kho thật, test Domain bằng kho giả |
| VII | Cần mô hình thật | Đo ML Kit offline, lưu nguồn, giấy phép, phiên bản, tiền xử lý và kết quả theo danh mục |
| VIII | Thay đổi offline | Lưu dấu xóa, thử hai máy và đổi phiên, SC-004 |
| IX | Mục tiêu 60 fps | FlatList phân trang, ảnh tải theo nhu cầu, memo hóa thẻ, đo SC-006 |
| X | APK demo và release | PL-33/34, chặn phát hành khi thiếu khóa hoặc lỗi test |
| XI | Cần lưu nháp | Ghi bền trước khi báo lưu, SC-007/009 |
| XII | Có thể thao tác từ màn cũ | So phiên bản trong giao dịch, SC-008/021 |
| XIII | Ảnh cần đồng ý | Kiểm tra quyền camera, nhập tay, gửi từng ảnh đã duyệt, SC-011/018 |
| XIV | Demo 8c03a1e và Figma, P0 theo UI-00 | Kiểm tra phần bổ sung, quyền, lỗi, quay lại, ảnh trước/sau và ngoại lệ |
| XV | Gemini có thể lỗi | Giới hạn gọi, kiểm tra lại tin, thử SC-010/020 |
| XVI | Nhiều người cùng làm | PL-35, nhánh Codex dùng codex/, không commit bí mật |
| XVII | Chưa nghiệm thu | PR cần bằng chứng dịch vụ thật, lint, typecheck, test và review |

Đã đối chiếu đủ 17 nguyên tắc ở mức thiết kế. Không đề nghị miễn trừ. Mục 1.1 phiên bản 2.5.0 và CL-07/09 áp dụng lựa chọn mới của nhóm. Hướng dẫn FE đã khớp PL-11A.

## Phụ lục B. Tài liệu và cấu trúc dự kiến

- [Nghiên cứu và phương án thay thế](research.md), [mô hình và ERD](data-model.md), [OpenAPI](contracts/openapi.json), [hợp đồng tích hợp](contracts/integration.md), [hướng dẫn kiểm chứng](quickstart.md).
- frontend/src/ chia theo tính năng với presentation, domain, data. Domain độc lập React Native và SQLite. backend/src/modules/ chứa các module ở 4.1, backend/prisma/ chứa schema và migration dự kiến.
- Tuần 1–3 chốt sơ đồ, wireframe và hợp đồng. Tuần 4–7 kiểm tra hai tài khoản. Tuần 8–10 đo đồng bộ và ML Kit trên thiết bị. Gemini theo F07-AI. Tuần 11–12 kiểm thử và ký. Tuần 13 đối chiếu bằng chứng VI–X theo phiên bản.


## Phụ lục C. Quyết định khi phân rã công việc

- TK-01 — Quản lý vòng đời danh mục theo FR-020 và SC-013. T065.22–23, T067.12–18, T069.05 và T070.15 dùng chung quy tắc này.
- TK-02 — Lưu và xóa lịch sử tìm kiếm theo tài khoản trên thiết bị, FR-014 và SC-020. Thực hiện T032.11, kiểm tra T034.01.
- TK-03 — [Tasks](tasks.md) có 76 task cha, 649 subtask. TV1 phụ trách T058 và T061. T059, T060 và T062 thực hiện ngoại tuyến.
- TK-04 — Google Docs có 12 tab theo phase, Dependencies và Task Tracking. UX/UI đã có theo Flow. T002 đối chiếu và ánh xạ khi tích hợp.

## Điều kiện triển khai theo module

Trước khi viết mã từng module, duyệt operationId, method, path, xác thực, quyền, tham số, request, validation, phản hồi thành công, lỗi, ví dụ, BR và x-task-ids trong contracts/openapi.json. 72 thao tác gồm 67 thao tác gốc và 5 thao tác AI. Dùng meta.nextCursor khi phân trang. Cảnh báo FR-018 là hành động trong hợp đồng kiểm duyệt, không mở API riêng.

School(id, name, shortName, city, active, createdAt, updatedAt) và Area(id, name, city, active, sortOrder) độc lập. Bộ lọc school đối chiếu Account.schoolId của người bán, area đối chiếu Listing.areaId.
MediaAsset(id, ownerId, purpose, providerAssetId, mimeType, sizeBytes, width, height, status, createdAt, deletedAt) dùng chung cho Account.avatarAssetId, Photo.assetId, Message.assetId và Report.evidenceId. Khi gắn ảnh phải kiểm tra chủ và mục đích.
RESTRICTED suy ra từ Restriction, DRAFT chỉ lưu cục bộ. Chat.id được trả dưới tên conversationId.

Favorite.version thuộc từng cặp tài khoản và tin. Outbox.baseVersion gửi dưới tên version. Operation lưu operationId ổn định khi thử lại và sequence theo tài khoản trên thiết bị. Kiểm tra operationId trước version. Khi gặp 409, đọc lại và giải quyết xung đột trước khi ghi tiếp. Không cho phản hồi cũ ghi đè dữ liệu mới.
revision tăng theo tài khoản, gồm cả dấu xóa. GET /favorites/changes trả thay đổi theo revision. Chỉ cập nhật lastSyncedRevision bền vững sau khi áp dụng trọn trang vào SQLite. Khi phiên hết hạn, tạm dừng đến lúc chính tài khoản đó đăng nhập lại.

FR-018 • DISABLED khóa đăng nhập, phiên cũ và mọi thao tác tài khoản, kể cả chat. Ẩn toàn bộ tin của người bán khỏi truy cập công khai mà không đổi trạng thái tin. Chỉ Admin được kích hoạt lại. Chỉ công khai tin ACTIVE khi chủ tin ACTIVE và vẫn áp dụng các hạn chế còn hiệu lực. Không kích hoạt lại PENDING_DELETE hoặc DELETED theo luồng này.

task-matrix.json theo dõi 649 subtask. Đường dẫn đích và phụ thuộc là kế hoạch khi sinh mã. Mỗi subtask có một commit riêng kèm mã và minh chứng. Một PR có thể chứa nhiều commit. Chỉ định một người review hợp đồng chung cho schema.prisma và openapi.json trước khi merge.

Thứ tự đề xuất theo phụ thuộc

1. Phase 1 chuẩn bị dự án.

2. Phase 2 nền tảng và dữ liệu mẫu.

3. T048 và T049.01–02 xây dựng chính sách chung.

4. Phase 3 và 5 chạy song song với dữ liệu mẫu.

5. Phase 4 quản lý tin.

6. Phase 6, 7, 9 và ML Kit của Phase 10. Chuẩn bị development build trước T059.01.

7. Hoàn thành phần còn lại của Phase 8.

8. Phase 11 kiểm duyệt.

9. Phase 12 tích hợp và phát hành. QA xuyên suốt. T074.17 cần duyệt production riêng.

## F07-AI · Quyết định D01–D16 ngày 13/12/2026

| Quyết định | Phạm vi đã duyệt |
|---|---|
| D01–D03 | B, Gemini 3.1 Flash-Lite, mở T058 và T061 |
| D04–D07 | Constitution 2.5.0, năm chức năng online và ML Kit, 30 FE trong 9 US, CL-AI-01–18 |
| D08–D11 | 5 API, quota PostgreSQL dự kiến 017, phiên trong RAM, 20 yêu cầu mỗi ngày |
| D12–D14 | Hai màn hình mới, modal và trạng thái, 60 subtask AI do TV1 phụ trách |
| D15–D16 | tv1-gemini-ai, một commit cho mỗi subtask thực thi. Spec Kit → Analyze → duyệt implement → review → duyệt deploy |

- PL-AI-01 · Express dùng @google/genai và gemini-3.1-flash-lite. Zod kiểm tra Structured Outputs, loại trường lạ. Không cho thực thi lệnh hay dùng SQL do AI tạo. Xem [hợp đồng](contracts/openapi.json).
- PL-AI-02 · FE giữ tối đa 6 cặp hỏi đáp trợ lý trong RAM. Xóa khi reset, đổi phiên hoặc đăng xuất. Lọc dữ liệu riêng trước khi gửi. Không nhận lịch sử chat mua bán. Coi cả ngữ cảnh và nội dung tin là dữ liệu không đáng tin.
- PL-AI-03 · Sau xác thực và validation, đặt chỗ quota nguyên tử trước lượt gọi. Chặn đồng thời vượt 20 yêu cầu/ngày và trần provider riêng. Đếm mỗi lần gửi provider, kể cả lần hai. Không tính GET usage, từ chối gửi ảnh, đầu vào sai hoặc chặn trước khi gửi. Không retry tự động. Tổng thời gian tối đa 15 giây. Xem [quy tắc dữ liệu](data-model.md).
- PL-AI-04 · Dùng Catalog Service và Prisma. Search cần một lượt phân tích. Advice có thể cần hai lượt. Ánh xạ schoolId → school, areaId → area, keyword → q, kiểm tra UUID và enum, giá VND nguyên, dưới X → maxPrice X−1. Nếu X=0 trả rỗng. Chỉ dùng tối đa 5 ứng viên công khai. Kiểm tra lại ID, ACTIVE, giá và thông số trước phản hồi. Tin đổi thì bỏ hoặc yêu cầu chọn lại, không giữ nhận xét cũ. Trả dữ liệu rỗng khi không có kết quả.
- PL-AI-05 · Mặc định tắt. Backend giữ khóa, xác minh miễn phí và giới hạn tổng trước khi bật. Không truyền khóa sang FE. Thiếu cấu hình thì duy trì tìm thủ công và đăng tin. Không thay đổi ML Kit, không tự gửi ảnh.
- PL-AI-06 · Ghi requestId, tác vụ, thời gian, mã lỗi, số lượt. Không ghi prompt, ảnh, token, hồ sơ hay nội dung tư vấn. Đo P95 và tỷ lệ lỗi riêng từng nền tảng.

| FE | Hành trình | Yêu cầu | Task |
|---|---|---|---|
| FE09, FE28 | US3 | FR-009b/c/e/f | T058.04–05, T061.13–17, 23–29 |
| FE10, FE29 | US3 | FR-009d/f | T058.06, T061.18–19, 30–31 |
| FE17, FE30 | US6 | FR-009, FR-009a, FR-009f | T058.07, T061.20–22, 32–34 |

Kiểm thử chung T061.37–48. Giữ mốc lịch sử 27 FE và 67 API trong 589 dòng cũ. Dùng 30 FE và 72 API khi tổng nghiệm thu. T061.45–46 cần dịch vụ được duyệt ở F08 và bản dựng F09, không chặn soạn hợp đồng hay kiểm thử mock.
