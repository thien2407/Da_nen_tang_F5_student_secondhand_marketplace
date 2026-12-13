# Quyền sửa và review

| Phạm vi | Phụ trách | Review |
|---|---|---|
| Spec Kit chung, CI/CD, schema, migration, lockfile, môi trường, bootstrap, navigation, core, shared, OpenAPI ghép | TV1 | TV2 hoặc TV3 theo module sử dụng |
| favorites, chat, notifications, modules/communication, socket-events.json | TV2 | TV1 |
| moderation, modules/administration | TV3 | TV1 |

TV2 giữ toàn bộ T038, gồm cả Viewed. TV1 tạo kết nối SQLite và bộ theo dõi mạng. TV2 cùng TV3 soạn hợp đồng trong tệp riêng. TV1 hợp nhất OpenAPI trên nhánh PR trước khi merge. Thay đổi chạm hai module cần cả hai người rà lại. Không tự cấp quyền quản trị GitHub. Đây là phân công nội bộ. Xem [quy trình Git](../../../docs/team/README.md).

F07-AI · TV1 phụ trách 12 mục T058 và 48 mục T061 trên tv1-gemini-ai, gồm hợp đồng modules/core/ai.json, kiểm tra Spec Kit, quota, backend, FE và QA. TV2 và TV3 giữ phạm vi cũ. Đã áp dụng migration 017 trên Staging. Cả 60 mục ở IN_REVIEW, chờ nghiệm thu Gemini và thiết bị.
