# Chợ Sinh Viên VKU · Báo cáo kỹ thuật TV1

## Bài toán và phạm vi

Sinh viên cần tìm đồ cũ trong khuôn viên và soạn tin khi mạng chập chờn. Ứng dụng dùng Expo, API Express và PostgreSQL. Nháp được lưu trong SQLite trên thiết bị, không tự đăng khi có mạng. Web hỗ trợ tìm kiếm và xem tin. Các luồng chat và kiểm duyệt cần ghép với TV2 và TV3.

## Thiết kế và đồng bộ

[Ca sử dụng, ERD và kiến trúc](../architecture/tv1.md). Ảnh được xử lý cục bộ trước khi người dùng chọn đăng. Máy chủ kiểm tra quyền, khóa bản ghi và so phiên bản khi sửa. Xung đột trả HTTP 409 để tải lại. Trên ứng dụng native, SQLite giữ khóa idempotency và ID ảnh theo tài khoản, nháp và nội dung. Mở lại nháp rồi gửi cùng nội dung sẽ dùng lại khóa cũ. Web chỉ giữ khóa khi màn hình còn mở.

```mermaid
sequenceDiagram
  participant U as Người bán
  participant A as App
  participant D as SQLite
  participant S as API
  U->>A: Nhập tin
  A->>D: Lưu nháp và đường dẫn ảnh
  U->>A: Xác nhận đăng
  A->>S: Tải ảnh và gửi tin
  alt Đã xác nhận
    S-->>A: Thành công
    A->>D: Xóa nháp
  else Lỗi hoặc chưa rõ kết quả
    A-->>U: Giữ nháp và báo thử lại
  end
```

## Nhận diện và bảo mật

[ML Kit](../qa/image-labeling.md) chạy trong module Android, chọn nhãn khớp danh mục đang hoạt động. Người đăng tự quyết định. Không gửi ảnh đến Gemini. Ngưỡng 24/30 đúng và 27/30 trong 3 giây vẫn phải kiểm tra thực địa. Token được giữ theo nền tảng. Database tách quyền qua RLS.

## Kiểm chứng và phát hành

[Hồi quy](../qa/regression.md) gồm kiểm thử đồng thời và cô lập tài khoản. [Hiệu năng](../qa/performance.md) tách số liệu local khỏi thiết bị. [CI/CD và APK](../qa/release.md) yêu cầu CI đạt và chứng chỉ khớp. Trạng thái còn thiếu theo [đề cương](course-acceptance-checklist.md) gồm nghiệm thu điện thoại, staging, video và xác nhận bản ký.
