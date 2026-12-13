# Migration PostgreSQL · TV1

Chạy các lệnh trong `backend/`. Chỉ dùng database thử riêng, không dùng dữ liệu thật.

## T011.01 · check PostgreSQL connection and runtime privileges

Đặt `DATABASE_URL` trong môi trường riêng. Với Supabase, dùng URL trực tiếp hoặc session pooler kèm `sslmode=require` cho migration. Chạy `npm run db:check`. Express dùng login riêng không sở hữu bảng, không BYPASSRLS, chạy `npm run db:check -- --runtime` để kiểm tra TLS và quyền. Không đưa URL vào Git. Đã thử PostgreSQL local, chưa có URL Supabase để xác minh.

## T011.02 · bootstrap versioned Prisma migrations

Dùng `npm run db:deploy` rồi `npm run db:status`. Không dùng `db push` vì sẽ thiếu trigger và RLS. Giữ nguyên các migration đã triển khai.

## T011.03 · install indexes and relational constraints

Migration initial chứa FK và index Prisma. Migration constraints bổ sung kiểm tra dữ liệu, unique có điều kiện và trigger. `npm run test:schema` chạy các ca hợp lệ và ca bị từ chối trên PGlite.

## T011.04 · enforce transaction scoped RLS for application reads

Cấp `GRANT vku_runtime TO <login_backend>` bằng tài khoản quản trị. Login không sở hữu bảng và không có quyền vượt RLS. Dùng `withActor` với ID từ phiên đã xác thực hoặc null cho khách. Chỉ cấp đọc theo chính sách, các thao tác ghi và bảng nhạy cảm mặc định bị chặn cho đến khi có nghiệp vụ tương ứng. `npm run test:rls` cần TEST_DATABASE_URL của DB thử có quyền tạo fixture và SET ROLE.

## T011.05 · replay migration history on a clean PostgreSQL cluster

Trên cụm thử mới chưa có role `vku_runtime`, đặt DATABASE_URL và TEST_DATABASE_URL cùng trỏ tới DB riêng. Chạy `npm run db:deploy` hai lần rồi `npm run test:rls` với hai tài khoản và hai thông báo tạm. `npm run test:schema` độc lập chạy SQL đã commit trên PGlite, kiểm tra 19 bảng bật RLS và 53 ca dữ liệu. Role có phạm vi toàn cụm, không dùng chung cụm giữa các lần tạo DB mới.

## T011.06 · rehearse transactional schema reversal and verify recovery

Chỉ trên cụm thử riêng đã chạy đúng ba migration, chạy `npx prisma db execute --schema prisma/schema.prisma --file prisma/test-rollback.sql`. Bài thử gỡ bảng, hàm, enum và role trong giao dịch, kiểm tra không còn bảng nghiệp vụ rồi ROLLBACK để giữ nguyên dữ liệu và lịch sử Prisma. Kiểm tra lại 19 bảng, role, `npm run db:status` và `npm run test:rls`. Đây là diễn tập, không phải lệnh hạ phiên bản production. Khi đã triển khai có dữ liệu, dùng bản sao lưu đã xác minh và migration sửa tiếp.

## F05.01 · Trước khi nâng qua migration 011

Đối chiếu lịch sử Prisma và checksum với repo, dừng nếu có drift hoặc migration lỗi. Sau khi có bản sao lưu đã xác minh, dùng tài khoản migration trên PostgreSQL 17 chạy [truy vấn chỉ đọc](../backend/scripts/preflight-category.sql). Chỉ tiếp tục khi safe_to_continue là true. Nếu false, kiểm tra quyền xem toàn bảng và nhóm tên danh mục trùng sau chuẩn hóa. Không tự xóa hay đổi tên. Migration 011 vẫn kiểm tra lại dưới khóa bảng. Thử local bằng node backend/scripts/check-f04-upgrade.cjs.
