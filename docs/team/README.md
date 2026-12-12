# Bắt đầu làm việc trên ba máy

Nhánh bàn giao là codex/clean-architecture. Sau khi PR được duyệt và merge, dùng main làm gốc. Không tạo nhánh mới từ bản main cũ thiếu Spec Kit.

## Cài bản bàn giao trên máy mới

Cần Git, PowerShell và Node 22.18+ hỗ trợ chạy ví dụ TypeScript. Các kiểm tra bàn giao dưới đây dùng thư viện chuẩn. Chúng chưa cài hay chạy ứng dụng Expo và Express.

```powershell
git clone --branch codex/clean-architecture https://github.com/thien2407/Da_nen_tang_F5_student_secondhand_marketplace.git
Set-Location Da_nen_tang_F5_student_secondhand_marketplace
$env:SPECIFY_FEATURE='001-student-marketplace'
$env:SPECIFY_FEATURE_DIRECTORY='specs/001-student-marketplace'
.\.specify\scripts\powershell\check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks
node specs/001-student-marketplace/assignments/check.cjs
node specs/001-student-marketplace/contracts/build.cjs
node --test docs/team/mock/repository.test.mjs
```

Nếu đã clone, giữ lại công việc dở trên nhánh riêng, fetch origin và tạo nhánh công việc từ origin/codex/clean-architecture trước khi merge hoặc origin/main sau merge. Đặt lại hai biến SPECIFY_FEATURE và SPECIFY_FEATURE_DIRECTORY trong mỗi phiên PowerShell. feature.json là trạng thái cục bộ.

Xem [chạy FE và BE](../../README.md) để kiểm tra hai ứng dụng sau khi cài.

## Chọn đúng một nhánh mới cho máy của mình

| Máy | Lệnh tại bản bàn giao | Hướng dẫn |
|---|---|---|
| TV1 | git switch -c codex/tv1-foundation | [Prompt TV1](../../specs/001-student-marketplace/assignments/prompts/member-1.md) |
| TV2 | git switch -c codex/tv2-contracts | [Prompt TV2](../../specs/001-student-marketplace/assignments/prompts/member-2.md) |
| TV3 | git switch -c codex/tv3-contracts | [Prompt TV3](../../specs/001-student-marketplace/assignments/prompts/member-3.md) |

Mở Codex tại gốc repo. Kiểm tra .agents/skills và dùng hướng dẫn đúng máy. [Phân công](../../specs/001-student-marketplace/assignments/README.md) · [Quyền sửa](../../specs/001-student-marketplace/assignments/shared-ownership.md) · [API](../../specs/001-student-marketplace/contracts/README.md) · [Mock](mock/README.md).

## Phối hợp Git

1. Kiểm tra git status và git config user.name, git config user.email trước khi commit. Mỗi thành viên dùng danh tính của mình. Chỉ stage các tệp thuộc subtask. Ví dụ git commit -m "docs(chat): [T041.02] mô tả hợp đồng tin nhắn".
2. Push nhánh cá nhân bằng git push -u origin HEAD. Mở PR nhắm main khi bộ bàn giao đã merge. Nếu bắt đầu trước, đồng bộ origin/main và kiểm tra diff PR chỉ chứa phần việc của mình. Không push thẳng lên main.
3. TV2 và TV3 tách hợp đồng theo thư mục. Dùng build.cjs --validate khi soạn. TV1 đồng bộ nhánh PR với bản chung mới nhất, ghép bằng build.cjs --write rồi chạy kiểm tra mặc định trước khi merge. Xử lý lần lượt các thay đổi bản ghép.
4. TV1 duyệt PR của TV2, TV3. TV2 hoặc TV3 review PR của TV1 theo phạm vi. Khi thay đổi chạm quyền, schema hoặc hợp đồng dùng chung, ghi rõ tác động và chờ review. Một PR có thể chứa nhiều commit riêng. Không squash nếu cần giữ một commit cho mỗi subtask.
5. TV1 ghi SHA, PR và minh chứng vào ma trận khi đóng việc. Dùng môi trường phát triển tách biệt. Không chạy production nếu chưa có phê duyệt riêng.

Các quyền ở đây là quy ước làm việc. Chủ repo quản lý quyền GitHub và bảo vệ nhánh theo tài khoản thực.
