# TV2 · Đồng bộ yêu thích ngoại tuyến

Minh chứng cho **T076.16** trong [phân công Spec Kit TV2](../../specs/001-student-marketplace/assignments/member-2.md). Xem [kết quả kiểm thử và bàn giao](tv2-communication.md).

```mermaid
flowchart TD
    A["Lưu hoặc bỏ yêu thích"] --> B["SQLite xếp thao tác theo tài khoản"]
    B --> C["Màn đọc trạng thái lạc quan và báo chờ"]
    D["Mở app, có mạng hoặc đến hạn retry"] --> E["Lấy delta từ revision đã lưu"]
    B --> E
    E --> F["Áp dụng delta và đọc đầu hàng đợi"]
    F --> G["PUT với operationId và baseVersion"]
    G -->|Xác nhận| H["Ghi trạng thái server và bỏ thao tác trong một giao dịch"]
    G -->|Mất phản hồi hoặc lỗi tạm thời| I["Giữ operationId và baseVersion, lưu hạn retry"]
    G -->|409 xung đột phiên bản| J["Lưu bản ghi hiện tại và hiện lỗi"]
    J -->|Người dùng thử lại| K["Đổi operationId, lấy phiên bản mới"]
    K --> F
    I --> D
    H --> F
    E --> L["Làm mới cache khi kết thúc lượt"]
    H --> L
    M["Đổi tài khoản hoặc ngắt mạng"] --> N["Hủy lượt và lịch chạy cũ. Hàng đợi vẫn thuộc tài khoản cũ"]
```

- SQLite giữ dữ liệu tin đã xem theo tài khoản, lưu version và revision theo mục, dùng checkpoint riêng cho lần đọc delta. Kho hiển thị dữ liệu cục bộ ngay cả khi TanStack Query ở trạng thái offline.
- Người dùng có thể mở snapshot cục bộ và tìm theo tiêu đề. Nguồn trạng thái tin tích hợp có thể yêu cầu bỏ snapshot của tin không còn khả dụng. Dấu xóa yêu thích đồng bộ theo revision. Thao tác tự bỏ yêu thích vẫn giữ lịch sử xem đủ điều kiện.
- Kho ảnh loại tệp cũ ít dùng và giữ mục ghim theo adapter. Khi phần ghim vượt ngân sách, hàm trả `withinLimit: false` để bên gọi ghi nhận. Chưa đo cache thực tế trên thiết bị.
- Để tích hợp, TV1 cần cấp kết nối SQLite và nguồn thay đổi mạng, phiên đăng nhập và hook resume, adapter file, nguồn trạng thái tin, route REST và quyền DB. TV2 cần chạy lại luồng khi kill app, hai thiết bị và mất phản hồi sau khi phía máy chủ đã ghi.
