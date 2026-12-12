# Phase 1 · Đề nghị review TV1

Nhánh codex/tv1-foundation dựa trên caf083d. Xem SHA và minh chứng theo mã trong task-matrix.json. 19 subtask IN_REVIEW, chưa có PR. TV2 hoặc TV3 review phần chung trước khi ghi DONE.

## Kiểm tra ngày 12/12/2026
- Windows, PowerShell 7, Node 26.15.0, npm 11.21.3. Clone sạch tại f5f6a16. Cài npm ci trong backend và frontend.
- T001–002 đối chiếu tĩnh 27 FE, 67 API và bảng Flow. Chưa chạy điều hướng thật ngoài Launch. Xem docs/baseline.md và docs/FIGMA_HANDOFF.md.
- T003 xác thực schema và generate Prisma với URL PostgreSQL cục bộ dùng để kiểm tra cấu hình. Chưa tạo bảng hay kết nối Supabase.
- T004 kiểm tra expo install --check, Web export và Android bundle. Jest Expo thao tác nút trên LaunchScreen. Chưa cài APK, đo hiệu năng hoặc kiểm tra lưu trữ trên thiết bị.
- T005 kiểm tra ba cấu hình, không deploy staging hay production.
- docs/qa/check-bootstrap.ps1 đạt 5 test kho giả, 8 test backend, 8 kiểm tra Node phía frontend và 1 test React Native. Typecheck, lint và build đạt. Chuẩn hóa import Axios sau khi phát hiện 3 cảnh báo ESLint, chạy lại bộ FE đạt. Node có thể cảnh báo tự phát hiện ES module khi đọc TypeScript trong test.

## Kiểm tra lại từ gốc repo sau npm ci

```powershell
.\docs\qa\check-bootstrap.ps1
node docs/qa/check-environments.cjs
Set-Location frontend
npm run check:expo
.\node_modules\.bin\expo.cmd export --platform android --output-dir dist/check-android
```

Để kiểm tra Prisma, đặt DATABASE_URL bằng địa chỉ DB thử riêng như backend/.env.example rồi chạy npm run db:validate và npm run db:generate trong backend. Không đưa biến kết nối vào frontend.
