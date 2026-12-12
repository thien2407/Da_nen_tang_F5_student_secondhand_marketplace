# Hiệu năng TV1

Dùng development build có cùng dữ liệu seed và ghi cả kết quả release để đối chiếu. Đặt màn hình 60 Hz, mở danh sách rồi chạy adb shell dumpsys gfxinfo vn.edu.vku.chosinhvien reset. Ghi Perfetto FrameTimeline, cuộn liên tục 30 giây, dừng trace, lọc surface của app. Đếm frame hiển thị khác nhau trong khoảng cuộn, chia 30, ngưỡng 58 FPS. Lưu trace kèm thiết bị, phiên bản, chủ đề sáng/tối. Không dùng số khung render JS thay thế frame hiển thị.

iOS chỉ đo khi có máy và bản dựng tương thích. Lặp 5 lượt khởi động nguội mỗi tài khoản, ghi thời gian đến thao tác được và cuộn bằng Instruments Animation Hitches. Chưa có kết quả iOS. Chrome thu nhỏ không đại diện iPhone.
