# Kiểm chứng bộ khởi tạo · 12/12/2026

Kiểm tra trên bản clone riêng, Windows, PowerShell 7.6.9, Node 26.15.0, npm 11.21.3. Đã chạy npm ci trong frontend và backend. Chạy lại từ gốc bằng PowerShell 7 trên Windows với lệnh .\docs\qa\check-bootstrap.ps1. Script dùng pwsh.exe cùng phiên bản để chạy kiểm tra Spec Kit.

| Phạm vi | Kết quả |
|---|---|
| Spec Kit | 589 mã duy nhất, không có vòng phụ thuộc, 74 điểm bàn giao |
| API | 67 thao tác khớp ma trận và bản ghép |
| Mock Repository | 5/5 ca đạt |
| Express | TypeScript, ESLint và build đạt. Jest + Supertest 2/2. Chạy dist/server.js với PORT=37892, GET /api/health trả HTTP 200 và data.status = ok |
| Expo | TypeScript, ESLint, 2/2 kiểm tra cấu trúc và tài nguyên đạt. Expo Web export thành công |
| Android | Chạy npm exec --offline -- expo export --platform android --output-dir dist-android trong frontend. Xuất bundle Hermes thành công |

Không dùng dữ liệu thật. Chưa cài APK trên thiết bị, chưa kiểm thử giao diện bằng thao tác người dùng, chưa build iOS. Các kiểm tra trên không nghiệm thu 589 subtask. Lần cài npm có cảnh báo gói phụ thuộc gián tiếp cũ và script cài đặt. Không thay đổi chính sách cài đặt toàn máy.
