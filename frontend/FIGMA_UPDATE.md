# Review FE ngày 12/12/2026

> Tài liệu tham chiếu prototype. Các đường dẫn mã cũ trỏ về mốc lưu trữ. Xem [tài nguyên thiết kế](../docs/design/README.md).

[Thiết kế gốc](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/?node-id=25-15)

Mở / để vào trang chủ với dữ liệu mẫu. Dùng ?demo=0 để xem onboarding. Thao tác đăng tin, AI, quản trị và khôi phục tài khoản đều mô phỏng trên FE. Dữ liệu được lưu trên máy. Xem [kịch bản review và cách đặt lại](https://github.com/thien2407/Da_nen_tang_F5_student_secondhand_marketplace/blob/8c03a1e6675babfe01d34e1bd044860f0e4866b9/frontend/FE_SPEC_AUDIT.md).

Mở ?screen=0 để tìm theo tên hoặc mã. Danh mục có 803 mục gồm 183 frame cũ và 620 màn hình, hộp thoại, thông báo và biến thể bổ sung. Frame 2484 chỉ điều hướng nên được ẩn. Thêm &review=1 vào link từng màn để dừng tự chuyển.

| Link | Thao tác cần xem |
| --- | --- |
| ?screen=5118 | Thử lại, chờ đăng thành công |
| ?screen=31008 | Chọn Báo cáo ở thanh dưới |
| ?screen=33229 | Xem tin P14 hoặc bắt đầu xem xét rồi chọn kết quả |
| ?screen=1790 | Hỏi AI, tìm theo nhu cầu, xem gợi ý |
| ?screen=3717 | Thêm ảnh hợp lệ để đạt 5/5 |
| ?screen=28500 | Xác nhận đã hiểu, tiếp tục, thử khôi phục hoặc hết hạn |
| ?screen=31334 | Tạm khóa tài khoản, chọn loại, mức độ, lý do và thời hạn |

Dữ liệu lớp và liên kết được lưu trong src/prototype*.json. Các nhánh điều kiện dùng tình huống mẫu, chưa mô phỏng toàn bộ biến Figma. Một số ảnh và icon dùng lại tài nguyên có sẵn, gradient được giản lược. npm run review chỉ dựng trang đối chiếu từ 183 ảnh tham chiếu cũ.
