# Nghiên cứu kỹ thuật Chợ Sinh Viên

Ngày 12/12/2026. Các lựa chọn PL là đích thiết kế. Đối chiếu [đặc tả](spec.md), [Constitution 2.5.0](../../.specify/memory/constitution.md), [quy ước FE](../../frontend/AGENTS.md) và hai tệp package.json. Chưa đo hiệu năng hay kiểm thử dịch vụ.

Đánh giá mã cũ chỉ là bối cảnh. Sinh mã theo Specification và Plan đã duyệt.

## Cơ sở lựa chọn

| Mã | Quyết định và lý do | Phương án đã cân nhắc |
|---|---|---|
| PL-01A, PL-02A, PL-03A | Giữ chung kho mã, một Express chia module nghiệp vụ. Tái sử dụng FE Expo 58, React Native 0.88 và TypeScript. Nghiệm thu Android trước, giữ iOS và Web theo NFR-06. | Microservices tăng chi phí triển khai. Chuyển sang Flutter đòi hỏi dựng lại FE. Cần giảng viên xác nhận thay đổi nền tảng. |
| PL-04A, PL-05A, PL-06A | Chuyển dần Express 4 JavaScript sang TypeScript theo module, giữ REST JSON. OpenAPI mô tả cả phản hồi lỗi để kiểm tra tương thích. | NestJS cần đổi cấu trúc. Postman riêng lẻ khó đối chiếu kiểu dữ liệu giữa các ứng dụng. |
| PL-07A, PL-08A, PL-09A | Supabase PostgreSQL hỗ trợ quan hệ chủ tin, hội thoại và báo cáo. Đối chiếu schema trước khi dùng Prisma. Giữ RLS, kiểm thử quyền bằng vai trò thực của kết nối. | Kho đã dùng pg. Dùng Prisma Migrate cho bản sinh mới. |
| PL-10A, PL-24A | Chọn và kiểm tra ảnh bằng Image Picker, xử lý bằng Image Manipulator, dùng Cloudinary để phân phối nhiều kích thước. Kiểm tra JPEG, PNG hoặc WebP, 1–5 ảnh, tối đa 5 MB mỗi ảnh trước nén. | Supabase Storage tập trung hạ tầng. Ảnh gốc trên máy chủ tạo phụ thuộc vào đĩa triển khai. |
| PL-11A, PL-12B, PL-13A, PL-14A, PL-15A | Giữ React Navigation 7 và StyleSheet. Dùng token Material 3. Zustand tách phiên, bộ lọc và trạng thái hiển thị tin. TanStack Query lưu kết quả ca sử dụng. Axios nằm ở lớp Data. React Hook Form và Zod kiểm tra biểu mẫu. | Expo Router cần đổi cấu trúc màn hình. Dùng mỗi Zustand sẽ phải tự viết quy tắc làm mới dữ liệu. |
| PL-16A, PL-17A, PL-18B | Express quản lý cặp token, access trong bộ nhớ, refresh trong SecureStore trên di động. Đề xuất cookie HttpOnly cho web. Kiểm tra vai trò, chủ sở hữu, trạng thái tài khoản và tài nguyên ở mỗi lần ghi. | Supabase Auth giảm phần quản lý phiên. RBAC đơn thuần thiếu điều kiện CL-08 và BR-07. |
| PL-19A, PL-20B, PL-21B | Tận dụng Socket.IO 4 phía máy chủ, lưu trước khi phát sự kiện, đọc bù qua REST sau kết nối lại. Giữ nội dung chưa gửi để thử lại thủ công. Thông báo trong ứng dụng là nguồn chính, push bổ sung theo quyền thiết bị. | Supabase Realtime thay đường phát sự kiện. Tự gửi lại chat có thể trái ý người dùng khi quyền thay đổi. |
| PL-22B, PL-23B | AsyncStorage giữ tùy chọn nhỏ. SQLite giữ nháp, đường dẫn ảnh bền, tin đã xem và hàng đợi yêu thích theo tài khoản. Chỉ tự gửi thay đổi yêu thích theo thứ tự, giữ mã thao tác khi thử lại. | Cache trong bộ nhớ mất khi đóng ứng dụng. Tự đăng nháp vi phạm FR-012. |
| PL-25A, PL-26A, PL-27A, PL-28A, PL-29A | Dùng Express gọi Gemini để trích bộ lọc và tư vấn từ tin ACTIVE đã kiểm tra. Khi AI lỗi, dùng tìm kiếm thường nếu còn mạng, tìm trong cache khi mất mạng. ML Kit đóng gói sẵn phân loại ảnh ngoại tuyến. Mỗi lần gửi ảnh cho Gemini cần xác nhận riêng. | Chưa cần vector search, RAG hay huấn luyện mô hình. Đo độ chính xác ánh xạ nhãn theo SC-005 trước khi kết luận. |
| PL-30B, PL-31A | Dùng Jest, React Native Testing Library và Supertest, sau đó chạy thủ công FE01–FE30 trên môi trường tích hợp. | Kiểm tra thủ công đơn lẻ khó lặp lại lỗi đồng bộ và kiểm tra quyền. |
| PL-32A, PL-33A, PL-34A, PL-35A | Render chạy Express. Kiểm tra kết nối lại sau khởi động dịch vụ. EAS tạo APK demo, Fastlane tạo release ký theo nguyên tắc X. GitHub Flow yêu cầu review, Actions chạy lint, typecheck và test trên push và PR. | VPS cần tự vận hành. Expo Go đơn lẻ không chứng minh bản phát hành có mô hình cài sẵn. |

## Chuyển đổi và kiểm tra tương thích

Các lựa chọn đã chốt thay đổi tài liệu trước đó. Constitution 2.5.0 và đặc tả cập nhật thay thế các lựa chọn tương ứng của bản 2.2.0. Không xem quyết định thiết kế là bằng chứng đã di chuyển dữ liệu.

- **PL-10 và PL-16** thay lựa chọn Storage và Auth ở mục 1.1, phần Clarifications và CL-09. Lập bảng đối chiếu ID tài khoản, chủ tin, ảnh bìa, thứ tự và quyền đọc tệp. Thử trên bản sao SQLite và PostgreSQL. Kiểm tra email xác thực, đặt lại mật khẩu, thu hồi phiên và khôi phục trong 30 ngày. Với RLS, kiểm tra từng yêu cầu chỉ nhìn thấy dữ liệu được phép, kể cả khi dùng lại kết nối.
- **PL-19 và PL-20** thay CL-07. Giữ lịch sử và số chưa đọc khi chuyển kênh. Dùng cùng mã sự kiện để tránh đếm trùng. Thử từ chối quyền push, đổi tài khoản, đóng ứng dụng và đăng nhập lại. Tách tùy chọn push khỏi nghiệp vụ gửi tin.
- **PL-11** khớp gói FE đang dùng và chỉ dẫn React Navigation tại frontend/AGENTS.md. Kiểm tra quay lại, liên kết trực tiếp và bộ lọc theo SC-008.
- **Phạm vi sinh mới**. H04 — Lấy Specification làm chuẩn khi sinh mã mới. Hai bên thỏa thuận qua chat, giao nhận và thanh toán trực tiếp. Không đưa Orders, Offers có quy trình trả giá riêng hoặc Reviews vào phạm vi v1. Không xóa dữ liệu hay mã cũ. Kiểm tra dữ liệu thử và khả năng quay lui trong môi trường riêng.

Hai manifest chưa khai báo đủ thư viện đích. Kiểm tra tương thích với Expo 58 trước khi cài, đặc biệt với cầu nối ML Kit trên Android và iOS. Ghi phiên bản, nguồn, giấy phép mô hình và số đo theo thiết bị. Không suy ra khả năng chạy thực tế từ danh sách phụ thuộc.

## Quyết định bổ sung đã chốt ngày 12/12/2026

- PL-36A, 37A, 38B chọn Resend và Vercel với ba môi trường để tách bản thử khỏi dữ liệu thật. Không chọn SMTP tự quản hay gộp staging vào production.
- PL-39A–44A chia ứng dụng theo tính năng và module, dùng JSON thống nhất, /api/v1, Prisma Migrate và Pino để đối soát phiên bản, thay đổi dữ liệu và lỗi. Bản sinh mới chỉ yêu cầu API v1.
- PL-45B dùng log nội bộ trước khi cân nhắc Sentry. PL-46A, 47A dùng phiên bản, mã thao tác và hợp đồng sự kiện chung để xử lý mất phản hồi và tránh cập nhật trùng.
- PL-48A–50A dùng seed có thể lặp lại, Markdown, Mermaid và OpenAPI, sắp xếp P1–P3 theo phụ thuộc. Xem plan.md mục 4.23. Triển khai ML Kit trên máy, dùng Gemini khi có mạng.

## F07-AI · D01–D02

[Gemini 3.1 Flash-Lite](https://ai.google.dev/gemini-api/docs/models/gemini-3.1-flash-lite) qua Express giữ khóa ở máy chủ. [Structured Outputs](https://ai.google.dev/gemini-api/docs/structured-output) giúp chuyển yêu cầu tiếng Việt sang bộ lọc được kiểm tra. Tận dụng Catalog thay vì thêm embedding, vector search hay huấn luyện. Giữ ML Kit khi mất mạng. PostgreSQL giữ bộ đếm qua lần khởi động lại Render. Chưa xác nhận quota miễn phí hay chất lượng thực tế bằng yêu cầu sinh nội dung. Hoãn cá nhân hóa theo lịch sử.
