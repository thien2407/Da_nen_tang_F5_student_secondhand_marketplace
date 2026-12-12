# Chợ Sinh Viên VKU

Ứng dụng React Native Expo và Express TypeScript cho chợ đồ cũ VKU. Nhánh TV1 gồm tài khoản, tin đăng, tìm kiếm, nháp SQLite và gợi ý từ ảnh bìa trên Android. Xem [hồi quy](docs/qa/regression.md), [triển khai](docs/deployment.md) và [điều kiện bàn giao](docs/qa/release.md).

## Chuẩn bị

Dùng Node.js 22.18 trở lên và npm. Bản kiểm tra trên Windows dùng Node 26.15.0. Mở hai terminal từ gốc repo.

### API

```powershell
Set-Location backend
npm ci
# Hoàn thành cấu hình trong backend/README.md trước khi chạy server
npm run db:generate
npm run build
npm start
```

Mở http://localhost:3000/api/health để kiểm tra data.status bằng ok và requestId. Có thể đặt PORT trong backend/.env. Cần PostgreSQL riêng đã migration và biến môi trường cho xác thực, gửi email và ảnh. Dùng npm run dev để phát triển.

### Ứng dụng

```powershell
Set-Location frontend
npm ci
npm run web
```

Dùng npm start cho Metro hoặc npm run android nếu đã thiết lập giả lập. npm run build:web xuất website vào frontend/dist. [Chi tiết frontend](frontend/README.md).

## Kiểm tra trước PR

Sau khi cài cả hai thư mục, dùng PowerShell 7 trên Windows chạy `.\docs\qa\check-bootstrap.ps1` từ gốc repo. [Kết quả và giới hạn](docs/qa/bootstrap.md).

Trong từng thư mục frontend và backend chạy npm run typecheck, npm run lint và npm test. Từ gốc repo chạy các lệnh sau.

```powershell
node specs/001-student-marketplace/assignments/check.cjs
node specs/001-student-marketplace/contracts/build.cjs
node --test docs/team/mock/repository.test.mjs
```

## Tài liệu

- [Thiết lập ba máy và prompt Codex](docs/team/README.md)
- [Phân công TV1, TV2, TV3](specs/001-student-marketplace/assignments/README.md)
- [Spec](specs/001-student-marketplace/spec.md) · [Plan](specs/001-student-marketplace/plan.md) · [Tasks](specs/001-student-marketplace/tasks.md)
- [Tài nguyên Figma](docs/design/README.md) · [Bản lưu mã cũ](docs/architecture/legacy.md)
- [Hợp đồng API](specs/001-student-marketplace/contracts/README.md) · [Kiến trúc](docs/architecture/README.md)


## Chọn môi trường

Trên từng máy, sao chép riêng backend/.env.example và frontend/.env.example thành .env trong thư mục tương ứng nếu chưa có. Giữ APP_ENV và EXPO_PUBLIC_APP_ENV cùng giá trị. Khởi động lại server và Expo sau khi đổi cấu hình. Không lưu thông tin đăng nhập hoặc URL cơ sở dữ liệu vào frontend.

| Môi trường | API của app | Dữ liệu |
|---|---|---|
| development | http://localhost:3000 trên web, IP LAN máy chạy Express trên thiết bị | http hoặc mock có nhãn |
| staging | HTTPS của server thử | http, tài khoản thử tách biệt |
| production | HTTPS của server đã duyệt | http, không SEED_DEMO |

Đặt EXPO_PUBLIC_API_ORIGIN là origin thuần. Axios thêm /api/v1. Các biến EXPO_PUBLIC được đóng gói vào app, cần xuất lại khi đổi. Không đưa đường dẫn API vào DATABASE_URL. Prisma dùng riêng backend/.env. Từ backend chạy npm run db:validate và npm run db:generate trước khi dùng client. Hai lệnh này không áp dụng migration.
