# Express TypeScript

npm ci, npm run build rồi npm start. Khi phát triển dùng npm run dev. PORT mặc định 3000. GET /api/health kiểm tra tiến trình và requestId. Endpoint này không kiểm tra kết nối dịch vụ ngoài. Xem [quy ước module](src/modules/README.md) và [hợp đồng](../specs/001-student-marketplace/contracts/README.md).

npm test biên dịch mã rồi chạy Jest với Supertest. npm run typecheck và npm run lint chạy riêng. prisma/migrations là vị trí dự kiến. Chưa tạo schema hoặc chạy migration. Giữ 24 ảnh minh họa theo [nguồn ảnh](DEMO_IMAGES.md).
