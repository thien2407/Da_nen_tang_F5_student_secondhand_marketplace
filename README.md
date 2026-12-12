# Chợ Sinh Viên VKU

Bộ khởi tạo React Native Expo và Express TypeScript cho ba thành viên. Frontend hiển thị màn hình khởi động. Backend có GET /api/health và trả lỗi 404 theo hợp đồng. Chưa có đăng nhập, giao dịch, kết nối cơ sở dữ liệu hoặc 67 API nghiệp vụ.

## Chuẩn bị

Dùng Node.js 22.18 trở lên và npm. Bản kiểm tra trên Windows dùng Node 26.15.0. Mở hai terminal từ gốc repo.

### API

```powershell
Set-Location backend
npm ci
npm run build
npm start
```

Mở http://localhost:3000/api/health để kiểm tra data.status bằng ok và requestId. Có thể đặt PORT trong backend/.env. Không cần tài khoản Supabase để chạy bộ khung. Dùng npm run dev để phát triển.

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
