# TV1 · Kiểm tra T012–T016

Nhánh local codex/tv1-database. Tra SHA theo mã trong task-matrix.json. Mỗi bước có kiểm tra trước commit, sau đó kiểm tra lại Git, ma trận và kiểm tra liên quan. Chưa nghiệm thu trên thiết bị hoặc GitHub Actions.

## Dữ liệu phát triển

Trong backend, dùng PostgreSQL thử riêng đã chạy ba migration T011. Chỉ bật APP_ENV=development và SEED_DEMO=true trên DB thử. Đặt DATABASE_URL trong môi trường rồi chạy npm run db:seed hai lần. Bốn tài khoản mẫu không có mật khẩu đăng nhập. Có năm tin theo trạng thái và 100 tin ACTIVE phục vụ kiểm thử với ảnh SVG cục bộ. Các ID mẫu có tiền tố feed0000. Ảnh dùng data URI, không phải ID Cloudinary thật. Không đánh giá tốc độ cuộn từ kết quả seed.

## Kiểm tra lại

- T012 chạy seed lặp trên PostgreSQL 17.12, kiểm tra số lượng, khóa và liên kết. Tách DB thử khỏi Supabase.
- T013 chạy npm test, npm run lint và npm run typecheck trong backend. Middleware nhận bộ xác thực từ module auth. Cloudinary và Resend dùng test double. Cần cấu hình dịch vụ thật trước kiểm thử tích hợp.
- T014–T015 chạy npm run check:expo, npm run lint, npm run typecheck, npm test và npm run build:web trong frontend. Dùng EXPO_PUBLIC_DATA_SOURCE=mock khi chạy development để thử luồng khách trước khi có API T031. Kiểm tra liên kết listings/:id, quay lại, giữ tìm kiếm, trạng thái lỗi và retry. Chưa kiểm tra màu trên thiết bị thật.
- T016 chạy npm ci trên bản sao sạch của mã nguồn, thử lệnh CI trên Windows, kiểm tra cấu trúc YAML, chạy node scripts/check-architecture.cjs từ gốc. Kiểm tra database bằng db:deploy, db:status, db:seed hai lượt và test:rls trước và sau diễn tập test-rollback.sql trên cụm tạm theo docs/migration.md. GitHub Actions dùng Ubuntu và Node 24, chưa chạy từ xa.

## Điều kiện bàn giao

T013.08 chờ TV2 bổ sung 15 thao tác, TV3 bổ sung 21 thao tác và review đủ 67 thao tác. Kiểm tra bằng node specs/001-student-marketplace/contracts/review.cjs --details. Lệnh build.cjs --validate kiểm tra cấu trúc, không chứng nhận nội dung nghiệp vụ. Ba subtask T016 đã có mã và kiểm thử local, giữ BLOCKED do phụ thuộc T013.08.
