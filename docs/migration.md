# Migration PostgreSQL · TV1

Chạy các lệnh trong `backend/`. Chỉ dùng database thử riêng, không dùng dữ liệu thật.

## T011.01 · check PostgreSQL connection and runtime privileges

Đặt `DATABASE_URL` trong môi trường riêng. Với Supabase, dùng URL trực tiếp hoặc session pooler kèm `sslmode=require` cho migration. Chạy `npm run db:check`. Express dùng login riêng không sở hữu bảng, không BYPASSRLS, chạy `npm run db:check -- --runtime` để kiểm tra TLS và quyền. Không đưa URL vào Git. Đã thử PostgreSQL local, chưa có URL Supabase để xác minh.

## T011.02 · bootstrap versioned Prisma migrations

Dùng `npm run db:deploy` rồi `npm run db:status`. Không dùng `db push` vì sẽ thiếu trigger và RLS. Giữ nguyên các migration đã triển khai.
