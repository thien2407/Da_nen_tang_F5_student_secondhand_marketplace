# Express TypeScript

npm ci, npm run build rồi npm start. Khi phát triển dùng npm run dev. PORT mặc định 3000. GET /api/health kiểm tra tiến trình và requestId. Endpoint này không kiểm tra kết nối dịch vụ ngoài. Xem [quy ước module](src/modules/README.md) và [hợp đồng](../specs/001-student-marketplace/contracts/README.md).

npm test biên dịch mã rồi chạy Jest với Supertest. npm run typecheck và npm run lint chạy riêng. Schema và migration nằm trong prisma/. Giữ 24 ảnh minh họa theo [nguồn ảnh](DEMO_IMAGES.md).

## Cấu hình local

Từ backend sao chép .env.example thành .env riêng. Đặt APP_ENV=development, PORT, DATABASE_URL, JWT_SECRET ngẫu nhiên tối thiểu 32 ký tự, APP_ORIGIN là HTTPS origin chính xác của website, RESEND_API_KEY, MAIL_FROM và CLOUDINARY_URL riêng. Không ghi bí mật vào repo. Cài dependencies rồi chạy npm run db:generate trước khi build. Server thật kiểm tra cấu hình mail ngay khi khởi động. Với kiểm thử không gửi thư, dùng scripts/test-market.cjs theo [hướng dẫn](../docs/qa/regression.md).
