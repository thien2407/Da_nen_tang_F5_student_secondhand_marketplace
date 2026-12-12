# 5.16. Shared File Ownership

TV1 duyệt thay đổi schema.prisma, contracts/openapi.json, phiên đăng nhập, điều hướng, thành phần dùng chung, cấu hình môi trường, CI/CD và Spec Kit. TV1 quyết định merge. Khi TV1 là tác giả, thành viên dùng hợp đồng đó review chéo.

TV2 phụ trách module yêu thích, Outbox, chat, thông báo, hợp đồng sự kiện T041 và kiểm thử được giao. TV1 duyệt hợp đồng trước khi tích hợp.

TV3 phụ trách giao diện và dịch vụ quản trị, báo cáo, nhật ký và kiểm thử T070. TV1 chốt hợp đồng T063.

## SQLite
TV1 tạo lớp lưu trữ chung, bảng Viewed, cache tin đã xem và dọn sau 30 ngày. TV2 tạo FavoriteCache và Outbox, xử lý thử lại và xung đột. Phối hợp qua migration riêng, tránh sửa cùng một migration.

# 5.18. Git Collaboration Workflow

Mỗi người làm trên nhánh riêng theo nhóm việc. Ví dụ codex/tv1-foundation, codex/tv2-chat, codex/tv3-reports. Đây là tên đề xuất.

Mỗi subtask có một commit riêng kèm mã. Ví dụ feat(chat): [T043.04] xem trước ảnh trước khi gửi. Một PR có thể chứa nhiều commit.

TV1 review PR của TV2 và TV3. TV2 hoặc TV3 review phần TV1 viết theo module liên quan. TV1 điều phối merge sau khi kiểm tra CI, hợp đồng và minh chứng. Không đưa khóa dịch vụ vào Git.
