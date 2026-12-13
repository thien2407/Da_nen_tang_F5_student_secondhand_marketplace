# Tasks — Chợ Sinh Viên
Nguồn: spec.md, user-stories-fe.md, plan.md, data-model.md, contracts/, quickstart.md và Constitution 2.5.0. US là hành trình trong spec.md. FE là mã giao diện, có thể xuất hiện ở nhiều hành trình. Mức P của giai đoạn theo US, mức P của từng FE theo bảng 4.23.
Đường dẫn tính từ gốc repo. Các tệp chưa tồn tại là đích cần tạo. [P] cho phép chạy song song sau khi đủ điều kiện. Ô mở gồm TODO và IN_REVIEW. Đối chiếu task-matrix.json để tránh làm lại. Mở T058 và T061 về Gemini, triển khai ML Kit trên thiết bị, giữ tìm thủ công. Xem UX/UI trong Bàn giao Figma và Flow là đầu vào đã có. Không chờ sửa frame để xử lý nghiệp vụ.
Đã duyệt Phase 1–12 ngày 12/12/2026. Có 76 task cha, cả 76 trong phạm vi hiện tại. 649 subtask được giao theo mã TV1, TV2, TV3. Phê duyệt phạm vi không đồng nghĩa với hoàn thành.
FE phụ trách ứng dụng, BE phụ trách máy chủ, DB phụ trách dữ liệu, QA kiểm thử, DEVOPS phụ trách hạ tầng và DOC phụ trách tài liệu. Trạng thái gồm TODO, IN_PROGRESS, IN_REVIEW, BLOCKED, DONE và HOLD.
Subtask kế thừa phụ thuộc, tệp và quy tắc của task cha. Kiểm thử từng chức năng khi phát triển. Chỉ đánh dấu hoàn tất sau khi kiểm tra kết quả, ghi minh chứng và review. Sinh mã theo đặc tả, không lấy code cũ làm yêu cầu. Bắt đầu từ T001. Mã FE tham chiếu toàn bộ hành trình, chỉ thực hiện phần thuộc US đang xét.
## F06.09 · Đối chiếu sau khi rà 67 subtask

Trong 589 mục ban đầu có 532 IN_REVIEW, 1 IN_PROGRESS và 56 BLOCKED. F07-AI có 60/60 mục IN_REVIEW. Tổng 649 mục gồm 592 IN_REVIEW, 1 IN_PROGRESS và 56 BLOCKED. Xem [ma trận](task-matrix.json) và [các ca AI cần nghiệm thu](../../docs/qa/US6.md#nghiem-thu-ai). T074.15 đã thử URL Staging, còn cần thử điều hướng trực tiếp và tải lại trong trình duyệt.

## F03 · Phân loại đã duyệt

Xem [10 nhóm và điều kiện nghiệm thu](../../docs/qa/F03.md) cho 65 BLOCKED và 2 IN_PROGRESS tại mốc ef0bb28. Đây là số liệu lịch sử. F06.09 chuyển T011.01, T074.03–05, T074.09–10, T074.14, T075.07–08 và T076.16 sang IN_REVIEW. T076.17 vẫn IN_PROGRESS. Các mục chờ kiểm thử thực tế giữ nguyên. Xem [mốc Staging và kế hoạch Render](../../docs/deployment.md).

## Giai đoạn 1. Chuẩn bị

TV1 đã gửi 19 subtask vào trạng thái IN_REVIEW cục bộ. Xem [minh chứng](../../docs/qa/phase-1.md) và SHA trong task-matrix.json. Chỉ đánh dấu hoàn thành khi đạt điều kiện review.

- [ ] T001 Ghi phạm vi sinh mã Expo, web và Express theo Specification trong docs/baseline.md. Tách dữ liệu demo, ghi rõ phần chưa thử và theo dõi xác nhận React Native với giảng viên.
  - [ ] T001.01 [FE] Đối chiếu FE01–FE30 với Flow làm đầu vào sinh mã
  - [ ] T001.02 [BE] Đối chiếu 72 thao tác API v1 theo module
  - [ ] T001.03 [DOC] Ghi phạm vi theo H04, loại Orders, Offers và Reviews khỏi v1
  - [ ] T001.04 [QA] Ghi kết quả kiểm thử ban đầu
- [ ] T002 [P] Đối chiếu docs/FIGMA_HANDOFF.md với tab Flow. Ánh xạ 30 FE với màn hình, route và vị trí thay mock data, giữ bốn liên kết đúng ở mục 14–16 và giữ luồng chọn danh mục bằng ML Kit. Đối chiếu bổ sung Gemini theo F07-AI.
  - [ ] T002.01 [FE] Ánh xạ 30 FE với màn hình Figma và Flow
  - [ ] T002.02 [FE] Kiểm tra route, navigation và màn đích
  - [ ] T002.03 [FE] Xác định vị trí chuyển mock data sang dữ liệu thật
- [ ] T003 [P] Chuẩn hóa backend/package.json và backend/tsconfig.json cho Express TypeScript, Prisma, Jest, Supertest và Pino. Tạo module theo hợp đồng v1 trên môi trường mới.
  - [ ] T003.01 [BE] Cấu hình Backend TypeScript
  - [ ] T003.02 [BE] Cấu hình Prisma
  - [ ] T003.03 [QA] Cấu hình Jest và Supertest
  - [ ] T003.04 [BE] Cấu hình Pino
- [ ] T004 [P] Kiểm tra frontend/AGENTS.md theo PL-11A, kiểm tra tương thích Expo và khai báo thư viện theo PL-12–15, 17, 22, 24, 31 trong frontend/package.json.
  - [ ] T004.01 [FE] Cấu hình Zustand và TanStack Query
  - [ ] T004.02 [FE] Cấu hình Axios
  - [ ] T004.03 [FE] Cấu hình React Hook Form và Zod
  - [ ] T004.04 [FE] Cấu hình SQLite, AsyncStorage và SecureStore
  - [ ] T004.05 [FE] Kiểm tra tương thích Expo và thư viện
- [ ] T005 [P] Tách cấu hình dev, staging, production trong backend/.env.example và frontend/.env.example. Chỉ đưa địa chỉ công khai vào app.
  - [ ] T005.01 [DEVOPS] Thiết lập Development, Staging, Production
  - [ ] T005.02 [DEVOPS] Tạo và chuẩn hóa .env.example
  - [ ] T005.03 [QA] Kiểm tra cấu hình theo môi trường

**Điều kiện hoàn thành Phase 1** — Không phụ thuộc phase trước. Xác định phạm vi sinh mã, chạy được FE và BE với cấu hình riêng, kiểm tra theo đặc tả và hoàn thành bảng ánh xạ màn hình.
## Giai đoạn 2. Nền tảng chung

Chuẩn bị song song trước tích hợp theo phân loại INDEPENDENT. TV1 đã soạn T017.01–03, T024.01–03, T030.01–05, T048.01–03, T053.01–04 và đối chiếu tĩnh T071.01–07. Các mã này đang IN_REVIEW, chưa nghiệm thu chức năng. T013.08 còn chờ hợp đồng thành viên và review. Tra SHA và minh chứng tại task-matrix.json.

- [ ] T006 Tạo lược đồ mới theo data-model.md, cấu hình Prisma Migrate trong backend/prisma/schema.prisma. Theo data-model.md, đặt Account.email duy nhất, Account.role, Account.status, Account.deleteAt, Session.accountId, Session.refreshHash, Session.expiresAt, Session.revokedAt và Restriction.endsAt.
  - [ ] T006.01 [DB] Account Schema, School, Account.schoolId và Account.avatarAssetId
  - [ ] T006.02 [DB] Session Schema
  - [ ] T006.03 [DB] Restriction Schema
  - [ ] T006.04 [DB] Kiểm tra AccountVerification.expiresAt, AccountVerification.usedAt và AccountVerification.revokedAt. Theo data-model.md, AccountVerification.accountId và AccountVerification.purpose tách yêu cầu. AccountVerification dùng chung cho EMAIL_VERIFICATION (24 giờ) và PASSWORD_RESET (15 phút). Mỗi liên kết dùng một lần. Gửi lại chỉ thu hồi yêu cầu cũ cùng tài khoản và mục đích.
- [ ] T007 Tạo quan hệ trong backend/prisma/schema.prisma theo data-model.md cho Category.name duy nhất, Category.status bật hoặc tắt, Listing.sellerId, Listing.categoryId, Listing.priceVnd nguyên ≥ 0, Listing.status, Listing.previousStatus, Listing.version. Ràng buộc Photo.listingId, Photo.position duy nhất theo tin, Photo.assetId và Photo.isCover cho đúng một bìa trên 1–5 ảnh khi đăng.
  - [ ] T007.01 [DB] Category Schema
  - [ ] T007.02 [DB] Listing Schema, Area, Listing.areaId và Listing.condition
  - [ ] T007.03 [DB] Photo Schema và MediaAsset theo data-model.md
- [ ] T008 Thiết lập khóa và dấu xóa trong backend/prisma/schema.prisma theo data-model.md cho Favorite.accountId + Favorite.listingId, Favorite.present, Favorite.version, Favorite.revision, Favorite.deletedAt và cặp duy nhất Operation.accountId + Operation.operationId.
  - [ ] T008.01 [DB] Favorite Schema với Favorite.version và Favorite.revision
  - [ ] T008.02 [DB] Sync Operation Schema với operationId và sequence theo thiết bị
- [ ] T009 Tạo khóa duy nhất trong backend/prisma/schema.prisma theo data-model.md cho Chat.listingId + Chat.buyerId + Chat.sellerId, cấm tự nhắn. Tách Membership.hiddenAt và Membership.lastReadMessageId theo từng bên. Chống trùng Message.senderId + Message.clientMessageId, yêu cầu Message.text hoặc Message.assetId.
  - [ ] T009.01 [DB] Chat Schema
  - [ ] T009.02 [DB] Chat Membership Schema
  - [ ] T009.03 [DB] Message Schema
- [ ] T010 Tạo ràng buộc theo data-model.md trong backend/prisma/schema.prisma cho Report.reporterId + Report.listingId chỉ duy nhất khi Report.status đang mở, Report.reason, Report.evidenceId tùy chọn, Report.decisionReason khi kết thúc, Audit.actorId, Audit.reason và cặp duy nhất Notification.recipientId + Notification.eventId.
  - [ ] T010.01 [DB] Report và Evidence Schema
  - [ ] T010.02 [DB] Audit Log Schema
  - [ ] T010.03 [DB] Notification Schema
  - [ ] T010.04 [DB] Kiểm tra PushDevice.platform, PushDevice.enabled và PushDevice.revokedAt. Theo data-model.md, liên kết PushDevice.accountId, PushDevice.sessionId và PushDevice.installationId. PushDevice là bảng riêng. Một tài khoản có thể nhận push trên nhiều thiết bị. Khi đăng xuất chỉ hủy liên kết phiên tương ứng. Khi đổi tài khoản trên cùng thiết bị, không chuyển thông báo của phiên trước sang phiên mới.
- [ ] T011 Chạy thử migration, kiểm tra RLS và đối soát chủ tin, ảnh, email và khóa ngoại của dữ liệu thử theo plan.md 4.11. Ghi phương án quay lui trong docs/migration.md.
  - [ ] T011.01 [DB] Kết nối Supabase PostgreSQL
  - [ ] T011.02 [DB] Thiết lập Prisma Migration
  - [ ] T011.03 [DB] Index, Foreign Key và Constraint
  - [ ] T011.04 [DB] Thiết lập và kiểm tra RLS
  - [ ] T011.05 [DB] Kiểm tra migration trên DB thử mới bằng dữ liệu tối thiểu
  - [ ] T011.06 [QA] Kiểm tra rollback migration
- [ ] T012 [P] Tạo backend/prisma/seed.ts với hai người mua, người bán, Admin, Restricted, chờ xóa, 30 tin lọc, 100 tin đo cuộn, P14 và đủ năm trạng thái. Chỉ dùng dữ liệu thử.
  - [ ] T012.01 [DB] Seed tài khoản theo vai trò
  - [ ] T012.02 [DB] Seed sản phẩm theo trạng thái
  - [ ] T012.03 [DB] Seed hội thoại, báo cáo và thông báo
  - [ ] T012.04 [QA] Seed dữ liệu kiểm thử hiệu năng
- [ ] T013 [P] Tạo tuyến /api/v1 trong backend/src/app.ts từ hợp đồng đã duyệt. Kiểm tra phiên, quyền, RLS theo giao dịch và lỗi 400–503. Ghi requestId qua Pino, loại thông tin riêng.
  - [ ] T013.01 [BE] Cấu trúc module Backend
  - [ ] T013.02 [BE] API Versioning /api/v1
  - [ ] T013.03 [BE] Chuẩn hóa API Response
  - [ ] T013.04 [BE] Global Error Handler
  - [ ] T013.05 [BE] Authentication Middleware
  - [ ] T013.06 [BE] Authorization Middleware
  - [ ] T013.07 [BE] Request Validation
  - [ ] T013.08 [BE] H01 — 72 thao tác HTTP thuộc 10 module dưới /api/v1. Hoàn thiện và review hợp đồng mỗi module trước khi FE và BE triển khai song song. Chốt tham số, schema, quyền, lỗi, ví dụ và tiêu chí kiểm thử. OpenAPI là danh mục đã duyệt, không phải kết quả triển khai. Gemini gồm 5 thao tác, Socket.IO nằm ngoài HTTP.
  - [ ] T013.09 [BE] Cloudinary Service, tải lên, đọc và xóa ảnh theo chủ và mục đích
  - [ ] T013.10 [BE] Resend Email Service
- [ ] T014 [P] Lắp các kho giả và thật trong frontend/src/app/bootstrap/AppRoot.tsx. Cô lập Domain, chuẩn hóa Axios, SecureStore, Zustand, Query cache theo tài khoản và SQLite theo PL-12–17, 22.
  - [ ] T014.01 [FE] Cấu trúc Frontend theo feature
  - [ ] T014.02 [FE] Domain và Repository Interface
  - [ ] T014.03 [FE] API Client và Interceptor
  - [ ] T014.04 [FE] Global State Management
  - [ ] T014.05 [FE] Local Database Initialization
  - [ ] T014.06 [FE] Network Status Monitoring
  - [ ] T014.07 [FE] Bootstrap và Dependency Injection
- [ ] T015 [P] Chuẩn hóa frontend/src/shared/theme/colors.ts và frontend/src/app/navigation/RootNavigator.tsx cho Material 3, sáng/tối, vùng an toàn, bàn phím, bottom navigation, trạng thái tải, trống, lỗi và thử lại.
  - [ ] T015.01 [FE] Tích hợp Design Tokens và theme hiện có, bỏ khóa sáng trong frontend/app.json, kiểm tra sáng và tối
  - [ ] T015.02 [FE] Kết nối Navigation với luồng nghiệp vụ
  - [ ] T015.03 [FE] Chuẩn hóa trạng thái Loading, Empty, Error
- [ ] T016 Tạo .github/workflows/ci.yml chạy lint, typecheck, unit và kiểm thử hồi quy theo Specification khi push hoặc PR. Kiểm tra kho giả không cần React Native trong Domain.
  - [ ] T016.01 [DEVOPS] GitHub Actions Workflow
  - [ ] T016.02 [DEVOPS] Tự động lint, typecheck và test
  - [ ] T016.03 [QA] Kiểm tra Clean Architecture và lỗi hồi quy

**Điều kiện hoàn thành Phase 2** — Sau Phase 1, kiểm tra quan hệ và ràng buộc, tạo DB thử từ migration, kết nối FE với API thử, tách dữ liệu theo tài khoản và chạy CI thành công.
Điều kiện chuyển giai đoạn — CI chạy được, seed tách biệt, kiểm tra truy cập chéo và dữ liệu thử đạt.

## Giai đoạn 3. US1 — Quản lý tài khoản (P1)
Phụ thuộc — Nền tảng. Kiểm tra độc lập với seed hoặc kho giả, xác nhận lại bằng dịch vụ thật khi tích hợp.
FE01 (P1) — CL-06 / FR-022 / SC-014 / PL-18
FE02 (P1) — CL-06 / FR-001, FR-023 / SC-015 / PL-16, PL-36
FE03 (P1) — CL-06, CL-15 / FR-001, FR-026 / SC-024 / PL-16, PL-17
FE04 (P2) — CL-06 / FR-023 / SC-015 / PL-16, PL-36
FE05 (P2) — CL-06, CL-11 / FR-001, FR-004a / SC-002, SC-020 / PL-14, PL-18
FE06 (P2) — CL-06 / FR-023 / SC-015 / PL-16, PL-17
FE07 (P2) — CL-10, CL-15 / FR-010, FR-026 / SC-006, SC-024 / PL-15, PL-16
- [ ] T017 [US1] Mở rộng đăng ký, xác minh, phiên, đặt lại mật khẩu, hồ sơ, yêu cầu xóa và khôi phục. Ghi tại specs/001-student-marketplace/contracts/openapi.json. Đối chiếu tiêu chí SC-002, SC-006, SC-014, SC-015, SC-020, SC-024.
  - [ ] T017.01 [DOC] Authentication API Contract. AccountVerification dùng chung cho EMAIL_VERIFICATION (24 giờ) và PASSWORD_RESET (15 phút). Mỗi liên kết dùng một lần. Gửi lại chỉ thu hồi yêu cầu cũ cùng tài khoản và mục đích.
  - [ ] T017.02 [DOC] Profile API Contract
  - [ ] T017.03 [DOC] Account Lifecycle API Contract
- [ ] T018 [P] [US1] Tích hợp Resend, liên kết một lần, thu hồi phiên và xóa theo BR-09. Chặn tài khoản chờ xóa ngoài thao tác khôi phục. Thực hiện tại backend/src/modules/auth/service.ts và backend/src/modules/auth/repository.ts.
  - [ ] T018.01 [BE] Register API
  - [ ] T018.02 [BE] Verify Email API
  - [ ] T018.03 [BE] Resend Verification Email API
  - [ ] T018.04 [BE] Login API
  - [ ] T018.05 [BE] Logout API
  - [ ] T018.06 [BE] Refresh Token API
  - [ ] T018.07 [BE] Forgot Password API
  - [ ] T018.08 [BE] Reset Password API
  - [ ] T018.09 [BE] Change Password API
  - [ ] T018.10 [BE] Get Profile API và GET /schools
  - [ ] T018.11 [BE] Update Profile API
  - [ ] T018.12 [BE] Update Avatar API và DELETE /me/avatar
- [ ] T019 [P] [US1] Nối A05–A10, I03–I12 và trạng thái chờ xóa theo Flow 05, 13. Giữ đường khách, chặn bốn thao tác cần đăng nhập. Tách ca sử dụng trong frontend/src/features/auth/domain/useCases.ts và màn hình trong frontend/src/features/auth/presentation/Screen.tsx. Dùng kho giả trước khi tích hợp.
  - [ ] T019.01 [FE] Kết nối luồng Guest
  - [ ] T019.02 [FE] Kết nối đăng ký và xác minh email
  - [ ] T019.03 [FE] Kết nối đăng nhập và đăng xuất
  - [ ] T019.04 [FE] Kết nối quên và đặt lại mật khẩu
  - [ ] T019.05 [FE] Kết nối hồ sơ, avatar và trường học
  - [ ] T019.06 [FE] Kết nối đổi mật khẩu
  - [ ] T019.07 [FE] Kết nối cài đặt, trợ giúp và giao diện
- [ ] T020 [US1] Nối A05 với frontend/src/features/auth/data/session.ts. Xử lý một lần làm mới đồng thời, cookie web, đổi tài khoản, hủy cache và thiết bị push.
  - [ ] T020.01 [FE] Lưu phiên bằng SecureStore
  - [ ] T020.02 [FE] Tự động làm mới phiên
  - [ ] T020.03 [FE] Xử lý phiên hết hạn
  - [ ] T020.04 [FE] Xóa dữ liệu phiên khi đổi tài khoản
- [ ] T021 [US1] Tạo tác vụ xử lý dữ liệu đến hạn trong backend/src/modules/auth/purge.ts. Ẩn hồ sơ, tin và thu hồi phiên ngay khi yêu cầu. Xóa nháp trên thiết bị, kiểm tra hạn chế còn hiệu lực khi khôi phục.
  - [ ] T021.01 [BE] Request Account Deletion API
  - [ ] T021.02 [BE] Restore Account API
  - [ ] T021.03 [BE] Xử lý dữ liệu khi hết hạn 30 ngày
  - [ ] T021.04 [FE] Kết nối luồng yêu cầu xóa và khôi phục
- [ ] T022 [US1] Nối backend/src/modules/auth/controller.ts với frontend/src/features/auth/data/api.ts theo hợp đồng đã duyệt. Kiểm tra quyền, đường lỗi và điều hướng quay lại.
  - [ ] T022.01 [FE] Tích hợp Authentication với API thật
  - [ ] T022.02 [FE] Kiểm tra điều hướng theo trạng thái phiên
- [ ] T023 [US1] Kiểm tra SC-002, SC-006, SC-014, SC-015, SC-020, SC-024 theo quickstart.md. Ghi môi trường, kết quả thực tế và minh chứng tại docs/qa/US1.md. Khách xem tin mẫu, xác minh email, đăng nhập, đổi mật khẩu. Liên kết hết hạn bị từ chối. Thử khôi phục ngay trước và đúng hạn 30 ngày.
  - [ ] T023.01 [QA] Unit Test Authentication
  - [ ] T023.02 [QA] SC-015 thử trước và đúng hạn 24 giờ, 15 phút, dùng lại, sai mục đích và gửi lại
  - [ ] T023.03 [QA] Kiểm thử Guest và phân quyền
  - [ ] T023.04 [QA] Kiểm thử vòng đời tài khoản 30 ngày

**Điều kiện hoàn thành Phase 3** — Sau Phase 2, kiểm tra đăng ký email thường, xác minh, đăng nhập, đăng xuất và đặt lại mật khẩu. Không truy cập chéo. Kiểm tra hạn 30 ngày và quyền Restricted.
Song song — T018 và T019 sau khi thống nhất hợp đồng. Chỉ tích hợp sau khi cả hai hoàn tất.

## Giai đoạn 4. US2 — Đăng và quản lý tin (P1)
Phụ thuộc — US1. Kiểm tra độc lập với seed hoặc kho giả, xác nhận lại bằng dịch vụ thật khi tích hợp.
FE16 (P1) — CL-09, CL-11 / FR-002, FR-012, FR-013 / SC-007, SC-018 / PL-14, PL-22, PL-24
FE18 (P1) — CL-08, CL-12 / FR-003, FR-016, FR-018a / SC-009, SC-021 / PL-18, PL-46
FE19 (P1) — CL-12 / FR-003 / SC-021 / PL-12, PL-18
FE20 (P1) — CL-04, CL-12 / FR-003, FR-015 / SC-008, SC-021 / PL-18, PL-46
FE21 (P2) — CL-12 / FR-003, FR-018 / SC-021 / PL-18, PL-46
- [ ] T024 [US2] Định nghĩa upload, chi tiết quản lý của chủ tin, tạo, sửa, danh sách của tôi, đổi trạng thái và xóa mềm. Ghi tại specs/001-student-marketplace/contracts/openapi.json. Đối chiếu tiêu chí SC-002, SC-008, SC-009, SC-018, SC-021.
  - [ ] T024.01 [DOC] Product API Contract cho chủ tin, tham chiếu T030.04 cho dữ liệu công khai
  - [ ] T024.02 [DOC] Image Upload Contract
  - [ ] T024.03 [DOC] Product Lifecycle Contract
- [ ] T025 [P] [US2] Gắn ảnh Cloudinary đúng chủ, đăng ACTIVE sau xác nhận, xử lý Idempotency-Key, kiểm tra version và quyền mở lại theo BR-02–04. Thực hiện tại backend/src/modules/listings/service.ts và backend/src/modules/listings/repository.ts.
  - [ ] T025.01 [BE] Create Listing API
  - [ ] T025.02 [BE] Update Listing API
  - [ ] T025.03 [BE] Get My Listings API và GET /me/listings/{id}
  - [ ] T025.04 [BE] Delete Listing API
  - [ ] T025.05 [BE] Mark as Sold API
  - [ ] T025.06 [BE] Hide Listing API
  - [ ] T025.07 [BE] Restore Hidden Listing API
  - [ ] T025.08 [BE] Relist Sold Listing API
  - [ ] T025.09 [BE] Kiểm tra quyền sở hữu sản phẩm
  - [ ] T025.10 [BE] Chống đăng sản phẩm trùng khi retry
  - [ ] T025.11 [BE] Upload và quản lý ảnh Cloudinary
  - [ ] T025.12 [BE] Dọn ảnh không còn sử dụng
- [ ] T026 [P] [US2] Nối D01–D11 và G01–G09 theo Flow 01, 07, 14. Chặn ảnh thứ sáu, giữ thứ tự, nhập tay, xem trước và thử lại đúng mã. Tách ca sử dụng trong frontend/src/features/listings/domain/useCases.ts và màn hình trong frontend/src/features/listings/presentation/Screen.tsx. Dùng kho giả trước khi tích hợp.
  - [ ] T026.01 [FE] Kết nối biểu mẫu đăng tin
  - [ ] T026.02 [FE] Kết nối danh mục và tình trạng
  - [ ] T026.03 [FE] Kết nối khu vực giao dịch
  - [ ] T026.04 [FE] Validation biểu mẫu
  - [ ] T026.05 [FE] Kết nối xem trước tin đăng
  - [ ] T026.06 [FE] Kết nối danh sách tin của tôi
  - [ ] T026.07 [FE] Kết nối chỉnh sửa tin đăng
  - [ ] T026.08 [FE] Kết nối các hành động chuyển trạng thái
- [ ] T027 [US2] Kiểm tra JPEG, PNG, WebP trước nén, đổi bìa và thứ tự trong frontend/src/features/listings/data/photos.ts. Từ chối camera vẫn chọn được thư viện.
  - [ ] T027.01 [FE] Camera Permission
  - [ ] T027.02 [FE] Chọn ảnh từ thư viện
  - [ ] T027.03 [FE] Kiểm tra kích thước và định dạng
  - [ ] T027.04 [FE] Nén và xử lý chiều ảnh
  - [ ] T027.05 [FE] Sắp xếp và chọn ảnh bìa
  - [ ] T027.06 [FE] Xóa và thay thế ảnh
- [ ] T028 [US2] Nối backend/src/modules/listings/controller.ts với frontend/src/features/listings/data/api.ts theo hợp đồng đã duyệt. Kiểm tra quyền, đường lỗi và điều hướng quay lại.
  - [ ] T028.01 [FE] Tích hợp đăng tin với Backend
  - [ ] T028.02 [FE] Tích hợp quản lý sản phẩm
  - [ ] T028.03 [FE] Xử lý lỗi và gửi lại khi mất kết nối
- [ ] T029 [US2] Kiểm tra SC-002, SC-008, SC-009, SC-018, SC-021 theo quickstart.md. Ghi môi trường, kết quả thực tế và minh chứng tại docs/qa/US2.md. Thử 0, 1, 5, 6 ảnh, sai định dạng, đúng và vượt 5 MB trước nén. Sau mất phản hồi thử lại ba lần chỉ có một tin. Chủ tin không thể khôi phục REMOVED.
  - [ ] T029.01 [QA] Kiểm thử giới hạn ảnh
  - [ ] T029.02 [QA] Kiểm thử CRUD sản phẩm
  - [ ] T029.03 [QA] Kiểm thử quyền sở hữu
  - [ ] T029.04 [QA] Kiểm thử đăng trùng và mất mạng
  - [ ] T029.05 [QA] Kiểm thử vòng đời sản phẩm

**Điều kiện hoàn thành Phase 4** — Sau Phase 2 và US1, kiểm tra 1–5 ảnh, tối đa 5 MB mỗi ảnh trước nén. Tin hợp lệ chuyển ngay ACTIVE, không tạo trùng, chuyển trạng thái đúng quy tắc và chủ tin không tự mở lại REMOVED.
Song song — T025 và T026 sau khi thống nhất hợp đồng. Chỉ tích hợp sau khi cả hai hoàn tất.

## Giai đoạn 5. US3 — Tìm đồ phù hợp (P1)
Phụ thuộc — Nền tảng, dùng tin mẫu. Kiểm tra độc lập với seed hoặc kho giả, xác nhận lại bằng dịch vụ thật khi tích hợp.
FE08 (P1) — CL-05, CL-12 / FR-004, FR-020 / SC-003, SC-013 / PL-12, PL-13
FE09 (P1) — CL-03, CL-11 / FR-004a, FR-009b, FR-014 / SC-010, SC-020 / PL-12, PL-23, PL-27
FE10 (P1) — CL-09, CL-12 / FR-005, FR-015 / SC-008, SC-018 / PL-12, PL-18
FE11 (P1) — CL-06, CL-15 / FR-024, FR-026 / SC-016, SC-024 / PL-18
- [ ] T030 [US3] Chốt tham số lọc, sắp xếp, cursor, chi tiết công khai, danh mục và hồ sơ công khai. Ghi tại specs/001-student-marketplace/contracts/openapi.json. Đối chiếu tiêu chí SC-003, SC-008, SC-016, SC-020.
  - [ ] T030.01 [DOC] Hợp đồng API bảng tin
  - [ ] T030.02 [DOC] Hợp đồng tìm kiếm và bộ lọc
  - [ ] T030.03 [DOC] Hợp đồng danh mục
  - [ ] T030.04 [DOC] Hợp đồng chi tiết công khai, dùng chung với T024.01
  - [ ] T030.05 [DOC] Hợp đồng hồ sơ công khai người bán
- [ ] T031 [P] [US3] Chỉ trả ACTIVE của tài khoản công khai. Lọc độc lập trường và khu vực, dùng id phân xử khi trùng giá hoặc ngày. Thực hiện tại backend/src/modules/catalog/service.ts và backend/src/modules/catalog/repository.ts.
  - [ ] T031.01 [BE] Trả danh sách tin công khai
  - [ ] T031.02 [BE] Lấy danh mục
  - [ ] T031.03 [BE] Tìm theo tên sản phẩm
  - [ ] T031.04 [BE] Lọc danh mục
  - [ ] T031.05 [BE] Lọc khoảng giá
  - [ ] T031.06 [BE] Lọc tình trạng
  - [ ] T031.07 [BE] Lọc trường đại học
  - [ ] T031.08 [BE] Lọc khu vực giao dịch và GET /areas
  - [ ] T031.09 [BE] Sắp xếp theo giá và thời gian
  - [ ] T031.10 [BE] Phân trang bằng cursor
  - [ ] T031.11 [BE] Lấy chi tiết sản phẩm
  - [ ] T031.12 [BE] Lấy hồ sơ công khai người bán
  - [ ] T031.13 [BE] Lấy tin đang bán của người bán
- [ ] T032 [P] [US3] Nối B01–B08 và C01–C03 theo Flow 10, 13. Giữ bộ lọc, vị trí, lỗi tải thêm và danh sách trống. Chỉ tìm thủ công trong đợt này. Tách ca sử dụng trong frontend/src/features/catalog/domain/useCases.ts và màn hình trong frontend/src/features/catalog/presentation/Screen.tsx. Dùng kho giả trước khi tích hợp.
  - [ ] T032.01 [FE] Nối dữ liệu trang chủ
  - [ ] T032.02 [FE] Nối danh mục
  - [ ] T032.03 [FE] Trì hoãn tìm kiếm khi đang gõ bằng debounce
  - [ ] T032.04 [FE] Quản lý bộ lọc bằng Zustand
  - [ ] T032.05 [FE] Nối sắp xếp
  - [ ] T032.06 [FE] Tải thêm khi cuộn và làm mới
  - [ ] T032.07 [FE] Nối chi tiết sản phẩm
  - [ ] T032.08 [FE] Xem thư viện ảnh
  - [ ] T032.09 [FE] Nối hồ sơ người bán
  - [ ] T032.10 [FE] Khôi phục vị trí cuộn
  - [ ] T032.11 [FE] Theo data-model.md, lưu tối đa 20 từ khóa cục bộ theo SearchHistory.accountId, SearchHistory.query và SearchHistory.searchedAt. Cho phép xóa
- [ ] T033 [US3] Nối backend/src/modules/catalog/controller.ts với frontend/src/features/catalog/data/api.ts theo hợp đồng đã duyệt. Kiểm tra quyền, đường lỗi và điều hướng quay lại.
  - [ ] T033.01 [FE] Tích hợp TanStack Query
  - [ ] T033.02 [FE] Xử lý tải, trống, lỗi và thử lại
  - [ ] T033.03 [FE] Tối ưu FlatList và memo hóa thẻ
  - [ ] T033.04 [FE] Tối ưu tải và cache ảnh
  - [ ] T033.05 [FE] Xử lý tin không còn khả dụng
- [ ] T034 [US3] Kiểm tra SC-003, SC-008, SC-016, SC-020 theo quickstart.md. Ghi môi trường, kết quả thực tế và minh chứng tại docs/qa/tv1-phase456.md. Lọc 30 tin mẫu không trùng khi tải thêm. VKU và khu vực X chỉ trả tin A trong bộ ba SC-020. Quay từ chi tiết giữ bộ lọc.
  - [ ] T034.01 [QA] Thử tìm theo từ khóa, xóa lịch sử và chuyển tài khoản
  - [ ] T034.02 [QA] Thử tổ hợp bộ lọc
  - [ ] T034.03 [QA] Phân trang không trùng
  - [ ] T034.04 [QA] Quay lại giữ bộ lọc
  - [ ] T034.05 [QA] Thử quyền xem tin và hồ sơ
  - [ ] T034.06 [QA] Đo hiệu năng danh sách
Song song — T031 và T032 sau khi thống nhất hợp đồng. Chỉ tích hợp sau khi cả hai hoàn tất.


**Nghiệm thu** — Chỉ trả tin ACTIVE của tài khoản công khai. Thử 30 tin, không trùng trang, giữ vị trí và bộ lọc. Tách trường và khu vực, không yêu cầu GPS. Kiểm tra lịch sử theo TK-02 và hiệu năng SC-006.

## Giai đoạn 6. US4 — Lưu yêu thích khi mất mạng (P1)
Phụ thuộc — US1, US3. Kiểm tra độc lập với seed hoặc kho giả, xác nhận lại bằng dịch vụ thật khi tích hợp.
FE12 (P1) — CL-02, CL-08 / FR-006, FR-007, FR-016 / SC-004, SC-009 / PL-22, PL-23, PL-46
FE13 (P2) — CL-01, CL-10 / FR-006, FR-007 / SC-004, SC-019 / PL-22, PL-23
- [ ] T035 [US4] Chốt PUT yêu thích và đọc thay đổi theo revision, gồm dấu xóa. Gửi baseVersion dưới tên version. Tách version của từng mục khỏi revision của tài khoản. Ghi tại specs/001-student-marketplace/contracts/openapi.json. Đối chiếu tiêu chí SC-004, SC-009, SC-019.
  - [ ] T035.01 [DOC] Hợp đồng yêu thích
  - [ ] T035.02 [DOC] Hợp đồng đồng bộ
  - [ ] T035.03 [DOC] Hợp đồng xử lý xung đột
- [ ] T036 [P] [US4] Tra operationId trước version, trả lại kết quả cũ khi gửi lặp. Với xung đột trả 409 và phiên bản mới. Thực hiện tại backend/src/modules/favorites/service.ts và backend/src/modules/favorites/repository.ts.
  - [ ] T036.01 [BE] Lấy danh sách yêu thích
  - [ ] T036.02 [BE] PUT present=true để thêm
  - [ ] T036.03 [BE] PUT present=false để bỏ
  - [ ] T036.04 [BE] Lấy thay đổi theo revision
  - [ ] T036.05 [BE] Chống trùng operationId
  - [ ] T036.06 [BE] So version và trả xung đột
  - [ ] T036.07 [BE] Lưu dấu xóa
  - [ ] T036.08 [BE] Kiểm tra chủ danh sách
- [ ] T037 [P] [US4] Nối E01–E03, J01–J09 theo Flow 12. Lưu tin đã xem, ghi yêu thích cùng Outbox, thử lại đúng thứ tự khi mở lại hoặc có mạng. Tách ca sử dụng trong frontend/src/features/favorites/domain/useCases.ts và màn hình trong frontend/src/features/favorites/presentation/Screen.tsx. Dùng kho giả trước khi tích hợp.
  - [ ] T037.01 [FE] Nối danh sách yêu thích
  - [ ] T037.02 [FE] Nối thêm và bỏ yêu thích
  - [ ] T037.03 [FE] Cập nhật lạc quan kèm trạng thái chờ
  - [ ] T037.04 [FE] Nối danh sách đã xem
  - [ ] T037.05 [FE] Đọc chi tiết từ cache và tìm cục bộ
  - [ ] T037.06 [FE] Hiển thị chờ đồng bộ
  - [ ] T037.07 [FE] Hiển thị lỗi và thử lại
- [ ] T038 [US4] Ghi và chạy lại hàng đợi trong frontend/src/features/favorites/data/sqlite.ts và frontend/src/features/favorites/data/lifecycle.ts theo data-model.md. Lưu Viewed.accountId, Viewed.listingId, Viewed.snapshot và Viewed.seenAt. Khóa Outbox.accountId + Outbox.sequence, giữ Outbox.operationId khi thử lại, cập nhật Outbox.state và FavoriteCache sau xác nhận.
  - [ ] T038.01 [FE] Tạo bảng Viewed trong SQLite
  - [ ] T038.02 [FE] Tạo FavoriteCache theo data-model.md, lưu version và serverRevision
  - [ ] T038.03 [FE] Tạo Outbox theo data-model.md với Outbox.listingId, Outbox.present, Outbox.createdAt, baseVersion, retryCount, nextRetryAt và lastError
  - [ ] T038.04 [FE] Lưu bản sao tin đã xem
  - [ ] T038.05 [FE] Cache ảnh cần thiết
  - [ ] T038.06 [FE] Tạo operationId và thứ tự
  - [ ] T038.07 [FE] Ghi dữ liệu và hàng đợi cùng giao dịch
  - [ ] T038.08 [FE] Theo dõi mạng qua T014.06
  - [ ] T038.09 [FE] Đồng bộ khi có mạng
  - [ ] T038.10 [FE] Tiếp tục khi mở lại
  - [ ] T038.11 [FE] Thử lại với khoảng chờ tăng dần
  - [ ] T038.12 [FE] Xử lý xung đột version
  - [ ] T038.13 [FE] Tách theo tài khoản
  - [ ] T038.14 [FE] Dọn tin đã xem sau 30 ngày kể từ lần xem cuối, cache ảnh tối đa 200 MB, dọn ảnh ít dùng trước. Giữ yêu thích, ảnh nháp và hàng chờ
- [ ] T039 [US4] Nối backend/src/modules/favorites/controller.ts với frontend/src/features/favorites/data/api.ts theo hợp đồng đã duyệt. Kiểm tra quyền, đường lỗi và điều hướng quay lại.
  - [ ] T039.01 [FE] Kết nối kho cục bộ và kho từ xa
  - [ ] T039.02 [FE] Đồng bộ SQLite với TanStack Query
  - [ ] T039.03 [FE] Áp dụng xác nhận máy chủ
  - [ ] T039.04 [FE] Xử lý tin đã xóa hoặc bị gỡ
- [ ] T040 [US4] Kiểm tra SC-004, SC-009, SC-019 theo quickstart.md. Ghi môi trường, kết quả thực tế và minh chứng tại docs/qa/tv2-offline-sync.md. Hai máy chạy ba chu kỳ offline với 10 tin đã xem. Thêm, bỏ, thêm rồi đổi phiên. Sau khi có mạng hai máy thống nhất trong 60 giây, không lẫn tài khoản.
  - [ ] T040.01 [QA] Thử đọc offline
  - [ ] T040.02 [QA] Thêm và bỏ offline
  - [ ] T040.03 [QA] Đóng và mở lại
  - [ ] T040.04 [QA] Mất phản hồi sau khi đã ghi
  - [ ] T040.05 [QA] Đồng bộ hai thiết bị
  - [ ] T040.06 [QA] Chuyển tài khoản
  - [ ] T040.07 [QA] Xung đột và thử lại
Song song — T036 và T037 sau khi thống nhất hợp đồng. Chỉ tích hợp sau khi cả hai hoàn tất.


**Đồng bộ** — PENDING_SYNC → SYNCING → SYNCED. RETRY_PENDING khi lỗi tạm thời, CONFLICT khi lệch phiên bản, FAILED khi cần xử lý. Chỉ yêu thích tự gửi. Không tự đăng nháp hoặc gửi chat. Giữ mã thao tác khi gửi lại và bảo toàn dấu xóa.

## Giai đoạn 7. US5 — Liên hệ người bán (P1)
Phụ thuộc — US1, US3. Kiểm tra độc lập với seed hoặc kho giả, xác nhận lại bằng dịch vụ thật khi tích hợp.
FE14 (P1) — CL-04, CL-13 / FR-008, FR-008a / SC-001, SC-022 / PL-18, PL-19
FE22 (P1) — CL-07, CL-08, CL-13 / FR-008, FR-025, FR-025a / SC-016a, SC-022 / PL-19, PL-21, PL-47
FE23 (P2) — CL-07, CL-14 / FR-024, FR-025a / SC-016a, SC-023 / PL-20, PL-47
- [ ] T041 [US5] Mô tả danh sách, lịch sử, ảnh, ẩn, đánh dấu đã đọc, thiết bị push và thông báo. Ghi sự kiện theo PL-47A. Ghi tại specs/001-student-marketplace/contracts/openapi.json. Đối chiếu tiêu chí SC-001, SC-016, SC-016a, SC-022.
  - [ ] T041.01 [DOC] POST /conversations nhận listingId, trả conversationId của hội thoại mới hoặc đã có. GET và POST /conversations/{id}/messages dùng id này. Đánh dấu đọc và ẩn một phía qua PATCH /conversations/{id}/read và /hide. Áp dụng BR-07. Trong dữ liệu nội bộ, conversationId tương ứng Chat.id.
  - [ ] T041.02 [DOC] Hợp đồng tin nhắn
  - [ ] T041.03 [DOC] Hợp đồng sự kiện Socket.IO
  - [ ] T041.04 [DOC] Hợp đồng thông báo
  - [ ] T041.05 [DOC] Hợp đồng thiết bị push
- [ ] T042 [P] [US5] Tái sử dụng hội thoại theo tin, kiểm tra thành viên, lưu trước khi phát Socket.IO. Bảo đảm mỗi sự kiện chỉ tăng số chưa đọc một lần. Không tạo đơn. Thực hiện tại backend/src/modules/chat/service.ts và backend/src/modules/chat/repository.ts.
  - [ ] T042.01 [BE] Tạo hoặc dùng lại hội thoại
  - [ ] T042.02 [BE] Lấy danh sách hội thoại
  - [ ] T042.03 [BE] Lấy lịch sử
  - [ ] T042.04 [BE] Phân trang tin nhắn
  - [ ] T042.05 [BE] Gửi văn bản
  - [ ] T042.06 [BE] Gửi từng ảnh qua T013.09 cho thành viên hội thoại. JPEG, PNG, WebP, tối đa 5 MB trước nén
  - [ ] T042.07 [BE] Kiểm tra thành viên
  - [ ] T042.08 [BE] Áp dụng chính sách T049.02 khi gửi
  - [ ] T042.09 [BE] Chống trùng tin nhắn
  - [ ] T042.10 [BE] Đánh dấu đã đọc
  - [ ] T042.11 [BE] Đếm chưa đọc
  - [ ] T042.12 [BE] Ẩn hội thoại một phía
- [ ] T043 [P] [US5] Nối F01–F05 và H01–H04 theo Flow 03, 04, 11. Hủy ảnh giữ bản soạn. Chỉ gửi lại thủ công. Mở push đúng phiên. Tách ca sử dụng trong frontend/src/features/chat/domain/useCases.ts và màn hình trong frontend/src/features/chat/presentation/Screen.tsx. Dùng kho giả trước khi tích hợp.
  - [ ] T043.01 [FE] Nối danh sách chat
  - [ ] T043.02 [FE] Nối chi tiết chat
  - [ ] T043.03 [FE] Soạn và gửi chữ
  - [ ] T043.04 [FE] Chọn một ảnh, kiểm tra 5 MB trước nén, xem trước, hủy hoặc nén và gửi
  - [ ] T043.05 [FE] Hiển thị trạng thái gửi
  - [ ] T043.06 [FE] Giữ nội dung đang soạn
  - [ ] T043.07 [FE] Gửi lại thủ công
  - [ ] T043.08 [FE] Xử lý chat chỉ đọc
  - [ ] T043.09 [FE] Ẩn hội thoại
  - [ ] T043.10 [FE] Hiển thị số chưa đọc
- [ ] T044 [US5] Định nghĩa message.created và notification.created trong backend/src/modules/chat/delivery.ts. Theo data-model.md, đặt Notification.type, Notification.targetId và Notification.readAt. Chỉ phát sau commit cho đúng người, tải bù khi nối lại.
  - [ ] T044.01 [BE] Khởi tạo Socket.IO server
  - [ ] T044.02 [BE] Xác thực kết nối
  - [ ] T044.03 [BE] Quản lý kết nối theo tài khoản và hội thoại
  - [ ] T044.04 [BE] Phát tin nhắn mới
  - [ ] T044.05 [BE] Phát thay đổi số chưa đọc
  - [ ] T044.06 [BE] Phát thông báo do T045 tạo
  - [ ] T044.07 [FE] Khởi tạo socket client
  - [ ] T044.08 [FE] Kết nối lại và tải bù
  - [ ] T044.09 [FE] Loại sự kiện trùng
  - [ ] T044.10 [FE] Ngắt kết nối khi đăng xuất
- [ ] T045 [US5] Lưu thiết bị theo phiên và hủy liên kết khi đăng xuất tại backend/src/modules/notifications/devices.ts. Tách thông báo trong ứng dụng khỏi lỗi Expo Push.
  - [ ] T045.01 [BE] Tạo dịch vụ lưu thông báo
  - [ ] T045.02 [BE] GET /notifications/unread-count và lấy danh sách
  - [ ] T045.03 [BE] Lọc chưa đọc
  - [ ] T045.04 [BE] Đánh dấu đã đọc
  - [ ] T045.05 [BE] Đánh dấu tất cả đã đọc
  - [ ] T045.06 [BE] Đăng ký nhiều PushDevice theo tài khoản và phiên đã cấp quyền
  - [ ] T045.07 [BE] Hủy liên kết thiết bị
  - [ ] T045.08 [BE] Tích hợp Expo Push
  - [ ] T045.09 [BE] Xử lý thiết bị không còn nhận push
  - [ ] T045.10 [FE] Xin quyền thông báo
  - [ ] T045.11 [FE] Đăng ký Expo Push Token
  - [ ] T045.12 [FE] Nối danh sách thông báo
  - [ ] T045.13 [FE] Nối bộ lọc
  - [ ] T045.14 [FE] Xử lý sự kiện nhận
  - [ ] T045.15 [FE] Mở đúng màn đích theo phiên
- [ ] T046 [US5] Nối backend/src/modules/chat/controller.ts với frontend/src/features/chat/data/api.ts theo hợp đồng đã duyệt. Kiểm tra quyền, đường lỗi và điều hướng quay lại.
  - [ ] T046.01 [FE] Tích hợp REST và Socket.IO
  - [ ] T046.02 [FE] Đồng bộ chat với thông báo
  - [ ] T046.03 [FE] Đối soát số chưa đọc
  - [ ] T046.04 [FE] Kiểm tra khi ứng dụng chạy nền và đang mở
- [ ] T047 [US5] Kiểm tra SC-001, SC-016, SC-016a, SC-022 theo quickstart.md. Ghi môi trường, kết quả thực tế và minh chứng tại docs/qa/tv2-communication.md. Hai người liên hệ hai lần cùng tin chỉ có một chat. Gửi chữ và ảnh tăng hai chưa đọc. Ẩn ở một bên, bên kia vẫn đọc được. Từ chối push vẫn xem H01.
  - [ ] T047.01 [QA] Chat hai tài khoản
  - [ ] T047.02 [QA] Thử một ảnh hợp lệ, nhiều ảnh, quá 5 MB, hủy và truy cập ngoài hội thoại
  - [ ] T047.03 [QA] Kết nối lại
  - [ ] T047.04 [QA] Tin nhắn trùng
  - [ ] T047.05 [QA] Quyền truy cập chat
  - [ ] T047.06 [QA] Ẩn hội thoại
  - [ ] T047.07 [QA] Thông báo trong ứng dụng
  - [ ] T047.08 [QA] Thông báo đẩy
  - [ ] T047.09 [QA] Từ chối quyền thông báo
  - [ ] T047.10 [QA] Đăng xuất và đổi tài khoản trên một máy, máy thứ hai vẫn nhận đúng thông báo
Song song — T042 và T043 sau khi thống nhất hợp đồng. Chỉ tích hợp sau khi cả hai hoàn tất.


**Sự kiện** — message.created, message.read, conversation.updated, unread.updated, notification.created, notification.read, listing.status.changed, account.status.changed. T045 tạo thông báo, T044 chuyển sự kiện. Chỉ phát cho đúng người nhận sau commit. Tin nhắn mở F02, gỡ tin mở G01, kết quả báo cáo mở H03, hạn chế hoặc khôi phục mở H03 hoặc I01. Không tạo đơn hay giữ chỗ từ chat.

## Giai đoạn 8. US8 — Tránh liên hệ nhầm tin vừa ngừng bán (P1)
Phụ thuộc — T048 và T049.01–02 chỉ cần nền tảng, làm trước tích hợp US2 và US5. Phần còn lại chờ US2 và US5. Kiểm tra độc lập với seed hoặc kho giả, xác nhận lại bằng dịch vụ thật khi tích hợp.
FE10 (P1) — CL-09, CL-12 / FR-005, FR-015 / SC-008, SC-018 / PL-12, PL-18
FE14 (P1) — CL-04, CL-13 / FR-008, FR-008a / SC-001, SC-022 / PL-18, PL-19
FE20 (P1) — CL-04, CL-12 / FR-003, FR-015 / SC-008, SC-021 / PL-18, PL-46
FE22 (P1) — CL-07, CL-08, CL-13 / FR-008, FR-025, FR-025a / SC-016a, SC-022 / PL-19, PL-21, PL-47
- [ ] T048 [US8] Quy định mã lỗi và phản hồi cho màn cũ, quyền tạo hoặc gửi tiếp theo BR-07. Ghi tại specs/001-student-marketplace/contracts/openapi.json. Đối chiếu tiêu chí SC-008, SC-017, SC-021, SC-022.
  - [ ] T048.01 [DOC] Chuẩn hóa chuyển trạng thái tin
  - [ ] T048.02 [DOC] Quyền tạo và gửi chat
  - [ ] T048.03 [DOC] Mã lỗi xung đột
- [ ] T049 [P] [US8] Áp dụng cùng chính sách tại thời điểm ghi tin, tạo chat và gửi ảnh hoặc chữ. Chặn tự nhắn, Restricted và mở lại trái quyền. Thực hiện tại backend/src/modules/availability/service.ts và backend/src/modules/availability/repository.ts.
  - [ ] T049.01 [BE] Xây dựng chính sách quyền tin đăng
  - [ ] T049.02 [BE] Xây dựng chính sách quyền hội thoại dùng chung
  - [ ] T049.03 [BE] Kiểm tra trạng thái khi ghi
  - [ ] T049.04 [BE] So phiên bản tin
  - [ ] T049.05 [BE] Kiểm tra trạng thái tài khoản
  - [ ] T049.06 [BE] Xử lý giao dịch đồng thời
  - [ ] T049.07 [BE] Chặn khôi phục trái quyền
- [ ] T050 [P] [US8] Tách C06, C07, F02o, F02p và trạng thái chỉ đọc trong Flow 03. Giữ danh sách khi quay lại và tải lại bản hiện hành sau 409. Tách ca sử dụng trong frontend/src/features/availability/domain/useCases.ts và màn hình trong frontend/src/features/availability/presentation/Screen.tsx. Dùng kho giả trước khi tích hợp.
  - [ ] T050.01 [FE] Xử lý tin đã bán
  - [ ] T050.02 [FE] Tin tự ẩn
  - [ ] T050.03 [FE] Tin bị gỡ
  - [ ] T050.04 [FE] Tin đã xóa
  - [ ] T050.05 [FE] Tài khoản Restricted
  - [ ] T050.06 [FE] Xử lý HTTP 409
- [ ] T051 [US8] Áp dụng chính sách chung tại backend/src/modules/listings/service.ts và backend/src/modules/chat/service.ts, phản ánh trạng thái qua frontend/src/features/availability/data/api.ts. Kiểm tra quyền, đường lỗi và điều hướng quay lại.
  - [ ] T051.01 [BE] Tích hợp policy vào Listing Service
  - [ ] T051.02 [BE] Tích hợp policy vào Chat Service và kiểm tra các điểm gọi T042.08
  - [ ] T051.03 [FE] Làm mới tin khi trạng thái đổi
  - [ ] T051.04 [FE] Khôi phục bộ lọc và màn nguồn
- [ ] T052 [US8] Kiểm tra SC-008, SC-017, SC-021, SC-022 theo quickstart.md. Ghi môi trường, kết quả thực tế và minh chứng tại docs/qa/F04-09.md. Hai thiết bị mở cùng tin. Thử tạo mới ba lần mỗi trạng thái SOLD, HIDDEN, REMOVED, DELETED. Chat cũ chỉ gửi được ở hai trạng thái đầu và ACTIVE nếu tài khoản có quyền.
  - [ ] T052.01 [QA] Hai thiết bị sửa cùng tin
  - [ ] T052.02 [QA] Liên hệ từ màn cũ
  - [ ] T052.03 [QA] Quyền chat theo trạng thái
  - [ ] T052.04 [QA] Hạn chế và khôi phục
  - [ ] T052.05 [QA] Không phục hồi tin đã xóa
Song song — T049 và T050 sau khi thống nhất hợp đồng. Chỉ tích hợp sau khi cả hai hoàn tất.


**Ma trận quyền** — Chủ tin chuyển ACTIVE sang SOLD, HIDDEN hoặc DELETED. SOLD và HIDDEN được mở bán lại hoặc xóa. REMOVED chỉ Admin khôi phục về trạng thái trước khi gỡ. DELETED không khôi phục. Chỉ ACTIVE tạo chat mới. REMOVED và DELETED chỉ đọc lịch sử cũ. Restricted chỉ đọc chat của mình. Pending Delete không truy cập chat.

## Giai đoạn 9. US7 — Tiếp tục soạn tin ở nơi mất sóng (P2)
Phụ thuộc — US2. Kiểm tra độc lập với seed hoặc kho giả, xác nhận lại bằng dịch vụ thật khi tích hợp.
FE16 (P1) — CL-09, CL-11 / FR-002, FR-012, FR-013 / SC-007, SC-018 / PL-14, PL-22, PL-24
FE18 (P1) — CL-08, CL-12 / FR-003, FR-016, FR-018a / SC-009, SC-021 / PL-18, PL-46
- [ ] T053 [US7] Chốt hợp đồng kho nháp cục bộ theo tài khoản, phiên bản trường và đường dẫn ảnh bền. Không thêm API tự đăng. Ghi tại frontend/src/features/drafts/domain/DraftRepository.ts. Đối chiếu tiêu chí SC-007, SC-018.
  - [ ] T053.01 [FE] Định nghĩa thực thể Draft
  - [ ] T053.02 [FE] Định nghĩa giao diện kho nháp
  - [ ] T053.03 [FE] Một tài khoản được lưu nhiều nháp SQLite, mỗi nháp có id riêng. Bảng drafts tách các cột id, account_id, title, description, price_vnd, category_id, condition, area, photo_paths, cover_index, created_at, updated_at và schema_version. photo_paths chứa JSON tối đa 5 đường dẫn bền theo thứ tự. cover_index phải trỏ tới ảnh có sẵn hoặc để trống. updated_at là lần lưu thành công gần nhất. Chỉ yêu cầu nhập đủ khi xác nhận đăng.
  - [ ] T053.04 [DOC] Quy định vòng đời nháp
- [ ] T054 [P] [US7] Sao chép ảnh vào vùng lưu bền, ghi trường chưa hoàn chỉnh và bìa, dọn tệp khi bỏ nháp. Chỉ báo đã lưu sau khi ghi thành công. Thực hiện tại frontend/src/features/drafts/data/SQLiteDraftRepository.ts.
  - [ ] T054.01 [FE] Lưu biểu mẫu vào SQLite
  - [ ] T054.02 [FE] Lưu ảnh vào thư mục bền
  - [ ] T054.03 [FE] Lưu thứ tự và bìa
  - [ ] T054.04 [FE] Cập nhật nháp
  - [ ] T054.05 [FE] Xóa nháp và tệp liên quan
  - [ ] T054.06 [FE] Tách theo tài khoản
  - [ ] T054.07 [FE] Xử lý đầy bộ nhớ và thiếu ảnh
- [ ] T055 [P] [US7] Nối D01j, D01k, J05e và D-O09 theo Flow 12. Cho tiếp tục nhập khi mất mạng, xử lý đầy bộ nhớ và từ chối camera. Tách ca sử dụng trong frontend/src/features/drafts/domain/useCases.ts và màn hình trong frontend/src/features/drafts/presentation/Screen.tsx. Dùng kho giả trước khi tích hợp.
  - [ ] T055.01 [FE] Nối trạng thái đang lưu
  - [ ] T055.02 [FE] Nối trạng thái đã lưu
  - [ ] T055.03 [FE] Nối lỗi lưu
  - [ ] T055.04 [FE] Nối danh sách nháp
  - [ ] T055.05 [FE] Nối khôi phục
  - [ ] T055.06 [FE] Nối xác nhận hủy
- [ ] T056 [US7] Nối tự lưu, phục hồi và hủy nháp trong frontend/src/features/drafts/data/restore.ts theo data-model.md. Tách Draft.accountId, Draft.id, Draft.title, Draft.description, Draft.priceVnd, Draft.categoryId, Draft.condition, Draft.area, Draft.photoPaths, Draft.coverIndex, Draft.createdAt, Draft.updatedAt và Draft.schemaVersion.
  - [ ] T056.01 [FE] Tự lưu khi thay đổi
  - [ ] T056.02 [FE] Lưu khi chuyển nền
  - [ ] T056.03 [FE] Khôi phục khi mở lại
  - [ ] T056.04 [FE] Kiểm tra dữ liệu trước khôi phục
  - [ ] T056.05 [FE] Giữ nháp khi đăng lỗi
  - [ ] T056.06 [FE] Dọn nháp sau xác nhận đăng thành công
  - [ ] T056.07 [FE] Xử lý nháp khi yêu cầu xóa tài khoản
- [ ] T057 [US7] Kiểm tra SC-007, SC-018 theo quickstart.md. Ghi môi trường, kết quả thực tế và minh chứng tại docs/qa/F04-09.md. Đóng rồi mở lại năm lần sau báo lưu, đủ trường, bìa và thứ tự ảnh. Đổi tài khoản không thấy nháp. Mạng trở lại không tự đăng.
  - [ ] T057.01 [QA] Mất mạng khi nhập liệu
  - [ ] T057.02 [QA] Đóng ứng dụng đột ngột
  - [ ] T057.03 [QA] Khôi phục đầy đủ ảnh
  - [ ] T057.04 [QA] Hết dung lượng
  - [ ] T057.05 [QA] Sửa, xóa và khôi phục độc lập hai nháp rồi đổi tài khoản
  - [ ] T057.06 [QA] Đăng lỗi và thử lại
  - [ ] T057.07 [QA] Không tự đăng khi có mạng
Song song — T054 và T055 sau khi thống nhất hợp đồng. Chỉ tích hợp sau khi cả hai hoàn tất.


**Kho nháp** — id, accountId, title, description, priceVnd, categoryId, condition, area, photoPaths, coverIndex, createdAt, updatedAt, schemaVersion. Cho phép thiếu trường khi soạn. Kiểm tra đủ thông tin khi đăng. Không dọn nháp nếu đăng lỗi.

## Giai đoạn 10. US6 và US3 — ML Kit và Gemini trực tuyến
Phụ thuộc — Sau US2, dùng ảnh thật và bản dựng di động có mô hình đóng gói. ML Kit độc lập với Gemini. Nhánh online dùng hợp đồng T058 và Catalog US3.
FE09 (P1) — CL-03, CL-11 / FR-004a, FR-009b, FR-014 / SC-010, SC-020 / PL-12, PL-23, PL-27
FE17 (P2) — CL-03, CL-09 / FR-009, FR-009a / SC-005, SC-011 / PL-24, PL-25, PL-26
- [ ] T058 [US6] Chốt phạm vi và hợp đồng Gemini cho US3 và US6. CL-AI-01–18, FR-009a–f, BR-06.
  - [ ] T058.01 [DOC] Chốt phạm vi Gemini và ML Kit — Tách 5 tác vụ online khỏi SC-005, giữ tìm thủ công · specs/001-student-marketplace/spec.md
  - [ ] T058.02 [DOC] Chốt quyền và quyền riêng tư — Đối chiếu vai trò, đồng ý từng ảnh và xóa phiên · specs/001-student-marketplace/plan.md
  - [ ] T058.03 [BE] Chuẩn hóa DTO AI — Kiểm tra đủ trường, enum, giới hạn và ví dụ · specs/001-student-marketplace/data-model.md, specs/001-student-marketplace/contracts/shared/components.json
  - [ ] T058.04 [BE] Đặc tả tìm kiếm — Phân biệt dưới, tối đa, school và area · specs/001-student-marketplace/contracts/modules/core/ai.json
  - [ ] T058.05 [BE] Đặc tả tư vấn — Tối đa 5 tin, lý do và trường thiếu · specs/001-student-marketplace/contracts/modules/core/ai.json
  - [ ] T058.06 [BE] Đặc tả so sánh — Chỉ 2–3 mã khác nhau và ACTIVE · specs/001-student-marketplace/contracts/modules/core/ai.json
  - [ ] T058.07 [BE] Đặc tả phân tích ảnh — Từ chối thiếu đồng ý hoặc nhiều ảnh · specs/001-student-marketplace/contracts/modules/core/ai.json
  - [ ] T058.08 [BE] Đặc tả quota — Lượt còn lại đúng tài khoản và giờ reset · specs/001-student-marketplace/contracts/modules/core/ai.json
  - [ ] T058.09 [BE] Chuẩn hóa lỗi — Đủ 400,401,403,404,413,422,429,502,503,504 theo endpoint · specs/001-student-marketplace/contracts/modules/core/ai.json
  - [ ] T058.10 [BE] Quy định timeout và fallback — 15 giây cho cả yêu cầu, không tự retry · specs/001-student-marketplace/contracts/modules/core/ai.json
  - [ ] T058.11 [BE] Ghép OpenAPI và kiểm tra schema — Đủ 72 ID duy nhất, tham chiếu nội bộ và ánh xạ hai chiều · Cập nhật kiểm tra số lượng trong assignments/check.cjs và contracts/build.cjs sau duyệt code, giữ kiểm tra trùng và phụ thuộc. · specs/001-student-marketplace/contracts/openapi.json, specs/001-student-marketplace/contracts/build.cjs, specs/001-student-marketplace/assignments/check.cjs
  - [ ] T058.12 [QA] Kiểm thử hồi quy hợp đồng — Mẫu hợp lệ qua và mẫu sai bị từ chối, 67 API nền giữ nguyên · specs/001-student-marketplace/contracts/tests/ai.test.cjs
- [ ] T059 [P] [US6] Tích hợp ML Kit Image Labeling kèm mô hình trên máy trong frontend/src/features/ai/data/imageLabeling.ts. Ánh xạ nhãn tới danh mục còn hoạt động. Ghi nguồn, phiên bản, giấy phép và chuẩn hóa ảnh. Không gọi mạng.
  - [ ] T059.01 [FE] Kiểm tra tương thích ML Kit với Expo và native build
  - [ ] T059.02 [FE] Tích hợp mô hình Image Labeling đóng gói trên máy
  - [ ] T059.03 [FE] Chuẩn hóa ảnh đầu vào
  - [ ] T059.04 [FE] Xây dựng Image Classification Adapter
  - [ ] T059.05 [FE] Ánh xạ nhãn sang danh mục đang hoạt động từ bản lưu cục bộ
  - [ ] T059.06 [FE] Bỏ gợi ý khi độ tin cậy thấp, cho chọn thủ công
  - [ ] T059.07 [DOC] Ghi nguồn, phiên bản, giấy phép và thông tin mô hình
- [ ] T060 [P] [US6] Nối ảnh bìa với FE17 trong frontend/src/features/ai/domain/useCases.ts và frontend/src/features/ai/presentation/Screen.tsx. Cho chấp nhận, bỏ qua hoặc sửa, không ghi đè lựa chọn. Không có nhãn phù hợp thì chọn tay.
  - [ ] T060.01 [FE] Kết nối nhận diện với ảnh bìa
  - [ ] T060.02 [FE] Hiển thị danh mục gợi ý
  - [ ] T060.03 [FE] Cho phép xác nhận, sửa hoặc bỏ qua
  - [ ] T060.04 [FE] Bảo toàn danh mục đã chọn khi kết quả trả về muộn hoặc đổi ảnh
- [ ] T061 [US6] Tích hợp và nghiệm thu Gemini qua Express cho US3 và US6. Sau T058, áp dụng PL-25A–29A và PL-AI-01–06. SC-010, SC-011, SC-019, SC-020, SC-AI-01–12.
  - [ ] T061.01 [BE] Cài SDK @google/genai — Build backend với lockfile, FE không chứa SDK · backend/package.json, backend/package-lock.json
  - [ ] T061.02 [BE] Kiểm tra biến môi trường — Chặn bật khi thiếu khóa, model hoặc trần provider · backend/src/modules/ai/config.ts
  - [ ] T061.03 [BE] Khởi tạo Gemini Client — Chỉ server gọi model đã chốt, test bằng provider giả · backend/src/modules/ai/geminiClient.ts
  - [ ] T061.04 [BE] Cờ bật AI theo môi trường — Tắt thì không gọi provider, nghiệp vụ thường còn dùng được · backend/src/modules/ai/config.ts
  - [ ] T061.05 [BE] Giới hạn thời gian và hủy yêu cầu — Hủy cả chuỗi ở 15 giây, không retry tự động · backend/src/modules/ai/timeout.ts
  - [ ] T061.06 [BE] Structured Outputs với Zod — Loại trường lạ và ID sai trước khi dùng · backend/src/modules/ai/schemas.ts
  - [ ] T061.07 [BE] Tách prompt và dữ liệu — Không gửi hồ sơ, chat, bí mật hay chạy lệnh từ tin · backend/src/modules/ai/prompts.ts
  - [ ] T061.08 [DB] Thiết kế schema quota — Kiểm tra khóa ghép, FK và bộ đếm không âm · data-model.md#AiDailyUsage.accountId, data-model.md#AiDailyUsage.usageDate, data-model.md#AiDailyUsage.requestCount, data-model.md#AiDailyUsage.providerCallCount, data-model.md#AiDailyUsage.updatedAt · backend/prisma/schema.prisma
  - [ ] T061.09 [DB] Migration 017 và RLS — Thử nâng cấp, cách ly và rollback local, xin duyệt riêng Staging · backend/prisma/migrations/017 (dự kiến)
  - [ ] T061.10 [BE] Giới hạn lượt tài khoản — Đồng thời không vượt 20 và reset đúng ngày · backend/src/modules/ai/quota.ts
  - [ ] T061.11 [BE] Giới hạn lượt provider — Kiểm tra tổng nguyên tử cả khi gọi lần hai · backend/src/modules/ai/quota.ts
  - [ ] T061.12 [BE] Đọc lượt còn lại — Đúng chủ tài khoản, GET không trừ lượt · backend/src/modules/ai/controller.ts
  - [ ] T061.13 [BE] Phân tích ý định tiếng Việt — Chuẩn hóa từ khóa và điều kiện theo bộ mẫu · backend/src/modules/ai/intent.ts
  - [ ] T061.14 [BE] Chuẩn hóa giá VND — Tách nhỏ hơn và nhỏ hơn hoặc bằng, 200k–500k · backend/src/modules/ai/price.ts
  - [ ] T061.15 [BE] Ánh xạ danh mục, trường và khu vực — Không suy ra vị trí từ trường, thử SC-020 · backend/src/modules/ai/filters.ts
  - [ ] T061.16 [BE] Tích hợp Catalog Service — Chỉ ACTIVE, kết quả rỗng hợp lệ và không tạo SQL từ prompt · backend/src/modules/ai/catalog.ts
  - [ ] T061.17 [BE] Tư vấn sản phẩm — Mỗi lý do gắn một ID nguồn, tối đa 5 tin · backend/src/modules/ai/advice.ts
  - [ ] T061.18 [BE] So sánh theo mục đích — Bảng 2–3 tin, nêu rõ dữ liệu thiếu · backend/src/modules/ai/compare.ts
  - [ ] T061.19 [BE] Đối chiếu trước phản hồi — Loại tin vừa ẩn, giá cũ và thông số không có nguồn · backend/src/modules/ai/verify.ts
  - [ ] T061.20 [BE] Kiểm tra ảnh đầu vào — Một ảnh đọc được, có xác nhận, chặn sai định dạng hoặc quá cỡ · backend/src/modules/ai/image.ts
  - [ ] T061.21 [BE] Phân tích ảnh Gemini — Chỉ gửi ảnh đã chọn, không gửi toàn bộ nháp · backend/src/modules/ai/vision.ts
  - [ ] T061.22 [BE] Gợi ý tiêu đề và mô tả — Không tự định giá hoặc đoán tình trạng, kiểm tra danh mục · backend/src/modules/ai/describe.ts
  - [ ] T061.23 [BE] Giới hạn ngữ cảnh tư vấn — Tối đa 6 cặp, xác minh lại ID, không lưu DB · backend/src/modules/ai/context.ts
  - [ ] T061.24 [FE] AI Repository — Dùng JWT theo phiên và kiểm tra envelope, không nhúng khóa · frontend/src/features/ai/data/api.ts
  - [ ] T061.25 [FE] AI Mock Repository — Mô phỏng đủ thành công, chậm, lỗi và hết lượt · frontend/src/features/ai/data/mock.ts
  - [ ] T061.26 [FE] Tìm kiếm AI — Sửa chip, giữ từ khóa và tìm tay khi tắt AI · frontend/src/features/ai/presentation/AiSearchBar.tsx
  - [ ] T061.27 [FE] Màn trợ lý — Đi từ Home, Search, chi tiết, tách chat mua bán · frontend/src/features/ai/presentation/AiAssistantScreen.tsx
  - [ ] T061.28 [FE] Trạng thái hội thoại — Hỏi tiếp, xóa phiên và bỏ phản hồi cũ khi đổi tài khoản · frontend/src/features/ai/presentation/useConversation.ts
  - [ ] T061.29 [FE] Thẻ đề xuất — Mở đúng chi tiết và liên hệ theo quyền · frontend/src/features/ai/presentation/RecommendationCard.tsx
  - [ ] T061.30 [FE] Màn so sánh — Hiện từng tiêu chí và dữ liệu thiếu, chọn lại khi tin hết hiệu lực · frontend/src/features/ai/presentation/AiCompareScreen.tsx
  - [ ] T061.31 [FE] Chọn sản phẩm so sánh — Thêm bỏ 2–3 ID, chặn trùng · frontend/src/features/ai/presentation/SelectProducts.tsx
  - [ ] T061.32 [FE] Xác nhận gửi ảnh — Từ chối tạo 0 request, đổi ảnh phải xin lại · frontend/src/features/ai/presentation/ImageConsent.tsx
  - [ ] T061.33 [FE] Xem trước nội dung AI — Xem các trường trước khi áp dụng, hủy giữ nháp · frontend/src/features/ai/presentation/DescriptionPreview.tsx
  - [ ] T061.34 [FE] Áp dụng trường vào biểu mẫu — Chọn riêng hoặc tất cả, sửa lại trước khi đăng · frontend/src/features/ai/presentation/useDescription.ts
  - [ ] T061.35 [FE] Hiển thị quota — Settings hiện còn lại và giờ reset, không lộ thông tin riêng · frontend/src/features/ai/presentation/AiUsage.tsx
  - [ ] T061.36 [FE] Offline, loading và lỗi — Giữ nội dung, không tự gửi lại, dùng cache và ML Kit · frontend/src/features/ai/presentation/AiState.tsx
  - [ ] T061.37 [QA] Unit test backend AI — Kiểm tra controller, service và provider giả, không gọi mạng · backend/tests/ai.test.js
  - [ ] T061.38 [QA] Unit test frontend AI — Kiểm tra loading, thẻ, modal, reset và fallback · frontend/tests/ai.native.test.js
  - [ ] T061.39 [QA] Phân quyền và cách ly tài khoản — Thử khách, chưa xác minh, user, Restricted, Admin, khóa và đổi phiên · backend/tests/ai.test.js
  - [ ] T061.40 [QA] Kiểm tra đầu ra sai — Loại ID lạ, giá sai và thông số bịa, không lộ khóa · backend/tests/ai.test.js
  - [ ] T061.41 [QA] Kiểm thử 30 câu tìm kiếm — Đúng ít nhất 27, kiểm tra SC-010 và SC-020 · backend/tests/ai.test.js
  - [ ] T061.42 [QA] Kiểm thử tư vấn và so sánh — 10/10 bộ so sánh, kiểm tra ACTIVE và giá lần cuối · backend/tests/ai.test.js
  - [ ] T061.43 [QA] Kiểm thử đồng ý gửi ảnh — Đủ từ chối, thành công, lỗi và thay ảnh theo SC-011 · backend/tests/ai.test.js
  - [ ] T061.44 [QA] Kiểm thử quota và timeout — Chạy đồng thời, lượt 21, reset ngày và fallback 15 giây · backend/tests/ai.test.js
  - [ ] T061.45 [QA] Kiểm thử Gemini thật trên Staging — Sau duyệt triển khai, ghi model, quota và kết quả thật riêng mock · docs/qa/US6.md
  - [ ] T061.46 [QA] Nghiệm thu Android và Web — Thử SC-019 trên APK và web, iOS khi đủ điều kiện · docs/qa/US6.md
  - [ ] T061.47 [QA] Đo thời gian và lượt dùng — Báo P95, lỗi, cold start và số lượt theo nền tảng · docs/qa/US6.md
  - [ ] T061.48 [DOC] Tổng hợp minh chứng AI — Đối chiếu SC-AI-01–12, ghi SHA, môi trường và phần chưa đạt · docs/qa/US6.md
- [ ] T062 [US6] Kiểm tra FR-009, SC-005 khi tắt mạng. Mỗi máy dùng 30 ảnh mới thuộc ít nhất 3 danh mục, ≥24 đúng và ≥27 có kết quả trong 3 giây. Đo riêng suy luận và thời gian từ lúc chọn ảnh. Ghi kết quả theo danh mục, thiết bị và thử sửa tay trong docs/qa/US6.md.
  - [ ] T062.01 [QA] Chuẩn bị 30 ảnh có nhãn thuộc ít nhất 3 danh mục
  - [ ] T062.02 [QA] Kiểm thử hoàn toàn ngoại tuyến trên thiết bị thật
  - [ ] T062.03 [QA] Đo độ chính xác và thời gian suy luận. Ít nhất 24/30 đúng và 27/30 trong 3 giây
  - [ ] T062.04 [DOC] Tổng hợp kết quả theo thiết bị và danh mục
Song song — T059 và T060 sau khi thống nhất đầu vào ảnh bìa và kết quả phân loại nội bộ. Chỉ tích hợp sau khi cả hai hoàn tất.

## Giai đoạn 11. US9 — Báo cáo và kiểm duyệt (P3)
Phụ thuộc — US1, US2, US5, US8. Kiểm tra độc lập với seed hoặc kho giả, xác nhận lại bằng dịch vụ thật khi tích hợp.
FE15 (P3) — CL-14 / FR-019 / SC-023 / PL-14, PL-18
FE24 (P3) — CL-05, CL-08 / FR-017, FR-018a / SC-012, SC-017 / PL-18, PL-40
FE25 (P3) — CL-05, CL-12 / FR-018, FR-020 / SC-013, SC-021 / PL-18, PL-40
FE26 (P3) — CL-05, CL-14 / FR-019 / SC-023 / PL-18, PL-40
FE27 (P3) — CL-05, CL-08, CL-14 / FR-018a, FR-021 / SC-013, SC-017, SC-023 / PL-18, PL-44
- [ ] T063 [US9] Định nghĩa báo cáo, minh chứng, xử lý, hạn chế, khôi phục, danh mục, dashboard và nhật ký. Ghi tại specs/001-student-marketplace/contracts/openapi.json. Đối chiếu tiêu chí SC-012, SC-013, SC-016a, SC-017, SC-021, SC-023.
  - [ ] T063.01 [DOC] Hợp đồng dashboard
  - [ ] T063.02 [DOC] Quản lý tài khoản
  - [ ] T063.03 [DOC] Hạn chế tài khoản
  - [ ] T063.04 [DOC] Kiểm duyệt tin
  - [ ] T063.05 [DOC] Báo cáo
  - [ ] T063.06 [DOC] Minh chứng
  - [ ] T063.07 [DOC] Quyết định xử lý
  - [ ] T063.08 [DOC] Quản lý danh mục gồm TK-01
  - [ ] T063.09 [DOC] Nhật ký
  - [ ] T063.10 [DOC] Quyền và mã lỗi quản trị
- [ ] T064 [P] [US9] Thực thi R01–R07, giới hạn 500 ký tự, chặn tự báo cáo và trùng đang mở. Ghi quyết định kèm lý do, Audit và thông báo trong giao dịch. Thực hiện tại backend/src/modules/moderation/service.ts và backend/src/modules/moderation/repository.ts.
  - [ ] T064.01 [BE] Định nghĩa R01–R07
  - [ ] T064.02 [BE] Tạo báo cáo
  - [ ] T064.03 [BE] Kiểm tra quyền gửi
  - [ ] T064.04 [BE] Chặn tự báo cáo
  - [ ] T064.05 [BE] Chặn báo cáo trùng đang mở
  - [ ] T064.06 [BE] Theo data-model.md, Report.reason thuộc R01–R07, Report.description tùy chọn tối đa 500 ký tự, Report.evidenceId tùy chọn
  - [ ] T064.07 [BE] Tải ảnh minh chứng
  - [ ] T064.08 [BE] Danh sách báo cáo
  - [ ] T064.09 [BE] Lọc và phân trang
  - [ ] T064.10 [BE] Chi tiết báo cáo
  - [ ] T064.11 [BE] Bắt đầu xem xét
  - [ ] T064.12 [BE] Xác nhận xử lý
  - [ ] T064.13 [BE] Bác bỏ
  - [ ] T064.14 [BE] Yêu cầu lý do trước khi kết thúc
  - [ ] T064.15 [BE] Giữ kín người báo cáo
  - [ ] T064.16 [BE] GET /me/reports/{id} và thông báo kết quả cho người gửi
  - [ ] T064.17 [BE] Thông báo riêng cho chủ tin
  - [ ] T064.18 [BE] Lưu quyết định, nhật ký và thông báo trong cùng giao dịch
- [ ] T065 [P] [US9] Nối C05, K01–K08, K11 và H03 theo Flow 02, 06, 07, 11, 15–16. Giữ K07 → K07a và K05a đúng P14. Tách ca sử dụng trong frontend/src/features/moderation/domain/useCases.ts và màn hình trong frontend/src/features/moderation/presentation/Screen.tsx. Dùng kho giả trước khi tích hợp.
  - [ ] T065.01 [FE] C05 nối biểu mẫu
  - [ ] T065.02 [FE] C05 tải ảnh minh chứng
  - [ ] T065.03 [FE] C05 xử lý thành công, trùng và lỗi
  - [ ] T065.04 [FE] K01 nối thống kê
  - [ ] T065.05 [FE] K01 lọc thời gian
  - [ ] T065.06 [FE] K02 danh sách tài khoản
  - [ ] T065.07 [FE] K02 tìm kiếm và lọc
  - [ ] T065.08 [FE] K03 chi tiết tài khoản
  - [ ] T065.09 [FE] K02–K03 hạn chế
  - [ ] T065.10 [FE] K02–K03 khôi phục quyền. K-O10 và K03b dùng riêng cho DISABLED và kích hoạt lại
  - [ ] T065.11 [FE] K04 danh sách tin
  - [ ] T065.12 [FE] K04 lọc tin
  - [ ] T065.13 [FE] K05 chi tiết kiểm duyệt
  - [ ] T065.14 [FE] K05 gỡ và khôi phục
  - [ ] T065.15 [FE] K06 danh sách báo cáo
  - [ ] T065.16 [FE] K06 lọc trạng thái
  - [ ] T065.17 [FE] K07 chi tiết báo cáo
  - [ ] T065.18 [FE] K07 xem minh chứng
  - [ ] T065.19 [FE] K07 bắt đầu xem xét
  - [ ] T065.20 [FE] K07 xử lý và bác bỏ
  - [ ] T065.21 [FE] K07 xem trước thông báo
  - [ ] T065.22 [FE] K08 danh sách và trạng thái danh mục
  - [ ] T065.23 [FE] K08 tạo, sửa, vô hiệu hóa, kích hoạt lại và xóa danh mục chưa được sử dụng
  - [ ] T065.24 [FE] K11 nhật ký
  - [ ] T065.25 [FE] Xử lý thiếu quyền
  - [ ] T065.26 [FE] Xử lý thay đổi từ Admin khác
- [ ] T066 [US9] Áp dụng CL-08 tại backend/src/modules/moderation/restrictions.ts theo data-model.md. Kiểm tra Restriction.accountId, Restriction.violationType, Restriction.severity, Restriction.reason, Restriction.endsAt và Restriction.restoredAt, không mặc định 7 ngày.
  - [ ] T066.01 [BE] Danh sách tài khoản
  - [ ] T066.02 [BE] Tìm và lọc
  - [ ] T066.03 [BE] Chi tiết tài khoản
  - [ ] T066.04 [BE] Thống kê tài khoản và tổng hợp GET /admin/dashboard với T067.01
  - [ ] T066.05 [BE] Hạn chế tài khoản theo CL-08. Tách thao tác vô hiệu hóa và kích hoạt lại theo FR-018. DISABLED là trạng thái vô hiệu hóa riêng do Admin quyết định. Không cho dùng phiên thường hoặc đăng nhập khi bị vô hiệu hóa. Admin ghi lý do, thông báo quyết định và lưu K11 khi vô hiệu hóa hoặc kích hoạt lại. Kích hoạt lại không xóa hạn chế còn hiệu lực và không khôi phục tài khoản chờ xóa.
  - [ ] T066.06 [BE] Kiểm tra loại lỗi
  - [ ] T066.07 [BE] Kiểm tra mức độ
  - [ ] T066.08 [BE] Kiểm tra lý do
  - [ ] T066.09 [BE] Kiểm tra hạn kết thúc
  - [ ] T066.10 [BE] Áp dụng ngay với phiên đang mở
  - [ ] T066.11 [BE] Chặn đăng bán
  - [ ] T066.12 [BE] Chặn gửi chữ và ảnh
  - [ ] T066.13 [BE] Khôi phục sớm
  - [ ] T066.14 [BE] Xử lý hết hạn
  - [ ] T066.15 [BE] Kiểm tra tài khoản chờ xóa
  - [ ] T066.16 [BE] Thông báo hạn chế và khôi phục
  - [ ] T066.17 [BE] Ghi nhật ký đổi quyền
  - [ ] T066.18 [BE] Phát thay đổi trạng thái tài khoản
- [ ] T067 [US9] Tạo, sửa danh mục và kiểm soát gỡ, khôi phục tin tại backend/src/modules/moderation/catalog.ts. Tách REMOVED khỏi HIDDEN và thông báo đúng chủ tin.
  - [ ] T067.01 [BE] Thống kê sản phẩm cho GET /admin/dashboard
  - [ ] T067.02 [BE] Danh sách quản trị
  - [ ] T067.03 [BE] Lọc trạng thái
  - [ ] T067.04 [BE] Chi tiết kiểm duyệt
  - [ ] T067.05 [BE] Gỡ tin
  - [ ] T067.06 [BE] Yêu cầu lý do gỡ
  - [ ] T067.07 [BE] Lưu trạng thái trước khi gỡ
  - [ ] T067.08 [BE] Khôi phục tin
  - [ ] T067.09 [BE] Chặn chủ tin tự khôi phục REMOVED
  - [ ] T067.10 [BE] Đồng bộ với Chat
  - [ ] T067.11 [BE] Đồng bộ với tìm kiếm và yêu thích
  - [ ] T067.12 [BE] Danh sách danh mục quản trị
  - [ ] T067.13 [BE] Tạo danh mục
  - [ ] T067.14 [BE] Sửa, vô hiệu hóa và kích hoạt lại danh mục
  - [ ] T067.15 [BE] Theo data-model.md, chặn trùng Category.name
  - [ ] T067.16 [BE] Theo data-model.md, kiểm tra Category.status và lịch sử sử dụng. Chỉ xóa danh mục chưa dùng, chặn nếu có sản phẩm tham chiếu
  - [ ] T067.17 [BE] Cập nhật lựa chọn đăng tin, giữ liên kết tin cũ
  - [ ] T067.18 [BE] Ghi nhật ký sản phẩm và danh mục
- [ ] T068 [US9] Nối K11 với backend/src/modules/moderation/audit.ts. Ghi Audit.action, Audit.targetId, Audit.createdAt cùng dữ liệu trước và sau đã lọc theo data-model.md.
  - [ ] T068.01 [BE] Xây dựng Audit Log Service
  - [ ] T068.02 [BE] Ghi Admin thực hiện
  - [ ] T068.03 [BE] Ghi hành động và đối tượng
  - [ ] T068.04 [BE] Ghi thời điểm và lý do
  - [ ] T068.05 [BE] Lưu thay đổi trước và sau đã lọc
  - [ ] T068.06 [BE] Danh sách nhật ký
  - [ ] T068.07 [BE] Lọc theo hành động và thời gian
  - [ ] T068.08 [BE] Chi tiết nhật ký
  - [ ] T068.09 [BE] Chỉ cho đọc nhật ký
  - [ ] T068.10 [BE] Loại dữ liệu nhạy cảm
- [ ] T069 [US9] Nối backend/src/modules/moderation/controller.ts với frontend/src/features/moderation/data/api.ts theo hợp đồng đã duyệt. Kiểm tra quyền, đường lỗi và điều hướng quay lại.
  - [ ] T069.01 [FE] Tích hợp API dashboard
  - [ ] T069.02 [FE] API quản lý tài khoản
  - [ ] T069.03 [FE] API kiểm duyệt tin
  - [ ] T069.04 [FE] API báo cáo
  - [ ] T069.05 [FE] API danh mục và các thao tác TK-01
  - [ ] T069.06 [FE] API nhật ký
  - [ ] T069.07 [FE] Làm mới cache sau quản trị
  - [ ] T069.08 [FE] Phiên Admin hết hạn
  - [ ] T069.09 [FE] Truy cập trực tiếp qua route
  - [ ] T069.10 [FE] Lỗi và thử lại
- [ ] T070 [US9] Kiểm tra SC-012, SC-013, SC-016a, SC-017, SC-021, SC-023 theo quickstart.md. Ghi môi trường, kết quả thực tế và minh chứng tại docs/qa/US9.md. Hai người báo cáo một tin, thử cả xử lý lẫn bác bỏ. Kiểm tra chín màn quản trị, K11, hai hạn khác nhau, khôi phục sớm và đúng hạn. Chủ tin không thấy người gửi.
  - [ ] T070.01 [QA] Quyền trên 9 màn Admin
  - [ ] T070.02 [QA] Báo cáo hợp lệ
  - [ ] T070.03 [QA] Báo cáo trùng
  - [ ] T070.04 [QA] Tự báo cáo
  - [ ] T070.05 [QA] Nhiều người báo cáo một tin
  - [ ] T070.06 [QA] Có và không có ảnh
  - [ ] T070.07 [QA] Xử lý và bác bỏ
  - [ ] T070.08 [QA] Thiếu lý do
  - [ ] T070.09 [QA] Giữ kín người báo cáo
  - [ ] T070.10 [QA] Hạn chế theo CL-08
  - [ ] T070.11 [QA] Khôi phục sớm
  - [ ] T070.12 [QA] Hết hạn tự động
  - [ ] T070.13 [QA] Thử ẩn và hiện lại tin theo SC-017, DISABLED, phiên cũ, đăng nhập lại, kích hoạt có hạn chế còn hiệu lực, Pending Delete và nhật ký
  - [ ] T070.14 [QA] Gỡ và khôi phục tin
  - [ ] T070.15 [QA] Tạo, sửa, tắt, bật lại, xóa danh mục chưa dùng và chặn xóa khi còn tham chiếu
  - [ ] T070.16 [QA] Nhật ký chỉ đọc
  - [ ] T070.17 [QA] Thông báo sau kiểm duyệt
  - [ ] T070.18 [QA] Hai Admin xử lý đồng thời
Song song — T064 và T065 sau khi thống nhất hợp đồng. Chỉ tích hợp sau khi cả hai hoàn tất.


**Báo cáo** — PENDING → IN_REVIEW → RESOLVED hoặc REJECTED. Không tự hạn chế khi mới có báo cáo. T065 nối giao diện với state và use case. T069 nối dịch vụ thật và đồng bộ cache. CL-08 yêu cầu căn cứ, loại lỗi, mức độ, lý do và thời điểm kết thúc, không mặc định 7 ngày. Tài khoản chờ xóa chỉ được xác thực để khôi phục.

**Nhật ký chỉ đọc** — USER_RESTRICTED, USER_RESTORED, LISTING_REMOVED, LISTING_RESTORED, REPORT_REVIEW_STARTED, REPORT_RESOLVED, REPORT_REJECTED, CATEGORY_CREATED, CATEGORY_UPDATED, CATEGORY_DISABLED, CATEGORY_ENABLED, CATEGORY_DELETED. Không ghi dữ liệu nhạy cảm.

## Giai đoạn 12. Tích hợp và phát hành
- [ ] T071 Đối chiếu 30 FE với 36 FR và toàn bộ SC trong docs/qa/traceability.md. Bổ sung FR-011 cho FE16, FE18, FE20, FE22. Ghi riêng phần AI chưa kiểm thử.
  - [ ] T071.01 [QA] Đối chiếu 30 FE với task
  - [ ] T071.02 [QA] Đối chiếu 36 FR
  - [ ] T071.03 [QA] Đối chiếu NFR
  - [ ] T071.04 [QA] Đối chiếu BR
  - [ ] T071.05 [QA] Đối chiếu 25 SC
  - [ ] T071.06 [QA] Đối chiếu 17 nguyên tắc Constitution
  - [ ] T071.07 [DOC] Đối chiếu 50 quyết định Plan
  - [ ] T071.08 [QA] So API thật với hợp đồng
  - [ ] T071.09 [QA] Đối chiếu Figma Flow
  - [ ] T071.10 [DOC] Tổng hợp phần chưa xong và tạm hoãn
- [ ] T072 Chạy Jest, React Native Testing Library và Supertest cho quyền, trạng thái tin, đồng bộ và sự kiện. Ghi lỗi hồi quy và kết quả lint, typecheck, test trong docs/qa/regression.md.
  - [ ] T072.01 [QA] Tách môi trường kiểm thử
  - [ ] T072.02 [QA] Domain với kho giả
  - [ ] T072.03 [QA] Unit test xác thực
  - [ ] T072.04 [QA] Unit test tin đăng
  - [ ] T072.05 [QA] Unit test tìm kiếm và lọc
  - [ ] T072.06 [QA] Unit test yêu thích và đồng bộ
  - [ ] T072.07 [QA] Unit test nháp
  - [ ] T072.08 [QA] Unit test chat
  - [ ] T072.09 [QA] Unit test thông báo
  - [ ] T072.10 [QA] Unit test kiểm duyệt
  - [ ] T072.11 [QA] Kiểm thử thành phần FE
  - [ ] T072.12 [QA] Tích hợp API
  - [ ] T072.13 [QA] Tích hợp database
  - [ ] T072.14 [QA] Tích hợp realtime
  - [ ] T072.15 [QA] Tích hợp offline
  - [ ] T072.16 [QA] Tích hợp phân quyền
  - [ ] T072.17 [QA] Hồi quy các hành trình đã tích hợp theo Specification
  - [ ] T072.18 [QA] TypeScript và ESLint toàn hệ thống
  - [ ] T072.19 [DOC] Tổng hợp báo cáo kiểm thử
- [ ] T073 Chạy SC-001 và SC-006 trên thiết bị thật, năm lượt hai tài khoản và cuộn 100 tin trong 30 giây trên máy 60 Hz. Ghi trung bình, mục tiêu ≥58 fps, ảnh sáng/tối trong docs/qa/performance.md.
  - [ ] T073.01 [QA] Dùng bộ 100 tin có ảnh từ T012.04
  - [ ] T073.02 [QA] Đo khởi động
  - [ ] T073.03 [QA] Đo FPS khi cuộn
  - [ ] T073.04 [QA] Đếm lần render thẻ tin
  - [ ] T073.05 [QA] Đo cache và thời gian tải ảnh
  - [ ] T073.06 [QA] Đo phản hồi API
  - [ ] T073.07 [QA] Đo dung lượng SQLite và cache
  - [ ] T073.08 [QA] Kiểm tra sáng và tối
  - [ ] T073.09 [QA] Vùng an toàn
  - [ ] T073.10 [QA] Bàn phím và vùng chạm
  - [ ] T073.11 [QA] Nhiều kích thước Android
  - [ ] T073.12 [QA] Web desktop
  - [ ] T073.13 [QA] Web mobile
  - [ ] T073.14 [QA] iOS khi đủ điều kiện
  - [ ] T073.15 [DOC] Tổng hợp số đo
- [ ] T074 Đưa web Expo lên Vercel Preview và Express lên Render staging theo docs/deployment.md. Thử /api/health, liên kết trực tiếp, tải lại web, chat chéo nền tảng và quay lui trước khi phát hành.
  - [ ] T074.01 [DEVOPS] Chuẩn bị Staging
  - [ ] T074.02 [DEVOPS] Chuẩn bị Production
  - [ ] T074.03 [DB] Thiết lập Supabase PostgreSQL
  - [ ] T074.04 [DB] Chạy Prisma Migration trên Staging
  - [ ] T074.05 [DB] Đối soát sau migration
  - [ ] T074.06 [DEVOPS] Cấu hình Cloudinary theo môi trường
  - [ ] T074.07 [DEVOPS] Cấu hình Resend theo môi trường
  - [ ] T074.08 [DEVOPS] Chuẩn bị Render
  - [ ] T074.09 [DEVOPS] Triển khai Express lên Render
  - [ ] T074.10 [QA] Kiểm tra health endpoint
  - [ ] T074.11 [QA] Kiểm tra Socket.IO sau triển khai
  - [ ] T074.12 [FE] Cấu hình địa chỉ API cho Expo
  - [ ] T074.13 [FE] Build Expo Web
  - [ ] T074.14 [DEVOPS] Triển khai Vercel Preview
  - [ ] T074.15 [QA] Điều hướng và tải lại web
  - [ ] T074.16 [QA] Web và Android dùng chung dữ liệu
  - [ ] T074.17 [DEVOPS] Triển khai Production sau khi được duyệt
  - [ ] T074.18 [DEVOPS] Thử quay lui phiên bản
  - [ ] T074.19 [DEVOPS] Theo dõi log và mức sử dụng
  - [ ] T074.20 [DOC] Viết hướng dẫn triển khai
- [ ] T075 Cấu hình frontend/eas.json cho demo và frontend/fastlane/Fastfile cho bản ký. Chặn release khi CI lỗi hoặc thiếu bí mật ký trong GitHub Secrets.
  - [ ] T075.01 [FE] Metadata Expo
  - [ ] T075.02 [FE] Android package name
  - [ ] T075.03 [FE] Icon và splash từ tài sản có sẵn
  - [ ] T075.04 [FE] Quyền Android
  - [ ] T075.05 [FE] Phiên bản ứng dụng
  - [ ] T075.06 [DEVOPS] Cấu hình eas.json
  - [ ] T075.07 [DEVOPS] Tạo Development Build
  - [ ] T075.08 [DEVOPS] Tạo Preview APK bằng EAS
  - [ ] T075.09 [DEVOPS] Cấu hình Fastlane Android
  - [ ] T075.10 [DEVOPS] Thiết lập ký APK
  - [ ] T075.11 [DEVOPS] Cấu hình GitHub Secrets
  - [ ] T075.12 [DEVOPS] Cấu hình Release Workflow và vẽ sơ đồ CI/CD
  - [ ] T075.13 [DEVOPS] Kiểm tra phát hành thành công và ba trường hợp phải chặn gồm test lỗi, build lỗi và thiếu khóa ký
  - [ ] T075.14 [DEVOPS] Tạo Signed Release APK
  - [ ] T075.15 [QA] Xác minh chữ ký và cài đặt
  - [ ] T075.16 [DEVOPS] Gắn Git release tag, lưu bản dựng, commit và phiên bản
- [ ] T076 Đối chiếu chữ ký, thử cài APK, kiểm tra web và iOS khi đủ điều kiện theo SC-019. Ghi commit, điều kiện chưa đạt và kết quả thật trong docs/qa/release.md. Phải ghi nhận kết quả Gemini thật.
  - [ ] T076.01 [QA] Cài APK trên thiết bị thật
  - [ ] T076.02 [QA] Đăng ký và đăng nhập
  - [ ] T076.03 [QA] Đăng bán và tìm kiếm
  - [ ] T076.04 [QA] Yêu thích và offline
  - [ ] T076.05 [QA] Chat và thông báo
  - [ ] T076.06 [QA] Báo cáo và quản trị
  - [ ] T076.07 [QA] Vòng đời tài khoản
  - [ ] T076.08 [QA] Website đã triển khai
  - [ ] T076.09 [QA] Tổng hợp lỗi tồn đọng
  - [ ] T076.10 [DOC] Hoàn thiện README
  - [ ] T076.11 [DOC] Hướng dẫn cài FE
  - [ ] T076.12 [DOC] Hướng dẫn cài BE
  - [ ] T076.13 [DOC] Hướng dẫn database
  - [ ] T076.14 [DOC] Hoàn thiện tài liệu API
  - [ ] T076.15 [DOC] ERD, sơ đồ ca sử dụng, kiến trúc hệ thống và sơ đồ phụ thuộc ba lớp
  - [ ] T076.16 [DOC] Sơ đồ đồng bộ offline
  - [ ] T076.17 [DOC] Minh chứng kiểm thử
  - [ ] T076.18 [QA] Chuẩn bị tài khoản demo theo vai trò
  - [ ] T076.20 [DOC] Báo cáo kỹ thuật theo đề cương
  - [ ] T076.21 [DOC] Tổng hợp liên kết và sản phẩm bàn giao

**Điều kiện phát hành** — Kiểm thử ở từng module, T072 tổng hợp và chạy hồi quy. Kiểm tra 5/5 lượt giao dịch, 5/5 lần khôi phục nháp đã lưu, ba chu kỳ offline, hai máy đồng bộ trong 60 giây, không có lần truy cập trái quyền thành công. Đo thời gian khởi động, API và dung lượng, chưa đặt ngưỡng mới. Chỉ phát hành khi vượt CI, không còn lỗi nghiêm trọng trong phạm vi, đã xác minh bản ký, web HTTPS và hồ sơ minh chứng. Production cần duyệt riêng.

## Phụ thuộc và thứ tự thực hiện
Thiết lập → nền tảng → US1 và US3. US1 → US2. US1 + US3 → US4 và US5. Chốt T048 và xây dựng T049.01–02 trước khi tích hợp quyền trong US2 và US5. Sau US2 và US5, hoàn tất tích hợp và kiểm thử US8. US2 → US7. US8 + US5 → US9. US2 → US6 ngoại tuyến. T058 → T061 cho US3 và US6. US6 không chặn US9.
Các chỉnh sửa chung contracts/openapi.json và backend/prisma/schema.prisma phải hợp nhất lần lượt. Các cặp [P] của US6 chỉ áp dụng sau khi mở lại. Không gán tên thành viên khi chưa phân công.

**Phối hợp** — T042.08 sử dụng T049.02, T051 kiểm tra áp dụng ở cả hai service. T038 và T054 dùng T014.05. T025 và T042 dùng T013.09 với quy tắc ảnh riêng. Không giao hai lần cùng một phần triển khai. Phase 5 dùng seed khi Phase 4 chưa xong. Phase 12 chuẩn bị từ đầu. UX/UI là đầu vào đã có.

## Theo dõi và chiến lược bàn giao
Bản thử đầu tiên — US1 và US3 với dữ liệu mẫu để kiểm tra khách, đăng nhập và xem tin. MVP giao dịch trực tiếp — thêm US2, US5, US8 để đăng, tìm, liên hệ và ngăn thao tác trên tin cũ. Hoàn tất US4 trước khi kết thúc P1.
P2 — hoàn thiện nháp, hồ sơ, thông báo và luồng phụ FE theo bảng 4.23. P3 — kiểm duyệt và nhật ký. Gắn PR với mã T, US, FE, SC và bằng chứng. Dùng checklist này làm nguồn trạng thái trong repo.

**Quyết định TK-01–04**

- TK-01 — K08 cho vô hiệu hóa, kích hoạt lại và chỉ xóa danh mục chưa dùng. Giữ liên kết sản phẩm cũ.
- TK-02 — Lịch sử tìm kiếm lưu cục bộ theo tài khoản và có thể xóa.
- TK-03 — Theo dõi 76 task cha và 649 subtask. Không cộng subtask vào tổng task cha.
- TK-04 — 12 tab phase, một tab phụ thuộc và một tab theo dõi.

**Theo dõi ban đầu** — 76 task cha trong phạm vi, 0 HOLD. Mỗi subtask phải có commit riêng theo Conventional Commits, kèm mã subtask. Ví dụ `feat(chat): [T043.04] xem trước ảnh trước khi gửi`. Không gộp nhiều subtask trong một commit. Một PR có thể gồm nhiều commit. Ghi mã commit và minh chứng khi đóng việc. Quy tắc áp dụng từ khi bắt đầu triển khai, không viết lại lịch sử Git. Các cột theo dõi gồm mã task, nhóm, người nhận, phụ thuộc, trạng thái, PR và minh chứng. Trạng thái tiếp theo gồm IN_PROGRESS, IN_REVIEW, BLOCKED, DONE. Chỉ đóng task khi đã kiểm tra các subtask liên quan.

- Phase 1 — 5 task cha, 19 subtask, TODO.
- Phase 2 — 11 task cha, 49 subtask, TODO.
- Phase 3 — 7 task cha, 36 subtask, TODO.
- Phase 4 — 6 task cha, 37 subtask, TODO.
- Phase 5 — 5 task cha, 40 subtask, TODO.
- Phase 6 — 6 task cha, 43 subtask, TODO.
- Phase 7 — 7 task cha, 66 subtask, TODO.
- Phase 8 — 5 task cha, 25 subtask, TODO.
- Phase 9 — 5 task cha, 31 subtask, TODO.
- Phase 10 — 5 task cha, 75 subtask, 5 task cha trong phạm vi.
- Phase 11 — 8 task cha, 128 subtask, TODO.
- Phase 12 — 6 task cha, 100 subtask, TODO.

## Phân đợt triển khai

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

task-matrix.json theo dõi 649 subtask. Đường dẫn đích và phụ thuộc là kế hoạch khi sinh mã. Mỗi subtask có một commit riêng kèm mã và minh chứng. Một PR có thể chứa nhiều commit. Chỉ định một người review hợp đồng chung cho schema.prisma và openapi.json trước khi merge.

Trước khi viết mã từng module, duyệt operationId, method, path, xác thực, quyền, tham số, request, validation, phản hồi thành công, lỗi, ví dụ, BR và x-task-ids trong contracts/openapi.json. 72 thao tác gồm 67 thao tác gốc và 5 thao tác AI. Dùng meta.nextCursor khi phân trang. Cảnh báo FR-018 là hành động trong hợp đồng kiểm duyệt, không mở API riêng.

[Ma trận](task-matrix.json) · [Minh chứng học phần](../../docs/academic/course-acceptance-checklist.md)

## Phân công nhóm theo phương án A

[TV1](assignments/member-1.md) phụ trách 396 subtask, [TV2](assignments/member-2.md) phụ trách 125 và [TV3](assignments/member-3.md) phụ trách 128. Xem [quy trình và bàn giao](assignments/README.md). Theo dõi người phụ trách qua trường assignee trong task-matrix.json.

Có thể soạn hợp đồng riêng của T035, T041 và T063 ngay từ đầu. Trước khi code phải duyệt interface liên quan. Phân loại theo [hướng dẫn ba máy](assignments/README.md). Các task tham chiếu openapi.json sử dụng nguồn module, TV1 tổng hợp.
