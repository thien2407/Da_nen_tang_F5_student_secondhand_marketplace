# Hiệu năng TV1

Dùng development build có cùng dữ liệu seed và ghi cả kết quả release để đối chiếu. Đặt màn hình 60 Hz, mở danh sách rồi chạy adb shell dumpsys gfxinfo vn.edu.vku.chosinhvien reset. Ghi Perfetto FrameTimeline, cuộn liên tục 30 giây, dừng trace, lọc surface của app. Đếm frame hiển thị khác nhau trong khoảng cuộn, chia 30, ngưỡng 58 FPS. Lưu trace kèm thiết bị, phiên bản, chủ đề sáng/tối. Không dùng số khung render JS thay thế frame hiển thị.

iOS chỉ đo khi có máy và bản dựng tương thích. Lặp 5 lượt khởi động nguội mỗi tài khoản, ghi thời gian đến thao tác được và cuộn bằng Instruments Animation Hitches. Chưa có kết quả iOS. Chrome thu nhỏ không đại diện iPhone.

Đo local bằng node backend/scripts/measure.cjs với TEST_DATABASE_URL thử riêng sau khi seed. Chạy scripts/web-smoke.cjs từ gốc với playwright-core trên NODE_PATH, Chrome và web build EXPO_PUBLIC_API_ORIGIN=http://127.0.0.1:37819. Script phục vụ SPA cổng 37820, thử tìm kiếm, reload và độ rộng hai viewport. Thời gian web từ điều hướng đến ô tìm kiếm, không đại diện cold start Android.

## Hai lượt thử local

| Chỉ số | Lượt 1 | Lượt 2 |
|---|---:|---:|
| GET /api/v1/listings, 20 yêu cầu liên tiếp, p50 | 5,20 ms | 4,92 ms |
| GET /api/v1/listings, p95 | 6,75 ms | 7,12 ms |
| Chrome 1366 × 768 đến ô tìm | 211 ms | 194 ms |
| Chrome 390 × 844 đến ô tìm | 179 ms | 171 ms |

Hai viewport đều tìm thấy Giáo trình 100, tải lại được /market và không tràn chiều ngang. Dùng Chrome headless, Express local, dữ liệu seed có ảnh SVG minh họa. Jest kiểm tra MemoTile bỏ qua render khi props giữ nguyên và render thêm một lần khi giá thay đổi. Chưa đo FPS hoặc tốc độ tải ảnh thật qua mạng.
