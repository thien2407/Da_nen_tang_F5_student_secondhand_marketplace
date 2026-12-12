# Review FE với dữ liệu mẫu · 12/12/2026

[Kết quả kiểm thử trên browser và đối chiếu 32 yêu cầu chức năng](REVIEW_RESULTS.md).

Mở [trang chủ](http://127.0.0.1:8086/) để xem demo. Cài đặt nằm trong **Cá nhân**. Từ đây có thể thử mất mạng, đổi tài khoản hoặc chọn vai quản trị viên. Muốn chạy lại từ đầu, vào **Cá nhân → Cài đặt → Đặt lại dữ liệu mẫu → Xác nhận đặt lại**. Thao tác này đặt lại tài khoản mẫu hiện tại. Tải lại trang vẫn giữ nháp.

Với các mã dưới đây, thêm `?screen=2927` vào URL để mở thẳng một màn. Nên đi từ trang chủ để giữ ngữ cảnh sản phẩm và người dùng. Thêm `&review=1` để xem bố cục Figma tham chiếu tĩnh. Các màn tương tác sử dụng bố cục React Native thích ứng và có thể khác bố cục tĩnh.

## Kiểm thử hồi quy trên web

- Từ đăng nhập mẫu, vào vai khách rồi bấm tên Casio. Đã mở đúng chi tiết, thao tác nhắn yêu cầu đăng nhập.
- Bấm thẻ Casio từ trang chủ. Chi tiết và chat giữ Máy tính Casio FX-580VN X, 350.000đ và Trần Khánh Linh.
- Gõ tên tin, chọn Hải Châu, tải lại và xem trước. Tên và khu vực được giữ. Đã thử lưu thêm nháp B rồi mở lại nháp A.
- Tạm khóa từ hồ sơ quản trị. Biểu mẫu trống bị chặn. Chọn Spam, mức vừa, nhập lý do và 3 ngày rồi kiểm tra nhật ký và khôi phục sớm.
- Dán 510 ký tự vào báo cáo. Biểu mẫu giới hạn 500/500. Bác bỏ R001 không có lý do bị chặn. Nhập lý do chuyển sang REJECTED.

## Kịch bản review

Cột cuối là kết quả mong đợi để team thử. Chưa nghiệm thu toàn bộ trường hợp biên trên thiết bị.

| Mã | Bắt đầu | Thao tác và kết quả mong đợi |
|---|---|---|
| FE01 | 75 | Tiếp tục với tư cách khách, xem tin, thử lưu hoặc nhắn để mở đăng nhập. |
| FE02 | 89 | Nhập email mẫu, gửi yêu cầu, mở liên kết hoặc thử hết hạn rồi gửi lại. |
| FE03 | 26480 | Đổi tài khoản mẫu. Kiểm tra nháp và chat tách riêng. Trong Cài đặt thử hủy đăng xuất và xác nhận. |
| FE04 | 107 | Thử hết hạn rồi gửi lại và mở email mẫu để đặt mật khẩu. |
| FE05 | 26996 | Chỉnh sửa họ tên và trường, lưu, mở lại. Khu vực của nháp không đổi. |
| FE06 | 27525 | Thử hai giá trị khác nhau, sau đó nhập trùng từ 8 ký tự. Quay về đăng nhập. Không dùng mật khẩu thật. |
| FE07 | 27879 | Thử đổi giao diện, trợ giúp, hủy yêu cầu xóa, sai mật khẩu mẫu hoặc khôi phục trong 30 ngày. Thử hết hạn cuối cùng. |
| FE08 | 1683 | Chọn Đồ điện tử và kiểm tra danh sách đang bán. |
| FE09 | 1790 | Tìm, lọc giá, trường, khu vực, sắp xếp, mở tin và quay lại. Trong Hỏi AI nhập “Máy tính dưới 400 nghìn” và so sánh hai tin đầu. |
| FE10 | 1683 | Mở Casio, đổi ảnh, mở trình xem, quay lại đúng tin. |
| FE11 | 2172 | Xem trang người bán và tin đang bán của người đó. |
| FE12 | 26480 | Mô phỏng mất mạng, mở yêu thích, bỏ lưu, xem hàng đợi, kết nối lại. |
| FE13 | 26480 | Xem một tin trước, mô phỏng mất mạng rồi mở Sản phẩm đã xem. |
| FE14 | 1683 | Mở hai sản phẩm khác nhau, nhắn mỗi tin và mở lại từ hộp thư. |
| FE15 | 2242 | Chọn R01–R07, nhập tối đa 500 ký tự, thêm minh chứng mẫu. Thử Để sau, gửi và gửi trùng. |
| FE16 | 2927 | Nhập một phần, thêm ảnh, đổi bìa, chọn khu vực, lưu nháp. Từ Quản lý tin chọn Soạn tin mới để giữ nhiều nháp. |
| FE17 | 2927 | Thêm ảnh, chọn AI, dùng gợi ý hoặc chọn tay. Thử từ chối và đồng ý gợi ý mô tả. |
| FE18 | 2927 | Điền dữ liệu mẫu, xem trước, xác nhận đăng, đợi chuyển sang danh sách. |
| FE19 | 13720 | Kiểm tra các thẻ trạng thái, nháp và tin bị gỡ. |
| FE20 | 13720 | Sửa tin, đánh dấu đã bán, mở bán lại đúng tin. |
| FE21 | 13720 | Hủy và xác nhận ẩn, mở lại, xóa mềm. Tin bị gỡ cần quản trị viên khôi phục. |
| FE22 | 11196 | Mở hội thoại, soạn tin, thử hủy chọn ảnh, gửi, mô phỏng tin đến và ẩn phía mình. |
| FE23 | 17915 | Chọn chưa đọc, mở tin nhắn, đọc tất cả, thử bật tắt thông báo đẩy mẫu. |
| FE24 | 31008 | Tìm người dùng, chọn loại, mức độ, thời hạn và lý do, khôi phục sớm. |
| FE25 | 31878 | Chọn tin, cảnh báo hoặc gỡ kèm lý do. Trong Danh mục thử tạo, sửa, tắt, bật, xóa danh mục chưa dùng. |
| FE26 | 32807 | R001 mở P14. Bắt đầu xem xét rồi bác bỏ hoặc xử lý có lý do. |
| FE27 | 34200 | Xem nhật ký chỉ đọc sau thay đổi quản trị. |

## Phạm vi

- Kiểm tra tự động bằng npm test, npm run typecheck và npm run lint. Đã xuất bản web cục bộ và bundle Android. Chưa chạy thử Android hoặc iOS trên thiết bị.
- Dữ liệu nằm trong AsyncStorage của từng thiết bị. Các tài khoản mẫu có bộ dữ liệu riêng, không đồng bộ nhiều người dùng. Luồng quản trị thao tác trong bộ dữ liệu đang review. Cờ demo và chuyển vai không bảo vệ API.
- Gửi email, xác thực, AI, tệp ảnh, mất mạng, đồng bộ, tin đến và push đều mô phỏng. Tìm kiếm tiếng Việt dùng từ khóa và ngân sách. Ảnh lấy từ tài nguyên mẫu. Chưa kiểm chứng quyền hệ điều hành, nén tệp thật hoặc thực thi ngoại tuyến khi đóng app.
- Danh mục 803 mục bao gồm nhiều biến thể tĩnh. Kiểm thử 27 user story tập trung vào màn tương tác, chưa đối chiếu từng biến thể với Figma.
