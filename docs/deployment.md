# Triển khai Chợ Sinh Viên

## Staging
Tạo tài nguyên riêng. Dùng node scripts/deploy-check.cjs staging với cấu hình server trong môi trường bảo mật. Không đưa giá trị thật vào commit. APP_ORIGIN phải trùng chính xác origin web HTTPS, không kèm dấu gạch chéo cuối. JWT_SECRET ngẫu nhiên tối thiểu 32 ký tự. SEED_DEMO=false.

## Production
Tách DB, tài khoản gửi thư, Cloudinary, JWT và miền web khỏi staging. Chạy node scripts/deploy-check.cjs production chỉ kiểm tra định dạng. Không tạo tài nguyên hay deploy bằng lệnh này. T074.17 cần phê duyệt riêng sau khi có minh chứng staging.

## Supabase PostgreSQL
Tạo project đúng vùng. Dùng kết nối TLS direct hoặc session pooler phù hợp Prisma. Tách tài khoản migration khỏi runtime. Xác nhận DBA cấp quyền tạo role vku_runtime theo migration và runtime có thể SET LOCAL ROLE. Kiểm tra bằng npm run db:check -- --runtime với user ứng dụng. Không sử dụng service role hoặc tài khoản bỏ qua RLS cho server.
