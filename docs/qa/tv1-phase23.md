# TV1 · T018–T023 và T025–T029

Tra 67 commit riêng trong task-matrix.json. Mỗi bước kiểm tra cú pháp, diff và đối chiếu nội dung commit. Kiểm thử tích hợp chạy theo nhóm và trên bản tổng hợp sau sửa lỗi. Giữ IN_REVIEW đến khi có review chéo.

## Chạy lại

- Backend dùng Node 24+, npm ci, npm run db:generate, npm run build. Đặt DATABASE_URL trỏ đến cụm PostgreSQL thử riêng và chạy npm run db:deploy. Cần 5 migration. Không tạo lại role vku_runtime trên cụm đã dùng chung role.
- Chỉ đặt TEST_DATABASE_URL cho cụm local dùng một lần. Chạy node scripts/test-market.cjs từ backend. Bài thử tạo dữ liệu ngẫu nhiên và mô phỏng hết hạn tài khoản trong DB thử. Không trỏ vào dữ liệu dùng chung. Chạy thêm npm run test:rls, npm run test:schema và npm test. File prisma/test-rollback.sql hiện kiểm tra lịch sử 5 migration.
- Để chạy HTTP, đặt JWT_SECRET ngẫu nhiên tối thiểu 32 ký tự, RESEND_API_KEY, MAIL_FROM, APP_ORIGIN (origin HTTPS của web, không có dấu gạch chéo cuối), CLOUDINARY_URL trong môi trường backend. Không commit giá trị. Tài khoản kết nối phải có quyền cho các nghiệp vụ xác thực, media và tác vụ nền, cùng quyền SET ROLE vku_runtime cho giao dịch tin. Trên Supabase phải xác minh phân quyền trước khi triển khai. Không dùng tài khoản quản trị cho ứng dụng.
- Frontend dùng npm ci, EXPO_PUBLIC_DATA_SOURCE=http và EXPO_PUBLIC_API_ORIGIN là origin API. Chạy npm run typecheck, npm run lint, npm test và npm run build:web. Web cần HTTPS, SPA fallback cho /account/verify và /account/reset, và cùng site với API để cookie Strict hoạt động. Thiết bị di động cần development build khi thêm native module.
- Chạy node scripts/check-architecture.cjs và kiểm tra assignments/check.cjs, contracts/build.cjs --validate tại gốc theo AGENTS.md.

## Phạm vi bằng chứng

- T018, T021–T023 dùng Express, Supertest, Prisma và PostgreSQL cục bộ với dịch vụ email giả. Kiểm tra đăng ký, xác minh, token sai mục đích, hết hạn, dùng lại, đăng nhập, cookie web, xoay phiên, đăng xuất, guest, khôi phục và xóa đúng mốc 30 ngày. Cron dọn dữ liệu chạy theo giờ, khôi phục kiểm tra hạn ngay trong truy vấn.
- T019–T020 kiểm thử màn tài khoản với state giả, kiểm tra kiểu và bản dựng. Chưa nghiệm thu SecureStore, nhận thư, liên kết trên thiết bị hoặc đăng nhập trình duyệt thực.
- T025–T029 kiểm thử tin và ảnh bằng dữ liệu thử, từ chối sai số lượng và sai chủ, sửa theo version, vòng đời tin, thử lại và hai yêu cầu đồng thời. Dùng lại mã gửi khi giữ nguyên nội dung trên màn hình. Chưa thử tắt mạng vật lý, ảnh qua camera hoặc Cloudinary thật. Không lưu hàng đợi đăng tự động.
- API công khai danh sách và chi tiết thuộc T031. Hợp đồng chung T013.08 vẫn chờ review của nhóm. Chưa nghiệm thu GitHub Actions hoặc phát hành APK.
