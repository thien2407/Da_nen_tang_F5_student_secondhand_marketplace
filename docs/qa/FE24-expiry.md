# FE24 và kiểm duyệt · 14/12/2026

TV1 kiểm tra local. Không đánh dấu nghiệm thu Staging từ kết quả này.

| Ca | Thiết lập và tiêu chí | Kết quả |
|---|---|---|
| FE24.02 | Quản trị → tài khoản USER đang hoạt động. Nhập lý do, loại vi phạm, mức độ, chọn hạn ngắn. So thời gian xem trước với quyết định và /me. Thử riêng ngày, ngày giờ, ngày sai và quá khứ. | Đạt local. Chỉ ngày dùng 23:59 giờ địa phương. PostgreSQL lưu đúng thời điểm do API nhận. |
| FE24.03 | Giữ phiên của USER. Trong hạn duyệt, lưu yêu thích, đọc chat được. Đăng tin và gửi chat bị chặn. Chờ qua hạn, không chọn khôi phục sớm, không đăng nhập lại. Gửi tin và đăng bán thành công. | Đạt API local, đồng hồ thực 5 giây. Hai lượt chạy hàm xử lý hết hạn chỉ sinh một thông báo. Làm mới chat qua sự kiện kiểm tra bằng mô phỏng. |
| K04/K05 | Tin đã xóa chỉ xem chi tiết, không yêu cầu tải ảnh hoặc hiện nút gỡ. Tin đang bán được xử lý sau đăng. | Đạt Web với API mô phỏng tại 320×640, 390×844, 768×1024, 1366×768. Form FE24.02 cũng thử ở bốn cỡ này. |

Vô hiệu hóa thu hồi phiên, không dùng thay cho FE24.02 hoặc FE24.03. Khi kiểm tra thủ công dùng hai phiên riêng và tài khoản thử. Hạn ngắn được làm tròn xuống phút hiển thị. Quyền do máy chủ kiểm tra ngay khi có yêu cầu, thông báo có thể đến sau lượt xử lý nền kế tiếp (chu kỳ 60 giây).
