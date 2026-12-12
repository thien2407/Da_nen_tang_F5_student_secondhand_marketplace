# Hiệu năng TV1

Dùng development build có cùng dữ liệu seed và ghi cả kết quả release để đối chiếu. Đặt màn hình 60 Hz, mở danh sách rồi chạy adb shell dumpsys gfxinfo vn.edu.vku.chosinhvien reset. Ghi Perfetto FrameTimeline, cuộn liên tục 30 giây, dừng trace, lọc surface của app. Đếm frame hiển thị khác nhau trong khoảng cuộn, chia 30, ngưỡng 58 FPS. Lưu trace kèm thiết bị, phiên bản, chủ đề sáng/tối. Không dùng số khung render JS thay thế frame hiển thị.
