# Chợ Sinh Viên VKU · Lộ trình F06–F15

Mốc F05 · c5790a1. [Phân loại F03](F03.md) gồm 65 BLOCKED và 2 IN_PROGRESS bên cạnh 522 IN_REVIEW. Đây là kế hoạch, trạng thái nghiệm thu nằm trong [Task Matrix](../../specs/001-student-marketplace/task-matrix.json).

TV1 chủ trì tích hợp, dịch vụ, AI, phát hành và nghiệm thu. TV2 phụ trách offline, chat, push và minh chứng hai thiết bị. TV3 phụ trách quản trị, phân quyền và hỗ trợ báo cáo. Dự kiến 10–15 ngày làm việc song song nếu đủ thiết bị và quyền truy cập.

Mỗi thay đổi có commit riêng, kiểm tra lại và lưu kết quả theo SHA, môi trường, thiết bị. Duyệt phương án trước khi sửa UI và lưu ảnh đối chiếu sau khi sửa. F06 được duyệt riêng. Mọi thay đổi Staging, triển khai và phát hành cần duyệt riêng. T058 và T061 mở lại theo D01–D16, TV1 phụ trách 60 subtask bổ sung, iOS tùy điều kiện.

## Thứ tự tiếp tục sau thử sơ bộ ngày 13/12/2026

1. F06–F07. PR #14 đã merge tại 9e0ed23, Supabase Staging đủ 17 migration. Rà PR #15 cùng các commit QA local trước khi xin duyệt merge. Kiểm tra F07.08–10 về đồng bộ, danh mục, khu vực và dữ liệu demo.
2. F08–F09. Ưu tiên kiểm tra Web, API và DB bằng tài khoản thử. Xác minh lại secret, email, ảnh, realtime và deep link. Làm song song Firebase, FCM và hai thiết bị. APK Preview fadcad3d đã ký, chưa thử cài máy.
3. F10–F11. Kiểm tra chức năng A–E và rà Figma theo từng luồng. Sau khi tích hợp các phần còn lại, chạy F10.F theo [danh sách AI](US6.md#nghiem-thu-ai). T058 và T061 đều IN_REVIEW.
4. F12–F15. Đo ML Kit, hiệu năng, bảo mật và AI. Đối soát Spec Kit, kiểm tra phát hành, hoàn thiện bàn giao. Chỉ triển khai Production khi được duyệt riêng.

## F06 · Tích hợp source

- F06.01 · Kiểm tra SHA, CI, review và xung đột PR #14
- F06.02 · Chuyển Draft sang Ready for Review
- F06.03 · Merge bằng merge commit, giữ lịch sử 127 commit và ghi chú lộ trình
- F06.04 · Đồng bộ main local bằng fast-forward
- F06.05 · Xác nhận CI đúng SHA merge trên main
- F06.06 · Rà PR và nhánh cũ, giữ lại khi chưa duyệt xóa
- F06.07 · Xác nhận build web và backend từ main

## F07 · Supabase Staging

- F07.01 · Đọc lịch sử và kiểm tra kết nối
- F07.02 · Đối chiếu 16 migration cùng checksum, mốc H06.1 là 7
- F07.03 · Kiểm tra schema drift, quyền và trùng danh mục trước 011
- F07.04 · Xác minh backup và rollback
- F07.05 · Áp dụng migration còn thiếu sau khi duyệt
- F07.06 · Đối chiếu bảng, index, khóa ngoại, constraint
- F07.07 · Kiểm tra RLS và role runtime
- F07.08 · Thử transaction và đồng bộ offline
- F07.09 · Chuẩn bị danh mục và khu vực
- F07.10 · Xác nhận dữ liệu demo cách ly

## F07-AI · Gemini

Đã triển khai migration 017 và ký APK Preview. Chờ thử Gemini qua Staging và chạy trên thiết bị. Giữ nghiệm thu ML Kit. Xem [Plan](../../specs/001-student-marketplace/plan.md).

## F08 · Backend và Web Staging

- F08.01 · Thay secret đã lộ trước khi mở thử nghiệm
- F08.02 · Kiểm tra biến môi trường
- F08.03 · Triển khai Render theo SHA đã duyệt
- F08.04 · Thử health và CORS
- F08.05 · Thử Cloudinary
- F08.06 · Thử Resend xác thực và đặt lại mật khẩu với người nhận được phép
- F08.07 · Thử Socket.IO
- F08.08 · Triển khai Vercel Preview
- F08.09 · Thử reload, URL và deep link
- F08.10 · Xác nhận FE dùng API và database thật

## F09 · Firebase và Android

- F09.01 · Xác minh Firebase project
- F09.02 · Đối chiếu package Android
- F09.03 · Cấp google-services.json qua EAS File
- F09.04 · Thiết lập FCM v1 riêng
- F09.05 · Xác nhận EAS Environment
- F09.06 · Build Development
- F09.07 · Thử native dependencies
- F09.08 · Kiểm tra token và quyền
- F09.09 · Bật push Staging sau khi đủ điều kiện
- F09.10 · Build Preview APK
- F09.11 · Cài hai thiết bị
- F09.12 · So khớp dữ liệu Android và Web

## F10 · Nghiệm thu 30 User Stories FE

- F10.A · Đăng ký, email, đăng nhập, khôi phục mật khẩu, hồ sơ, quản lý phiên và vòng đời tài khoản
- F10.B · Nháp, ảnh, đăng tin, chỉnh sửa, trạng thái, quản lý, tìm lọc, phân trang và xung đột hai máy
- F10.C · Cache offline, yêu thích, khôi phục, retry, chống trùng và cách ly tài khoản
- F10.D · Chat, ảnh, chưa đọc, reconnect, push, đổi tài khoản và nhiều thiết bị
- F10.E · Báo cáo, kiểm duyệt, danh mục, trạng thái tài khoản, phân quyền và lịch sử

- F10.F · Tìm theo câu, tư vấn, so sánh, duyệt ảnh và mô tả. Thử từ chối, hết lượt, lỗi và chế độ thủ công.

## F11 · UI/UX theo Figma

- F11.01 · Đối chiếu screen
- F11.02 · Đối chiếu flow
- F11.03 · Màu, chữ và khoảng cách
- F11.04 · Thành phần dùng chung
- F11.05 · Thanh điều hướng
- F11.06 · Loading và skeleton
- F11.07 · Trạng thái trống và lỗi
- F11.08 · Sáng và tối
- F11.09 · Web responsive
- F11.10 · Safe Area và bàn phím
- F11.11 · Chuyển động và phản hồi
- F11.12 · Kích thước màn hình
- F11.13 · Tiếng Việt
- F11.14 · Khả năng tiếp cận

## F12 · AI, hiệu năng và bảo mật

- F12.A · ML Kit offline trên thiết bị thật, 30 ảnh, đúng ít nhất 24 và ít nhất 27 trong 3 giây, thử chọn thủ công
- F12.B · Đo khởi động, FPS, ảnh, cache, SQLite, bộ nhớ, API và Render sau thời gian nghỉ
- F12.C · Rà secret, JWT, phiên, phân quyền, RLS, giới hạn upload, log, xử lý lỗi, khôi phục và dependency

## F13 · Nghiệm thu Spec Kit

- F13.01 · Constitution
- F13.02 · Specification
- F13.03 · Clarify
- F13.04 · Checklist
- F13.05 · Plan
- F13.06 · Tasks
- F13.07 · Đối chiếu 9 US và 30 FE
- F13.08 · Đối chiếu 649 subtask
- F13.09 · Đối chiếu API contract
- F13.10 · Gắn SHA, minh chứng và trạng thái
- F13.11 · Chạy Spec Kit Analyze
- F13.12 · Đồng bộ GitHub và Google Docs sau duyệt

## F14 · Production và phát hành

- F14.01 · Chốt v1.0.0
- F14.02 · Cấu hình Production
- F14.03 · GitHub Secrets
- F14.04 · Ký APK
- F14.05 · Kiểm thử pipeline và các ca bị chặn
- F14.06 · Triển khai Production sau duyệt riêng
- F14.07 · Build Signed Release APK
- F14.08 · Xác minh chữ ký
- F14.09 · Cài máy sạch
- F14.10 · Thử rollback
- F14.11 · Tag và GitHub Release
- F14.12 · Theo dõi log và quota
- F14.13 · Đóng task phát hành có minh chứng

## F15 · Bàn giao

- F15.01 · README, môi trường, chạy FE/BE, build APK, triển khai và rà file thừa
- F15.02 · Báo cáo bài toán, yêu cầu, Spec Kit, kiến trúc, ERD, API, offline, realtime, AI, UI, kiểm thử, phân công và giới hạn
- F15.03 · Tài khoản và dữ liệu demo, video, slide, kịch bản, phản biện và QR website/APK

## Điều kiện bàn giao

Web HTTPS, API thật, APK độc lập, offline, chat, push, ML Kit, UI và phân quyền đạt nghiệm thu. CI xanh, không còn lỗi nghiêm trọng, đủ 30 FE trong 9 US và 649 dòng đã đối soát. Mọi ngoại lệ phải có lý do và phê duyệt. Đủ README, báo cáo, video và liên kết tải đã thử.
