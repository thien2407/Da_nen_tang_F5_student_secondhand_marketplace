# Đối chiếu giao diện Chợ Sinh Viên

Ngày 12/12/2026 · [Figma, trang All Screens & Prototype](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/?node-id=25-15)

## Ghi chú cho team review FE

**Demo đang bật mặc định.** Mở ứng dụng để vào thẳng B01. Luồng khởi động bỏ qua màn chào, giới thiệu, đăng nhập, đăng ký và xác minh email. Các mục bảo mật tài khoản, đổi mật khẩu và đăng xuất được ẩn trong demo.

| Cần xem | Đường dẫn trên máy đang chạy FE |
| --- | --- |
| Trang chủ sinh viên | `/?demo=1` |
| Tổng quan quản trị mẫu | `/?demo=1&screen=30596` |
| Luồng gốc từ màn chào, gồm đăng xuất | `/?demo=0` |
| Đăng nhập mẫu | `/?screen=75` |

Để khôi phục mặc định trên web và mobile, đổi `teamReviewDefault` thành `false` trong [prototypeMode.ts](src/prototypeMode.ts) rồi chạy lại ứng dụng. Trang đối chiếu Figma vẫn hiển thị các màn gốc.

**Phạm vi review** gồm điều hướng, nút bấm, quay lại, đóng hộp thoại và trạng thái giao diện. Đăng tin, chat, yêu thích, thông báo, AI, đồng bộ và quản trị dùng dữ liệu hoặc trạng thái mô phỏng. Khi tích hợp BE, cần kiểm tra riêng xác thực, phân quyền và lưu dữ liệu. Cờ demo chỉ điều khiển giao diện.

**Các luồng đã bổ sung cho bản demo**

- Lưu sản phẩm từ trang chủ cập nhật danh sách, bộ đếm và màn quản lý yêu thích trong cùng phiên.
- D11 mở lại bước đăng tin khi bấm “Thử lại”. “Chỉnh sửa thông tin” mở biểu mẫu đăng bán.
- Tab “Báo cáo” ở K02 mở K06. K07 hiển thị đúng báo cáo đã chọn và chuyển báo cáo chờ xử lý sang “Đang xem xét” trong phiên demo. Chi tiết tin đăng dùng mã sản phẩm của báo cáo.

## Phạm vi

Đã đưa 183 frame vào bản đối chiếu. Dữ liệu đo bằng Figma MCP gồm 88 frame trong bảng kiểm tra và 95 lớp phủ bổ sung trong `src/overlaySizes.json`. Tệp `test/figma-frames.json` dùng số sau tiền tố `226:` làm khóa. Mỗi dòng lưu chiều rộng, chiều cao, chiều cao thanh trạng thái và chiều cao khung cuộn theo đơn vị thiết kế. Hai trường cuối bằng 0 cho hộp thoại.

- 81 màn hình kích thước 390 × 844. Thanh trạng thái cao 44, riêng nhóm quản trị cao 47. Phần đáy cao 34.
- 3 bảng chọn rộng 390 và 4 hộp thoại rộng 358. Chiều cao tùy nội dung.
- Đối chiếu tĩnh dữ liệu Figma đã lấy khi chuyển đổi với JSON hiện tại cho thấy đủ 828 lượt tham chiếu ảnh hoặc biểu tượng theo từng frame và có nội dung của 2.279 lớp văn bản đơn giản. Phép so sánh bỏ qua thanh hệ thống và vùng bấm vô hình. Số liệu này không xác nhận vị trí hiển thị, ngắt dòng hoặc tương tác.

## Kiểm tra từng frame

Mở [bảng đo từng màn](http://127.0.0.1:8086/review/audit.html) sau khi chạy `npm run review`. Trang đo bốn frame cùng lúc, mỗi frame trong một cửa sổ 390 × 844. Đợi bộ đếm đủ số ảnh đã nạp rồi chọn tên màn để xem hai bản cạnh nhau. Mỗi lần mở lại trang sẽ chạy lại phép đo.

- Cột vùng chữ đếm các phần tử văn bản nhìn thấy có đủ diện tích để lấy mẫu. Công cụ kiểm tra độ tương phản của vùng tương ứng trên PNG Figma để tìm các vị trí có thể bị lệch. Công cụ không đọc nội dung trong ảnh và không đo độ giống nhau theo phần trăm.
- Cột ảnh lỗi chỉ đếm thẻ ảnh đã tải xong nhưng không có kích thước tự nhiên. Ảnh nền và ảnh chưa tải xong cần kiểm tra riêng.
- Cột vượt khung liệt kê cả nhãn trong thanh cuộn ngang và dòng văn bản được rút gọn. Đối chiếu thủ công trước khi kết luận. F01 có dấu ba chấm trong cả hai bản. H01, H02, K04 và K06 có bộ lọc vượt chiều rộng ban đầu.

Đã thử A02 → A03 → A04 → A06, đổi ảnh số 3 ở C01, mở báo cáo từ tùy chọn sản phẩm, chọn thư viện minh chứng và quay lại bằng Để sau. Đã kiểm tra ô mô tả C05 với 8 và 501 ký tự. Bộ đếm nhận 8/500 và 500/500. Chưa gửi báo cáo.

Trang đối chiếu cục bộ tại [review](http://127.0.0.1:8086/review/#1683) hiển thị ảnh gốc cạnh bản React Native Web trong khung cố định. Chọn **Chồng ảnh** và kéo thanh độ mờ để kiểm tra vị trí. Các màn hình có bộ đếm thời gian sẽ đứng yên trong chế độ này. Hộp thoại được hiển thị riêng khi chọn trực tiếp để so với ảnh gốc. Dùng ứng dụng chính để kiểm tra hành vi mở, đóng và chuyển trạng thái.

1. Trong Figma, chọn frame cần đối chiếu rồi xuất PNG ở 1× hoặc 2×. Đặt tên ảnh theo mã node, ví dụ `1683.png` hoặc `226-1683.png`. Có thể xuất một nhóm màn hình để kiểm tra trước.
2. Chạy `npx expo export --platform web` và `npm run review -- <thư-mục-ảnh>` trong thư mục `frontend`. Nếu để ảnh trong `.expo/refs`, dùng `npm run review`. Công cụ cũng đọc bộ JSON cũ chứa các cặp mã frame và PNG base64.
3. Chạy `npx expo serve --port 8086` rồi mở [trang đối chiếu](http://localhost:8086/review/) hoặc [bảng đo](http://localhost:8086/review/audit.html). Bộ đếm thể hiện số ảnh đã nạp. Ảnh toàn màn hình dùng khung 390 × 844. Ảnh cắt riêng lớp phủ được đặt theo kích thước và vị trí lớp phủ tương ứng.

Lưu ảnh xuất cục bộ. Không phát hành thư mục `dist/review` cùng ứng dụng.

## Các điểm đã sửa

- Lượt đo cuối trên web ghi nhận 183 frame, 1.671 vùng chữ và 0 thẻ ảnh tải lỗi. Còn một cảnh báo ở F01 do dòng xem trước có dấu ba chấm giống Figma. Đã kiểm tra cuộn và lọc H01, H02, K04, K06. Công cụ phân biệt vùng cuộn ngang hợp lệ với lỗi tràn khung. Đã thử thêm mở và hủy đính kèm F02, mở tùy chọn trò chuyện và chuyển H01 → H02 → H01.
- Sửa câu hướng dẫn A07, căn nút và thanh đáy B06, thu khung nhãn danh mục B01, điều chỉnh khoảng cách các bộ lọc E01, F01, G01–G04, H01–H02. Đồng bộ nhãn ảnh C01 với ảnh được chọn và giới hạn mô tả C05 ở 500 ký tự.
- Lỗi MutationObserver cũng xuất hiện khi mở hai iframe HTML tĩnh không có JavaScript trong trình duyệt tích hợp. Không thấy lỗi này khi thử trực tiếp bốn màn vừa sửa. Hộp thoại chọn ảnh minh chứng C05 còn dùng câu mô tả về ảnh đại diện trong dữ liệu thiết kế.
- Giới hạn khung web theo kích thước gốc, dành chỗ cho thanh hệ thống trên web và dùng safe area thật trên thiết bị.
- Bỏ khoảng trống đáy lặp ở K01, K02, K04, K06 và K08. Đặt kích thước riêng cho bảng chọn và hộp thoại.
- Giữ tỉ lệ ảnh được đánh dấu contain hoặc cover và giới hạn một dòng cho nhãn tương ứng.
- Bổ sung lớp phủ lồng nhau, bộ lọc giá và danh mục, sắp xếp, chọn trường, khu vực, xác nhận đăng tin và thao tác trên dữ liệu mẫu.
- Nút Bắt đầu ngay ở A04 mở A06. Bỏ qua và Đã có tài khoản mở A05.

## Kiểm tra trước khi duyệt

Ngày 12/12/2026 đã rà 183 cặp ảnh Figma lưu cục bộ và React Native Web ở tỉ lệ 18%. Kiểm tra thêm B01, D11 và thông báo C-X01 ở kích thước gốc. Khoảng trống trước nút Thử lại ở D11 có trong thiết kế. Đã sửa nền C-X01, nhãn trợ năng khu vực ở B01 và cách hiển thị lại các lựa chọn trường và khu vực.

Đã chạy `npm test` (10/10), `npm run typecheck` và `npm run lint`. Cần kiểm tra thêm ngắt dòng, độ đậm chữ, phần dưới vùng cuộn, các luồng tương tác khác và thiết bị thật. Trước khi duyệt, chạy thêm `npx expo export --platform all`.

Khi kiểm thử trực quan, chọn khung 390 × 844 và mở từng mã bằng `?screen=<mã>`. Kiểm tra thêm ở chiều rộng 360 và 430.

| Mã | Vị trí cần kiểm tra ở khung gốc |
| --- | --- |
| 19 | Ảnh minh họa rộng 358, cao 300. Chân trang bắt đầu ở y = 670. |
| 75 | Hai ô nhập và nút hiện mật khẩu. Bàn phím không che thao tác gửi. |
| 1683 | Lưới bốn danh mục mỗi hàng. Thanh điều hướng bắt đầu ở y = 730. |
| 2172 | Ảnh chính vuông, bốn ảnh nhỏ. Thanh liên hệ bắt đầu ở y = 742. |
| 2927 | Vùng cuộn cao 634. Thanh thao tác bắt đầu ở y = 734. |
| 26480 | Thẻ hồ sơ, số liệu và huy hiệu tin nhắn. |
| 30596 | Thanh tiêu đề bắt đầu ở y = 47. Thanh điều hướng bắt đầu ở y = 730. |

Các biến thể trạng thái, overlay và hành vi có điều kiện của prototype chưa được chuyển đầy đủ. Dữ liệu vẫn là mẫu cục bộ.



## Kiểm tra luồng trên bản web dùng dữ liệu mẫu

- D01 → D08 → hộp thoại đăng bán → Kiểm tra lại giữ nguyên bản xem trước. Chỉnh sửa quay về D01. Đã thử Hủy bản nháp → Tiếp tục chỉnh sửa hai lần qua hai lớp hộp thoại. Xác nhận đăng bán chuyển qua D09, D10 rồi về B01.
- B01 → Yêu thích → Quản lý → Xong → Cá nhân. Trong luồng gốc (`?demo=0`), hủy đăng xuất giữ màn cá nhân. Xác nhận đăng xuất trở về A05 và tiếp tục bằng khách vào B01.
- J05 → Kết nối lại → J06 → J07 chạy bằng bộ hẹn giờ. J07 còn hiển thị 3 đang chờ. Cần xác minh trạng thái hàng đợi.
- A05 cho phép đi tiếp khi chưa nhập thông tin. D01 trống vẫn tới D08 với sản phẩm mẫu. Các bước trên kiểm tra điều hướng, chưa xác nhận nghiệp vụ hoặc kết nối máy chủ.
