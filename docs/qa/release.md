# Nghiệm thu Android

Preview dùng profile preview trong frontend/eas.json, trỏ đúng origin staging qua biến EXPO_PUBLIC_API_ORIGIN của EAS preview. Chạy npx eas-cli@latest build --platform android --profile preview từ frontend sau khi có staging và quyền gửi bản dựng. Kiểm tra bản Preview chạy độc lập không cần Metro. Chưa có APK Preview.

## GitHub Environment android-release

Chỉ cho phép main được bảo vệ và yêu cầu reviewer. Thêm secrets KEYSTORE_BASE64, STORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD. Thêm variables SIGNING_SHA256 (hex SHA-256 của chứng chỉ, viết thường không dấu hai chấm) và API_ORIGIN (HTTPS production). Không dùng khóa debug, không gửi khóa qua chat. Giữ bản sao khóa mã hóa và thủ tục khôi phục ngoài Git. Chưa xác nhận GitHub Environment.

## CI/CD
```mermaid
flowchart LR
  A[Manual dispatch on main] --> B[Contracts, FE, BE, PostgreSQL]
  B --> C[Protected environment]
  C --> D[Prebuild and Fastlane]
  D --> E[Verify signing certificate]
  E --> F[APK and checksum by SHA]
```
Workflow chỉ lưu artifact nội bộ. Không tự deploy hoặc gắn tag.

Chạy workflow Verify Android release thủ công trên main sau duyệt. Xác nhận commit, SHA256SUMS và tải APK đã qua kiểm tra chứng chỉ. Chạy lại trên môi trường thử riêng với test lỗi, build lỗi và thiếu khóa. Cả ba trường hợp phải không có artifact.

Xác minh apksigner verify --verbose --print-certs app-release.apk. Đối chiếu fingerprint với bản tin cậy. Chỉ cài lên thiết bị thử sau khi khớp, dùng adb install -r app-release.apk. Kiểm tra mở app không cần Metro.

Ghi versionName, versionCode, commit, URL artifact và SHA-256 vào biên bản. Sau nghiệm thu và phê duyệt phát hành, gắn tag có chú thích đúng commit đã dựng. Không dùng lại tag của bản khác.

## Bảng chạy thử
Ghi model, OS, SHA, bản dựng và kết quả từng bước. Kiểm tra adb devices trước khi cài. Mở app lần đầu, từ chối rồi cấp quyền camera, khởi động lại. Phân biệt bản dev cần Metro với APK độc lập.

Đăng ký bằng email thử, mở đúng link xác minh, đăng nhập, đóng mở lại và đăng xuất. Thử sai mật khẩu và link hết hạn. API local kiểm thử bằng mail giả lập, chưa kiểm tra hộp thư Resend.

Người bán nhập nháp ngoại tuyến, đổi bìa và mở lại. Kết nối mạng không được tự đăng. Xem trước, gửi đúng một lần, người mua tìm theo giá và từ khóa, kiểm tra ảnh, trạng thái bán và ẩn.

Người mua báo cáo. TV3 kiểm tra hàng đợi và duyệt. Quản trị viên gỡ tin, người bán không tự khôi phục, người mua không mở chat mới. Chưa có dịch vụ kiểm duyệt hoàn chỉnh.

Yêu cầu xóa có xác thực lại. Kiểm tra xóa nháp cục bộ và chặn phiên cũ. Thử khôi phục trước hạn và từ chối sau hạn trên hai tài khoản tách biệt. Không chỉnh đồng hồ hệ thống thật.

Website cần kiểm thử Preview trên HTTPS. Tại local đã kiểm tra hai viewport, lọc theo từ khóa và tải lại /market. Chưa có link Vercel xác nhận.

## Tồn đọng
Chưa đủ dữ liệu để duyệt phát hành. Chờ TV2 cho chat và thông báo, TV3 cho kiểm duyệt, đo thiết bị thật, staging, tài khoản dịch vụ và quy trình ký. T058 và T061 giữ nguyên.

Bốn tài khoản seed gồm người bán, người mua, quản trị và người bị khóa. Xác minh bằng node backend/scripts/demo-roles.cjs trên DB thử. Mật khẩu fixture không đăng nhập được. Demo tương tác cần tài khoản riêng qua luồng đăng ký và xác minh, quyền quản trị do người phụ trách môi trường cấp.

## Bàn giao TV1

- [Dự án EAS](https://expo.dev/accounts/trongnd1695/projects/cho-sinh-vien)
- [Mã và hướng dẫn](../../README.md)
- [API](../api.md)
- [Báo cáo kỹ thuật](../academic/tv1-report.md)
- [Đo hiệu năng](performance.md)
- [Triển khai](../deployment.md)

Chưa có URL public đã nghiệm thu, video hoặc tag release.

## Android development · 13/12/2026

[EAS build 0909de65](https://expo.dev/accounts/trongnd1695/projects/cho-sinh-vien/builds/0909de65-52d0-4507-807f-eb33031fb344) đã FINISHED. [Tải development APK](https://expo.dev/artifacts/eas/rRl_D7kHPj2fsGyjsWp7n0a0d1FksdfwEPpXBGULP84.apk). Tên gói vn.edu.vku.chosinhvien 1.0.0 (1). Dùng frontend ở mốc 26e75e0 làm nguồn native với EAS_NO_VCS, không gửi backend. Các chỉnh sửa JS sau đó dùng Metro trên nhánh hiện tại.

Cài trên máy Android thử rồi chạy npx expo start --dev-client từ frontend, thiết bị kết nối được máy chạy Metro. Khi kiểm tra không mạng, tách thử ngắt mạng sau lúc nạp JS khỏi thử khởi động nguội hoàn toàn offline. Cần bản Preview đóng gói JS cho phép thử thứ hai. Chưa nghiệm thu chữ ký phát hành, camera hay lượt chạy thật.

Lần prebuild Windows trong thư mục TEMP bị kẹt và đã dừng. Build EAS độc lập đã biên dịch vku-labeler bằng Gradle. Không chỉnh tay mã Android do Expo sinh.

Kiểm tra trực tiếp APK tải từ EAS, 264.735.771 byte. SHA-256 `D81EC329C284CD001DE7294A6F85ABB030C437D4B2BB961E01E2AD943B20AF8E`. Kho APK chứa assets/mlkit_label_default_model/mobile_ica_8bit_with_metadata_tflite (3.042.638 byte). Chuỗi trong AndroidManifest.xml có vn.edu.vku.chosinhvien và android.permission.CAMERA, không có android.permission.RECORD_AUDIO. SHA-256 tệp dùng để đối chiếu bản tải về, chưa kiểm tra chứng chỉ release.
