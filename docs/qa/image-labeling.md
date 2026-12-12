# Nhận diện ảnh bìa trên Android

Dùng [Google ML Kit Image Labeling](https://developers.google.com/ml-kit/vision/image-labeling/android), artifact com.google.mlkit:image-labeling:17.0.9 có model mặc định đi kèm. Đây là phiên bản thư viện. Không có số phiên bản độc lập của trọng số trong API. Tuân thủ [điều khoản ML Kit](https://developers.google.com/ml-kit/terms), giữ thông báo thư viện bên thứ ba khi phát hành. Không tách hay phân phối lại trọng số.

Ảnh JPEG cục bộ từ preparePhoto, cạnh dài tối đa 1600 px. Không gọi Gemini. Chỉ xét nhãn ≥0,75 khớp danh mục từ phản hồi gần nhất. Khi mất mạng, danh mục đã lưu có thể cũ. Máy chủ kiểm tra lại khi đăng. Web, iOS, Expo Go hoặc máy thiếu module vẫn cho chọn tay. Cần development build Android để xác nhận hoạt động.

Chạy node scripts/label-benchmark.cjs để lấy danh sách ứng viên. Kiểm tra nhãn bằng mắt, loại ảnh không phù hợp và bổ sung ảnh độc lập có quyền sử dụng đến đủ 30. Tải danh mục trước, đóng app, bật chế độ máy bay rồi mở lại trên Android thật. Ghi mỗi lần thử đầu tiên vào JSON gồm file, sha256, expected, reviewed, offline, physical, device, predicted (null nếu không gợi ý), ms từ lúc gọi adapter đến lúc nhận kết quả trên bản dev (không gồm thao tác chọn ảnh, lưu JPEG và vẽ giao diện). Không bỏ lượt sai.

## Bộ ảnh thử

24 ảnh từ [danh sách nguồn mẫu](../../backend/DEMO_IMAGES.md), thêm 6 ảnh theo [giấy phép Unsplash](https://unsplash.com/license). Chỉ dùng làm mẫu đánh giá. Nhãn khởi tạo theo loại sản phẩm. Rà lại từng ảnh trước khi chốt reviewed. Tệp JSON đầu ra phải giữ nguyên SHA-256 và nhãn dự kiến.

- [Sách 1585521550659-64a7cafb39e2](https://images.unsplash.com/photo-1585521550659-64a7cafb39e2?w=640&fit=max&fm=jpg&q=75)
- [Sách 1585521747230-516376e5a85d](https://images.unsplash.com/photo-1585521747230-516376e5a85d?w=640&fit=max&fm=jpg&q=75)
- [Sách 1604297992396-5df2499ba816](https://images.unsplash.com/photo-1604297992396-5df2499ba816?w=640&fit=max&fm=jpg&q=75)
- [Laptop 1593642632823-8f785ba67e45](https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=640&fit=max&fm=jpg&q=75)
- [Laptop 1600431282251-e52a61680bad](https://images.unsplash.com/photo-1600431282251-e52a61680bad?w=640&fit=max&fm=jpg&q=75)
- [Laptop 1538503399165-d2b195e0507c](https://images.unsplash.com/photo-1538503399165-d2b195e0507c?w=640&fit=max&fm=jpg&q=75)
