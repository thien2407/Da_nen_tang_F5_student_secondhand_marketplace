# Nhận diện ảnh bìa trên Android

Dùng [Google ML Kit Image Labeling](https://developers.google.com/ml-kit/vision/image-labeling/android), artifact com.google.mlkit:image-labeling:17.0.9 có model mặc định đi kèm. Đây là phiên bản thư viện. Không có số phiên bản độc lập của trọng số trong API. Tuân thủ [điều khoản ML Kit](https://developers.google.com/ml-kit/terms), giữ thông báo thư viện bên thứ ba khi phát hành. Không tách hay phân phối lại trọng số.

Ảnh JPEG cục bộ từ preparePhoto, cạnh dài tối đa 1600 px. Không gọi Gemini. Chỉ xét nhãn ≥0,75 khớp danh mục từ phản hồi gần nhất. Khi mất mạng, danh mục đã lưu có thể cũ. Máy chủ kiểm tra lại khi đăng. Web, iOS, Expo Go hoặc máy thiếu module vẫn cho chọn tay. Cần development build Android để xác nhận hoạt động.

Chạy node scripts/label-benchmark.cjs để lấy danh sách ứng viên. Kiểm tra nhãn bằng mắt, loại ảnh không phù hợp và bổ sung ảnh độc lập có quyền sử dụng đến đủ 30. Tải danh mục trước, đóng app, bật chế độ máy bay rồi mở lại trên Android thật. Ghi mỗi lần thử đầu tiên vào JSON gồm file, sha256, expected, reviewed, offline, physical, device, predicted (null nếu không gợi ý), ms từ chọn bìa tới kết quả. Không bỏ lượt sai.
