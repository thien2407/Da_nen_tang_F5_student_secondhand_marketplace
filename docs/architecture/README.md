# Kiến trúc triển khai

Nhánh codex/clean-architecture tách từ [mốc lưu trữ](legacy.md). Nhánh codex/team-bootstrap giữ bản bàn giao trước khi dọn. Không trộn các entry point cũ vào module mới.

- Frontend dùng React Native và Expo. App khởi tạo provider và navigation. Tách presentation, domain và data theo từng feature.
- Backend dùng Express và TypeScript. Từng module tách controller, service và repository. Chưa dùng database cho kiểm tra tiến trình.
- Ưu tiên data-model.md và contracts trong specs/001-student-marketplace. Không dùng model Flutter hoặc bảng cũ để sinh schema mới.
- Trạng thái nhiệm vụ theo task-matrix.json. Bộ khung chưa phải bản hoàn thành chức năng.
