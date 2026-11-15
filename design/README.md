# Prototype Figma Chợ Sinh Viên

- Thiết kế: https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl
- Prototype người mua: https://www.figma.com/proto/3B2rAfrRxgiydTzeYTVBwl?node-id=4-2401&starting-point-node-id=4%3A2401
- Người bán và AI bắt đầu ở node 4:2734.
- Quản trị bắt đầu ở node 4:2836.
- Offline bắt đầu ở node 4:2882.

16 màn hình, 37 liên kết click, thành phần Material 3 và chữ có thể chỉnh sửa. Các trường có dữ liệu điền sẵn để minh họa. Luồng nhận hàng, chấp nhận giá và kết nối lại là mô phỏng prototype, không thao tác dữ liệu thật.

prototype.js là nguồn tạo màn hình bằng Figma Plugin API qua công cụ Figma đã kết nối. Chạy lại sẽ thêm bộ màn hình khác, không xóa bộ hiện tại. Import component key có thể phụ thuộc quyền truy cập Material 3 Design Kit của tài khoản.
