# Tham chiếu giao diện

Nguồn là [bản prototype đã lưu](../architecture/legacy.md), không phải lần xuất Figma trực tiếp. Kiểm tra [bàn giao Figma](../FIGMA_HANDOFF.md), [ghi chú FE](../../frontend/FIGMA_REVIEW.md) và Specification trước khi triển khai.

- screens.json liên kết 183 layout theo ID frame, kích thước gốc, nhãn mẫu, tài nguyên và chỉ số style. Các mảng kích thước giữ thứ tự từ test/figma-frames.json.
- tokens.json lưu palette, chiều rộng thiết kế 390 và 910 style gồm typography, khoảng cách và kích thước.
- assets.json liệt kê đủ 160 tệp tại frontend/assets/design. Có 152 tệp được layout tham chiếu trực tiếp. Giữ cả 8 tệp còn lại.
- navigation.json lưu 53 đích theo nhãn, liên kết cục bộ, timer và thông tin overlay. Quy tắc điều hướng động tra ở frontend/src/routes.ts trên nhánh lưu trữ.
- Đối chiếu [27 hành trình](../../specs/001-student-marketplace/user-stories-fe.md) khi tạo route thật. Các JSON tham chiếu không được nạp trong ứng dụng.
