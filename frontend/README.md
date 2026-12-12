# Chợ Sinh Viên · Expo

Chạy npm ci rồi npm start trong frontend. Dùng npm run web cho trình duyệt hoặc npm run android cho môi trường Android đã thiết lập. npm run build:web xuất vào dist. Chạy npm run typecheck, npm run lint và npm test trước khi gửi PR.

index.ts đăng ký App.tsx. src/app/bootstrap/AppRoot.tsx khởi tạo provider ở src/app/providers và navigator có kiểu ở src/app/navigation. LaunchScreen xác nhận ứng dụng có thể chạy độc lập với backend. Không dùng màn này làm kết quả nghiệm thu luồng mua bán.

Đặt mã mới theo [quy tắc feature](src/features/README.md). Tra [tài nguyên thiết kế](../docs/design/README.md) và [bàn giao](../docs/FIGMA_HANDOFF.md). Không nhập runtime prototype vào ứng dụng. Xem [mốc lưu trữ](../docs/architecture/legacy.md) khi cần đối chiếu.

## Development build

Dùng Node 24, npm ci rồi sao chép .env.example vào .env riêng. Chọn http để kết nối API, mock chỉ dành cho development. EXPO_PUBLIC_API_ORIGIN không có /api/v1. Điện thoại cần địa chỉ có thể truy cập máy Express. Dùng HTTPS nếu hệ điều hành chặn HTTP. Chạy npx expo start --dev-client sau khi cài development build. Bật Metro khi thử bản này. Muốn thử mở app đã đóng hoàn toàn trong chế độ máy bay cần APK có bundle độc lập.

Xem [dự án EAS](https://expo.dev/accounts/trongnd1695/projects/cho-sinh-vien) và [đánh giá nhãn ảnh](../docs/qa/image-labeling.md). Khi thay module native cần dựng lại app. Không đưa khóa backend vào EXPO_PUBLIC.
