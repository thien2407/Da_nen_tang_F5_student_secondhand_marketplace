# Chợ Sinh Viên · Spec Kit

- Đọc docs/team/README.md. Trong PowerShell đặt $env:SPECIFY_FEATURE='001-student-marketplace' và $env:SPECIFY_FEATURE_DIRECTORY='specs/001-student-marketplace' trước khi dùng script Spec Kit trên nhánh codex/.
- Dùng .specify/memory/constitution.md và specs/001-student-marketplace/ làm cơ sở sinh mã. Tra prototype từ docs/architecture/legacy.md và docs/design. Không sao chép runtime cũ. Đọc thêm frontend/AGENTS.md khi làm FE.
- Xác định TV1, TV2 hoặc TV3 theo yêu cầu người dùng. Kiểm tra assignee trong task-matrix.json, assignments/shared-ownership.md và assignments/integration.md trước khi sửa. Không chạy toàn bộ 649 task trong một phiên. T058 và T061 thuộc TV1 trên tv1-gemini-ai. Chỉ implement sau khi duyệt Analyze.
- Soạn riêng theo contracts/README.md. TV1 ghép OpenAPI. Mỗi subtask một commit có mã. Ghi minh chứng thật và phân biệt kết quả mock. Không chứa bí mật, .env cá nhân, khóa ký hay dữ liệu thực trong Git.
- Dùng node specs/001-student-marketplace/assignments/check.cjs và node specs/001-student-marketplace/contracts/build.cjs để kiểm tra bàn giao. Khi hợp đồng đang soạn, dùng --validate và báo nếu bản ghép cần TV1 đồng bộ. Chạy thêm kiểm thử của module đã thay đổi.
