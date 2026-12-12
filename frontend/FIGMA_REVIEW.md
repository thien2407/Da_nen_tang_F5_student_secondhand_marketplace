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

## Vị trí cần bổ sung theo 27 User Stories

Các ghi chú ngày 12/12/2026 dựa trên mã giao diện và CL-01–CL-15. “Sửa” chỉ nội dung lệch đặc tả, “Bổ sung” chỉ phần cần thêm, “Tích hợp” cần dữ liệu hoặc dịch vụ thật, “Kiểm tra” là ca cần chạy lại. Các mục này chưa được nghiệm thu trên thiết bị.

Tra [tiêu chí nghiệm thu và mã yêu cầu](../specs/001-student-marketplace/user-stories-fe.md). Xem [điều hướng](src/routes.ts), [lọc sản phẩm](src/catalog.ts) và [lọc thông báo](src/railFilters.ts). Bấm mã màn hình để mở tệp tham chiếu. Khi đổi nhãn, kiểm tra cả điều hướng phụ thuộc vào nhãn.

| US | Loại | Vị trí trên giao diện | Thay đổi và cách kiểm tra |
|---|---|---|---|
| FE01 | Tích hợp | [75](src/screens/75.json) → [1683](src/screens/1683.json), nút tiếp tục với tư cách khách | Giữ đường xem chi tiết. Khi khách bấm tim, đăng bán, nhắn tin hoặc báo cáo, yêu cầu đăng nhập trước khi ghi dữ liệu. |
| FE02 | Tích hợp | [89](src/screens/89.json) → [121](src/screens/121.json), dòng email và nút gửi lại | Thay email mẫu bằng địa chỉ vừa đăng ký. Thử email ngoài trường, liên kết hết hạn và gửi lại. Chỉ xác nhận quyền sở hữu email. |
| FE03 | Tích hợp | [75](src/screens/75.json) và [28460](src/screens/28460.json), đăng nhập và xác nhận đăng xuất | Hiện lỗi sai mật khẩu hoặc mất mạng. Khi đăng xuất, kiểm tra tài khoản tiếp theo không thấy yêu thích, nháp hay hội thoại của tài khoản cũ. |
| FE04 | Bổ sung | [107](src/screens/107.json) → [121](src/screens/121.json) → [135](src/screens/135.json), luồng quên mật khẩu | Phân biệt email đặt lại mật khẩu với email đăng ký. Thêm trạng thái liên kết hết hạn và nút xin liên kết mới. |
| FE05 | Tích hợp | [27167](src/screens/27167.json) → [29321](src/screens/29321.json) và [29348](src/screens/29348.json), trường học và khu vực | Lưu hai lựa chọn độc lập. Mở lại hồ sơ để kiểm tra. Không tự suy ra nơi giao dịch của tin từ trường học. |
| FE06 | Tích hợp | [27525](src/screens/27525.json), nút xác nhận đổi mật khẩu | Báo lỗi tại trường nhập. Chỉ về đăng nhập sau khi đổi thành công và kiểm tra mật khẩu cũ bị từ chối. |
| FE07 | Bổ sung | [27879](src/screens/27879.json) → [28500](src/screens/28500.json) và màn đăng nhập [75](src/screens/75.json) | Trước khi xóa, cảnh báo mất nháp ngay, yêu cầu mật khẩu và hiển thị hạn khôi phục 30 ngày. Từ màn đăng nhập, cho khôi phục trước hạn và báo khi hết hạn. |
| FE08 | Tích hợp | [1683](src/screens/1683.json) → [1734](src/screens/1734.json) → [1757](src/screens/1757.json), lưới danh mục | Đọc danh mục hiện hành, lọc tin ACTIVE, thêm trạng thái trống và tải thêm. Kiểm tra danh mục vừa tạo ở 33641. |
| FE09 | Bổ sung | [1790](src/screens/1790.json) → [1805](src/screens/1805.json), bộ lọc [1860](src/screens/1860.json) và vị trí [1941](src/screens/1941.json) | Thêm lối vào tư vấn AI cạnh ô tìm kiếm. Kết hợp trường với khu vực giao dịch trong catalog.ts. Giữ bộ lọc khi quay lại và cho tìm thủ công khi AI lỗi. |
| FE10 | Tích hợp | [2172](src/screens/2172.json) → [2192](src/screens/2192.json), ảnh chính và thanh liên hệ | Dùng ảnh bìa và thứ tự ảnh của đúng tin. Khi bấm liên hệ, kiểm tra lại trạng thái và báo rõ nếu không thể tạo chat mới. |
| FE11 | Tích hợp | [2172](src/screens/2172.json) → [2209](src/screens/2209.json), thẻ người bán | Mở theo mã người bán của tin. Ẩn dữ liệu riêng tư và xử lý hồ sơ đã ngừng công khai khi tài khoản chờ xóa. |
| FE12 | Tích hợp | Nút tim, danh sách [9734](src/screens/9734.json) và hàng đợi [29725](src/screens/29725.json) | Đồng bộ trạng thái giữa thẻ tin, chi tiết và danh sách. Kiểm tra thao tác thêm rồi bỏ khi mất mạng, đóng và mở lại ứng dụng. |
| FE13 | Kiểm tra | [27746](src/screens/27746.json), [29463](src/screens/29463.json) → [29690](src/screens/29690.json) và [30470](src/screens/30470.json) | Kiểm tra riêng lịch sử và danh sách lưu ngoại tuyến. Hiển thị thời điểm lưu, ảnh thay thế và lỗi đồng bộ. Thử lại trên 30470 phải cập nhật đúng thao tác. |
| FE14 | Tích hợp | [2172](src/screens/2172.json) → [11567](src/screens/11567.json), nút nhắn người bán | Truyền mã tin và hai bên. Nhấn hai lần vẫn mở cùng hội thoại. Chặn tự nhắn và chỉ tạo hội thoại mới với tin ACTIVE. |
| FE15 | Bổ sung | [2242](src/screens/2242.json), danh sách lý do và nút gửi | Đối chiếu đủ R01–R07, nhất là lý do giá không chính xác. Giữ ảnh minh chứng tùy chọn. Báo rõ khi tự báo cáo hoặc đã có báo cáo đang xử lý. |
| FE16 | Sửa | [2927](src/screens/2927.json) và [3717](src/screens/3717.json), hướng dẫn ảnh và bộ đếm | Đổi “1 đến 6 ảnh” và “4/6” thành giới hạn 5 ảnh với bộ đếm theo số thực. Chặn ảnh thứ 6 hoặc trên 5 MB trước nén. Lưu khu vực, ảnh bìa và thứ tự vào nháp. |
| FE17 | Bổ sung | [4020](src/screens/4020.json) → [4122](src/screens/4122.json) → [4174](src/screens/4174.json), nhận diện và kết quả | Tách phân loại trên máy khỏi phân tích trực tuyến. Xin phép trước khi gửi ảnh bìa, cho sửa mô tả và giữ lựa chọn thủ công khi AI lỗi. |
| FE18 | Kiểm tra | [4913](src/screens/4913.json) → [5502](src/screens/5502.json) và [5118](src/screens/5118.json) (D11), nút Thử lại | Kiểm tra lại lỗi nút chưa phản hồi. Gửi lại cùng lần đăng, giữ nội dung và chỉ mở màn thành công khi máy chủ xác nhận đúng một tin. |
| FE19 | Bổ sung | [13720](src/screens/13720.json), [13958](src/screens/13958.json), [14196](src/screens/14196.json) và [14434](src/screens/14434.json), thẻ trạng thái | Thêm lối mở nháp và phân biệt tin tự ẩn với tin bị gỡ. Tin bị gỡ hiển thị lý do, không có nút tự khôi phục. Không cần tạo sáu thẻ riêng. |
| FE20 | Bổ sung | [16117](src/screens/16117.json), [16771](src/screens/16771.json) và nhóm đã bán [14196](src/screens/14196.json) | Thêm thao tác chủ động mở bán lại. Nếu trạng thái đã đổi trên thiết bị khác, yêu cầu tải lại trước khi sửa. |
| FE21 | Kiểm tra | [16801](src/screens/16801.json) và [16918](src/screens/16918.json), hộp thoại ẩn và xóa | Phân biệt ẩn có thể mở lại và xóa không thể tự khôi phục. Kiểm tra sau khi xóa vẫn đọc được lịch sử chat. |
| FE22 | Sửa | [11196](src/screens/11196.json) → [11567](src/screens/11567.json), tùy chọn [12607](src/screens/12607.json) và đính kèm [12260](src/screens/12260.json) | Đổi “Xóa cuộc trò chuyện” thành “Ẩn cuộc trò chuyện”. Giữ lịch sử bên kia. Áp dụng BR-07 cho ô nhập và nút gửi ảnh. Kiểm tra tin đến theo thời gian thực. |
| FE23 | Tích hợp | [17915](src/screens/17915.json) → [18101](src/screens/18101.json) → [18852](src/screens/18852.json), số chưa đọc và bộ lọc | Thay số mẫu bằng số theo tài khoản. Phân loại theo dữ liệu thực trong railFilters.ts. Mở đúng tin nhắn, quyết định kiểm duyệt hoặc kết quả báo cáo. |
| FE24 | Sửa | [31008](src/screens/31008.json) (K02), [31334](src/screens/31334.json), [34592](src/screens/34592.json), [34611](src/screens/34611.json) và [34623](src/screens/34623.json) | Đổi “Tạm khóa” thành “Hạn chế”. Thay mẫu 7 ngày ở cả biểu mẫu và xác nhận bằng thời hạn theo vi phạm. Hiện loại lỗi, mức độ, lý do, hạn kết thúc và thao tác khôi phục. Đồng bộ điều hướng trong routes.ts. |
| FE25 | Tích hợp | [31878](src/screens/31878.json) → [32343](src/screens/32343.json) và [33641](src/screens/33641.json), kiểm duyệt và danh mục | Yêu cầu lý do, phân biệt REMOVED với HIDDEN và chỉ cho Admin khôi phục tin bị gỡ. Kiểm tra danh mục chưa ánh xạ không được AI đề xuất. |
| FE26 | Kiểm tra | [31008](src/screens/31008.json) → [32807](src/screens/32807.json) → [33229](src/screens/33229.json) (K02 → K06 → K07) | Kiểm tra nút Báo cáo ở thanh dưới và Bắt đầu xem xét. Báo cáo P14 phải mở P14, không mở P01. Bắt buộc lý do cho cả xử lý và bác bỏ, không lộ người gửi cho chủ tin. |
| FE27 | Tích hợp | [34200](src/screens/34200.json) (K11), danh sách nhật ký chỉ đọc | Thay lịch sử mẫu bằng bản ghi thực. Đối chiếu người thực hiện, đối tượng, hành động và thời điểm. Với hạn chế, kiểm tra căn cứ, thời hạn và lần khôi phục. |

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
