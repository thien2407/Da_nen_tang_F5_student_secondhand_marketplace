# Chợ Sinh Viên · Expo

Chạy npm ci rồi npm start trong frontend. Dùng npm run web cho trình duyệt hoặc npm run android cho môi trường Android đã thiết lập. npm run build:web xuất vào dist. Chạy npm run typecheck, npm run lint và npm test trước khi gửi PR.

index.ts đăng ký App.tsx. src/app/bootstrap/AppRoot.tsx khởi tạo provider ở src/app/providers và navigator có kiểu ở src/app/navigation. LaunchScreen xác nhận ứng dụng có thể chạy độc lập với backend. Không dùng màn này làm kết quả nghiệm thu luồng mua bán.

Đặt mã mới theo [quy tắc feature](src/features/README.md). Tra [tài nguyên thiết kế](../docs/design/README.md) và [bàn giao](../docs/FIGMA_HANDOFF.md). Không nhập runtime prototype vào ứng dụng. Xem [mốc lưu trữ](../docs/architecture/legacy.md) khi cần đối chiếu.
