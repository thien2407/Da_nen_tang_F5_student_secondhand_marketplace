# Kết quả kiểm thử Chợ Sinh Viên · 12/12/2026

Bản review đủ cho team thao tác các luồng FE có dữ liệu mẫu. Chưa đủ để nghiệm thu ứng dụng thật. Không kết nối BE. Nguồn đối chiếu gồm [thiết kế gốc](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/?node-id=25-15), spec.md và user-stories-fe.md trong specs/001-student-marketplace của workspace.

## Phương pháp và giới hạn

Đã chạy một kịch bản chính cho từng FE01–FE27 trên web, gồm cả các bước bổ sung sau khi sửa. Đã kiểm tra lại riêng các nhánh bị ảnh hưởng ở bản build cuối. Không chạy lại toàn bộ 27 từ đầu sau mỗi lần thay đổi. 26 kiểm thử tự động chạy bằng npm test độc lập với các kiểm tra trình duyệt. TypeScript, lint, export web và export bundle Android đều thành công. Bundle Android chưa phải APK đã cài trên máy.

Đã đối chiếu bằng mắt 60 ID tham chiếu của bảng user story ở viewport 390 × 844, theo từng cặp ảnh thu nhỏ Figma và FE tương tác. Đây là kiểm tra bố cục phần đầu màn cùng kiểm tra thao tác trên các luồng chính. Chưa đối chiếu từng pixel, mọi vị trí cuộn hoặc toàn bộ 803 biến thể. Bảng cục bộ dùng /review/stories.html?group=1 tới group=6. Dấu * chỉ ảnh cache cũ. Ảnh xuất từ Figma được giữ cục bộ ngoài Git. Bảng nhiều iframe từng ghi lỗi MutationObserver không có URL nguồn. Chưa tái hiện lỗi đó trên tab chi tiết độc lập.

## Kết quả trên trình duyệt

| Story | ID đối chiếu | Kết quả quan sát |
|---|---|---|
| FE01 | 75, 1683 | Khách mở đúng Casio, nhắn tin chuyển sang đăng nhập. |
| FE02 | 89, 121, 150 | Email mẫu, hết hạn, gửi lại, hoàn thiện hồ sơ, chặn mở lại liên kết đã dùng. |
| FE03 | 75, 1683, 28460 | Đổi sang tài khoản khác không lộ hội thoại cũ. Hủy rồi xác nhận đăng xuất. |
| FE04 | 75, 107, 121 | Liên kết đặt lại 15 phút dẫn về đổi mật khẩu. Nhánh hết hạn cho gửi lại. |
| FE05 | 26480, 26996, 27167 | Lưu và đọc lại tên cùng trường ĐH Kinh tế. |
| FE06 | 27525 | Từ chối mật khẩu nhập lại khác nhau. Hai giá trị trùng đưa về đăng nhập. |
| FE07 | 27879, 28073, 28229, 28500 | Đổi tối/sáng, trở về từ trợ giúp, thử xác nhận sai và khôi phục tài khoản mẫu. |
| FE08 | 1683, 1734, 1757 | Danh mục điện tử có Laptop Dell. |
| FE09 | 1790, 1805 | Lọc theo trường, khu vực và ngân sách, giữ từ khóa khi quay lại, so sánh hai Casio, xóa lịch sử. |
| FE10 | 2172, 2192 | Đổi ảnh Casio, mở và đóng trình xem, giữ giá 350.000đ. |
| FE11 | 2172, 2209 | Hồ sơ Trần Khánh Linh quay lại đúng tin. |
| FE12 | 9734 | Bỏ lưu khi mất mạng, có một thay đổi chờ rồi kết nối lại. |
| FE13 | 27746, 29463, 29690 | Mở Casio đã xem khi ngoại tuyến, có cảnh báo dữ liệu cũ và nút kết nối lại. |
| FE14 | 2172, 11567 | Không lẫn nội dung chat giữa Casio và laptop. Mở lại Casio vẫn có tin vừa gửi. |
| FE15 | 2242 | Chặn ở 500 ký tự, thử minh chứng, để sau, gửi và chặn trùng. |
| FE16 | 2927, 3717, 4174, 4821 | Giữ tên, khu vực Hải Châu, danh mục, tình trạng. Từ chối 6 MB, đổi bìa, đủ 5 ảnh và chuyển giữa hai nháp. |
| FE17 | 4020, 4122 | Từ chối vẫn nhập tay, đồng ý dùng mô tả và danh mục mẫu. |
| FE18 | 4913, 5502, 13720 | Chỉnh sửa từ xem trước, xác nhận đăng và thấy tin vừa tạo. |
| FE19 | 13720, 13958, 14196, 14434 | Chuyển bốn thẻ, giữ tin và nháp. |
| FE20 | 16117, 16771 | Sửa tên, đánh dấu đã bán, mở bán lại đúng tin. |
| FE21 | 16801, 16918 | Hủy ẩn, xác nhận ẩn, mở bán lại, xóa khỏi danh sách. |
| FE22 | 11196, 11567, 12260, 12607 | Hủy chọn ảnh giữ nội dung, gửi lỗi và thử lại, gửi ảnh, nhận tin mẫu, ẩn cuộc trò chuyện. |
| FE23 | 17915, 18101, 18852 | Đọc tất cả về 0, lọc đã đọc/chưa đọc, mở chi tiết, bật/tắt push mẫu. |
| FE24 | 30596, 31008, 31334, 34611 | Từ chối thiếu lý do, khóa 3 ngày, hạn chế khiến chat chỉ đọc, khôi phục sớm. |
| FE25 | 31878, 32343, 33641 | Gỡ cần lý do, tin ngừng xuất hiện trong tìm kiếm. Thêm, tắt, bật và xóa danh mục thử. |
| FE26 | 32807, 33229 | R001 mở P14. Thử riêng hai nhánh REJECTED và RESOLVED, chặn thiếu lý do. |
| FE27 | 34200 | Nhật ký hiển thị lý do, thay đổi hạn chế, khôi phục, xử lý tin và báo cáo. |

## Đối chiếu 32 yêu cầu chức năng

| Mã FR | Có thể thử trong FE | Phần chưa nghiệm thu |
|---|---|---|
| 001, 022, 023 | Tài khoản mẫu, khách, hồ sơ, đăng xuất, email một lần 24 giờ hoặc 15 phút | Phiên, mật khẩu, thu hồi liên kết và quyền ghi phía dịch vụ |
| 002, 003, 005 | Biểu mẫu, giá, ảnh, chi tiết, trạng thái tin, quản lý đúng tin | Tệp thật, quyền chủ tin độc lập và cập nhật giữa hai thiết bị |
| 004, 004a, 014 | Danh mục, lọc, sắp xếp, xem thêm, lịch sử riêng tối đa 20 từ | Bộ nghiệm thu 30 tin và ưu tiên vị trí với dữ liệu thực |
| 006, 007, 016 | Cache, hàng đợi yêu thích, kết nối lại, ngăn đăng trùng cùng ID trong mô hình | Xung đột, lỗi từng tác vụ, hết phiên, mất phản hồi và đồng bộ thực |
| 008, 008a, 025, 025a | Chat gắn tin, gửi lại, ảnh mẫu, hạn chế, thông báo trong app, không tạo đơn | Hội thoại hai chiều trên thiết bị khác nhau, kiểm tra và nén ảnh thật, realtime, Expo Push |
| 009, 009a, 009b | Gợi ý theo mẫu, hỏi xin phép, tìm bằng từ khóa và ngân sách, so sánh | Mô hình trên máy, phân tích ảnh thực, độ chính xác và nội dung AI trực tuyến |
| 010, 011, 012, 013, 015 | Sáng/tối, tab, nhiều nháp, chặn thao tác khi mất mạng, kiểm tra trạng thái cục bộ | Bàn phím và camera thật, hướng ảnh, hiệu năng, cạnh tranh cập nhật |
| 017, 018, 018a, 019 | Chuyển vai demo, hạn chế, lý do R01–R07, xử lý và thông báo mẫu | Phân quyền độc lập, áp dụng tức thời trên mọi phiên, bảo mật danh tính giữa tài khoản |
| 020, 021 | Quản lý danh mục và xem nhật ký | Kiểm tra liên kết dữ liệu toàn hệ thống và nhật ký chống sửa |
| 024, 026 | Hồ sơ, trợ giúp, thông báo, chờ xóa 30 ngày và khôi phục | Tác động tới các tài khoản khác, thu hồi phiên và xử lý đến hạn phía máy chủ |

## Các sai lệch còn lại

Màn đăng nhập và xác thực có lựa chọn tài khoản mẫu. Một số biểu tượng, ảnh đại diện, minh họa, khoảng cách, biểu đồ quản trị và số lượng bản ghi khác Figma. Một số bộ chọn áp dụng ngay khi chạm. Danh sách và hộp thoại thay đổi theo dữ liệu thực tế trong phiên. Màn hạn chế dùng biểu mẫu chọn thời hạn theo đặc tả thay cho giá trị cố định trong ảnh cũ.

Chưa có căn cứ xác nhận đủ 6 yêu cầu phi chức năng và 25 tiêu chí SC. Ưu tiên kiểm tra Android trên APK đã ký, thử nhiều tài khoản đồng thời, mất mạng và mở lại, xử lý tệp, AI, phân quyền và push khi có dịch vụ. Xem [cách tái hiện theo story](FE_SPEC_AUDIT.md).
