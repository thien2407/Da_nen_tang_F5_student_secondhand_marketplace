# Bàn giao ba máy

TV1 giữ nền tảng và tích hợp. TV2 sở hữu toàn bộ Phase 6–7 cùng một số ca QA. TV3 sở hữu Phase 11. Tên TV chỉ vai trò. Thống nhất tên người thật trong nhóm.

| Máy | Công việc | Bắt đầu | Lệnh từ gốc repo |
|---|---|---|---|
| [TV1](member-1.md) | 396 | T001.01–03, T003.01, T004, T005, T058.01 | node specs/001-student-marketplace/assignments/check.cjs TV1 |
| [TV2](member-2.md) | 125 | T035.01–03 và T041.01–05 | node specs/001-student-marketplace/assignments/check.cjs TV2 |
| [TV3](member-3.md) | 128 | T063.01–10 | node specs/001-student-marketplace/assignments/check.cjs TV3 |

Mở hướng dẫn Codex theo liên kết đầu mỗi danh sách. Đọc [bàn giao](integration.md), [quyền sửa](shared-ownership.md), [hợp đồng](../contracts/README.md) và [mock](../../../docs/team/mock/README.md).

- INDEPENDENT (57) bắt đầu từ tài liệu. Soạn hợp đồng riêng trước khi TV1 review.
- MOCK_READY (107) phát triển với kho giả sau khi thống nhất interface và có khung chạy tương ứng.
- DEPENDENCY_REQUIRED (206) cần đầu vào kỹ thuật.
- INTEGRATION (219) cần hệ thống, thiết bị hoặc bản dựng thật.

Đợt trong ma trận là thứ tự tích hợp dự kiến. Dù bắt đầu sớm, phải thỏa điều kiện task cha trước khi đóng việc. TV1 nhận 60 mục Gemini, ngoài 589 mục gốc. Mỗi người gửi SHA, PR và minh chứng. TV1 cập nhật trạng thái, đồng bộ tasks.md và task-matrix.json, chạy check.cjs --write khi đổi phân công hoặc đầu vào rồi kiểm tra lại.
