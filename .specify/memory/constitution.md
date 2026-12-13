<!--
Sync Impact Report
2.5.0 → 2.6.0. UI-00 mở rộng XIV cho FE01–FE30 sau khi chủ dự án duyệt ngày 13/12/2026. Giữ 17 nguyên tắc. Đồng bộ spec, plan, research, tasks và checklist. Áp dụng khi sửa từng màn hình, không đổi API, dữ liệu hay phân công.
2.4.0 → 2.5.0. D01–D16 mở rộng XV, tác động US3/US6, OpenAPI và task TV1. Giữ 17 nguyên tắc.
2.3.0 → 2.4.0. Ngày 12/12/2026, người phụ trách duyệt bổ sung quy tắc commit riêng cho mỗi subtask tại XVI để truy vết công việc. Áp dụng cho công việc mới trong toàn repo. Không đổi lịch sử Git.
2.2.0 → 2.3.0. Theo quyết định Plan ngày 12/12/2026, mở rộng mục 1.1 để dùng lại Express và Socket.IO, chuyển ảnh sang Cloudinary và bổ sung Expo Push. Xem plan.md về chuyển đổi và quay lui. Giữ I–XVII.
2.1.0 → 2.2.0. Giữ I–XIII. Thêm XIV về giao diện, XV về AI trực tuyến,
XVI về Git và XVII về điều kiện hoàn thành. Cập nhật phạm vi kiểm tra trước và sau thiết kế.
Không bỏ mục nào. Không có chỗ trống chờ điền.
Đề cương gốc dùng Flutter. Nhóm cần xác nhận thay đổi với giảng viên.
-->

# Chợ Sinh Viên Constitution

## Core Principles

### I. Đặc tả theo hành trình người dùng

Mỗi tính năng phải xác định vai trò, ứng dụng liên quan, điều kiện ban đầu và kết quả
người dùng quan sát được. Tiêu chí nghiệm thu phải bao gồm luồng thành công và ít nhất
một tình huống thất bại có thể tái hiện để nhóm kiểm tra được hành vi thực tế.

### II. Máy chủ kiểm soát quyền truy cập

Với thao tác cần đăng nhập, backend phải xác thực danh tính và kiểm tra quyền trên
từng tài nguyên. Ví dụ, yêu cầu sửa tin của người khác phải bị từ chối nếu người gọi
không có quyền quản trị tương ứng. Không đưa mật khẩu, token phiên hoặc khóa bí mật
vào Git, nhật ký hay dữ liệu mẫu.

### III. Bảo toàn dữ liệu và hợp đồng API

Thay đổi API phải liệt kê các ứng dụng bị ảnh hưởng và kiểm tra cách chúng xử lý
phản hồi thành công lẫn lỗi. Nếu thay đổi phá vỡ tương thích, kế hoạch phải nêu
thứ tự chuyển đổi và cách phục hồi. Thay đổi lược đồ phải có bước kiểm tra dữ liệu
hiện hữu sau khi chuyển đổi để tránh mất tin đăng hoặc đơn hàng.

### IV. Phân biệt dữ liệu mẫu, dữ liệu đã lưu và giao dịch thật

Chế độ demo phải được ghi rõ trong hướng dẫn chạy và tách khỏi thao tác ghi dữ liệu thật.
Ứng dụng phải phân biệt thao tác đang chờ đồng bộ với thao tác đã được máy chủ xác nhận.
Khi có hàng đợi, phải kiểm tra việc gửi lại sau mất mạng và bảo đảm không áp dụng
trùng một thay đổi hoặc gửi dữ liệu của tài khoản trước bằng phiên mới.

### V. Kiểm chứng trên đúng môi trường

Mỗi thay đổi hành vi phải có kiểm thử tự động hoặc kịch bản thủ công có thể lặp lại,
kèm môi trường, kết quả mong đợi và kết quả thực tế. Phải ghi rõ phần chưa kiểm tra.
Kết quả chạy với dữ liệu mẫu chỉ xác nhận hành vi của bản mẫu.

### VI. Tách ba lớp và kiểm tra chiều phụ thuộc

Domain chứa thực thể, quy tắc mua bán, ca sử dụng và hợp đồng kho dữ liệu. Domain
không được phụ thuộc vào React Native, thư viện lưu trữ, Data hoặc Presentation. Data triển khai
hợp đồng và chuyển đổi dữ liệu. Presentation gọi ca sử dụng, không truy vấn kho
trực tiếp. Chỉ điểm khởi tạo được nối các triển khai cụ thể. Khi rà soát phải
đối chiếu sơ đồ phụ thuộc với mã và chạy thử nghiệp vụ bằng kho giả lập.

### VII. AI phân loại ảnh trên thiết bị

Bản bảo vệ phải chạy mô hình thật trên ảnh người bán chọn khi tắt mạng.
Người bán được sửa hoặc bỏ qua dự đoán. Không được tự ghi đè danh mục đã chọn.
Phải lưu nguồn, phiên bản, giấy phép mô hình, cách chuẩn hóa ảnh, kết quả theo
danh mục và thời gian suy luận trên từng thiết bị thử. Gợi ý từ văn bản không
đủ để nghiệm thu phân loại ảnh.

### VIII. Đọc ngoại tuyến và đồng bộ có thể phục hồi

Kho dữ liệu phải cung cấp tin đã xem và yêu thích sau khi khởi động lại ở chế độ
máy bay. Thay đổi yêu thích phải lưu bền theo tài khoản, có trạng thái chờ, thành
công hoặc lỗi. Phải thử lại khi có mạng, chống trùng, xử lý xung đột và lưu dấu
xóa hoặc cơ chế tương đương. Kiểm thử phải gồm hai thiết bị và đổi tài khoản.

### IX. Trải nghiệm di động có thể đo được

Ứng dụng phải dùng Material 3, hỗ trợ sáng/tối, điều hướng dưới và bộ lọc.
Phải kiểm tra vùng an toàn, bàn phím và vùng chạm trên Android, đồng thời kiểm tra iOS khi đủ điều kiện. Trên web, kiểm tra các luồng trực tuyến ở kích thước màn hình nhỏ và lớn.
Danh sách phải phân trang, tải ảnh theo nhu cầu và hạn chế dựng lại phần không đổi.
Phải ghi số liệu khung hình của bản dựng đo hiệu năng trên máy thật khi cuộn danh sách
có ảnh, đối chiếu mục tiêu 60 fps và ghi rõ thiết bị, dữ liệu, thời lượng đo.

### X. Tự động kiểm tra và ký bản phát hành

GitHub Actions phải chạy lint, kiểm tra kiểu TypeScript và chạy kiểm thử đơn vị
khi đẩy mã hoặc mở yêu cầu hợp nhất. Fastlane phải tạo bản Android Release đã ký
từ mã vượt kiểm tra. Chỉ cấp bí mật ký qua GitHub Secrets cho tác vụ phát hành
tin cậy. Lỗi kiểm thử, lỗi đóng gói hoặc thiếu khóa phải chặn phát hành.
Phải đối chiếu chữ ký và thử cài APK hoặc bản cài sinh từ AAB. Ký iOS khi có
Mac, Xcode và chứng chỉ phù hợp. Lưu kết quả gắn với phiên bản mã nguồn.

### XI. Bảo toàn bản nháp trước khi gửi

Từ bài khảo sát ngoại tuyến, áp dụng nguyên tắc lưu trước khi gửi. Phải lưu thay đổi
của biểu mẫu và ảnh đã chọn trên máy theo tài khoản. Chỉ báo đã lưu sau khi ghi thành công.
Bản nháp không được tự đăng khi có mạng. Với yêu thích, mỗi thao tác phải có mã duy nhất,
thời điểm và thứ tự gửi. Khi mở lại ứng dụng hoặc có mạng trong lúc ứng dụng hoạt động,
phải tiếp tục hàng đợi theo thứ tự của từng tài khoản. Thử lại phải giữ nguyên mã.
Kiểm chứng bằng cách đóng ứng dụng giữa lúc nhập và ngắt kết nối sau khi máy chủ đã ghi.

### XII. Kiểm tra trạng thái trước khi thay đổi dữ liệu

Từ bài đặt phòng, áp dụng cách ngăn xung đột cho vòng đời tin đăng. Phải tách trạng thái
phiên, bộ lọc và dữ liệu tin trong Zustand. Quay lại danh sách phải giữ bộ lọc trong
cùng phiên. Máy chủ phải kiểm tra lại quyền và trạng thái tin tại thời điểm ghi.
Một thao tác từ màn hình cũ không được làm tin đã bán xuất hiện lại hoặc tạo hội thoại
mới cho tin đã ngừng bán. Phải thử với hai thiết bị cùng mở một tin.

### XIII. Người bán kiểm soát ảnh và kết quả AI

Từ bài quét hóa đơn, áp dụng quy trình chụp, xem lại, xử lý trên máy và xác nhận.
Chỉ yêu cầu quyền camera khi người bán chọn chụp. Phải có cách chọn ảnh có sẵn
khi quyền bị từ chối. Phải kiểm tra ảnh xoay, ảnh mờ và ảnh không đọc được.
Phân loại ngoại tuyến phải diễn ra hoàn toàn trên máy. Chỉ chuyển ảnh đã chọn qua
Express tới Gemini khi người bán xác nhận cho lần phân tích đó. Không tự tải cả bản nháp.
Khi từ chối hoặc mất mạng, phải giữ luồng nhập tay và phân loại trên máy. Phải đo riêng thời gian suy luận
và thời gian từ lúc chọn ảnh tới khi thấy gợi ý để phân biệt lỗi mô hình với lỗi giao diện.

### XIV. Quy chuẩn phát triển giao diện

Trong các quyết định UI, **P0 duy nhất là bảo toàn nghiệp vụ, dữ liệu, API và bảo mật**.
Khi bản mẫu thiếu thao tác hoặc mâu thuẫn với quyền truy cập, điều chỉnh giao diện
để thực hiện đúng hợp đồng hiện hành. Không lược bỏ nghiệp vụ, nới quyền, làm mất
dữ liệu hoặc sửa backend chỉ để khớp bản mẫu. Nếu thiếu API, trình giới hạn và phương án
trước khi thay đổi hợp đồng. Quy tắc này không thay đổi thứ tự P1–P3 của User Stories.

Mốc giao diện được duyệt là demo ngày 12/12/2026 tại `8c03a1e`. Giữ bố cục và
trải nghiệm đã duyệt. Dùng Figma làm chuẩn phối màu, chữ, lưới, khoảng cách, icon,
phân cấp thao tác và tương tác. Được bổ sung màn hình, nút, tab, hộp thoại hoặc
trạng thái còn thiếu cho nghiệp vụ hiện có theo mẫu Figma gần nhất. Ghi mẫu tham
chiếu, lý do và ảnh trước/sau. Trình duyệt trước khi thay đổi lớn bố cục hoặc luồng
đã chốt. Thực hiện trên kiến trúc hiện hành, không sao chép runtime prototype.

Mỗi màn hình phải đối chiếu với luồng Figma tương ứng. Ghi lại khác biệt có chủ đích.
Dùng chung thành phần giao diện, bảng màu, kiểu chữ, khoảng cách và biểu tượng.
Tách hiển thị, trạng thái và nghiệp vụ theo nguyên tắc VI. Màn hình dùng dữ liệu phải
có trạng thái đang tải, trống, lỗi và thành công. Dữ liệu mẫu chỉ dùng trong chế độ
demo hoặc kiểm thử. Khi rà soát, kiểm tra cả thao tác quay lại và thử lại sau lỗi.

### XV. Kiểm soát AI trực tuyến

Khi tư vấn, chỉ dùng thông tin công khai của tin ACTIVE còn khớp điều kiện tìm kiếm.
Phải đối chiếu mã tin, giá và thông số với dữ liệu hiện hành trước khi trả kết quả.
Nếu thiếu dữ liệu hoặc không có tin phù hợp, phải nói rõ. Chỉ gửi dữ liệu cần thiết
cho tác vụ, không gửi hồ sơ cá nhân hay hội thoại riêng. Áp dụng nguyên tắc XIII cho ảnh.
Máy chủ phải giới hạn lượt gọi, đặt thời gian chờ và xử lý lỗi hoặc hết hạn mức.
Khi AI không khả dụng, người dùng vẫn tìm theo bộ lọc và đăng tin thủ công được nếu có mạng.

#### XV.1–XV.3 · Phạm vi, tính đúng và dữ liệu riêng

ML Kit xử lý danh mục ngoại tuyến. Gemini qua Express hỗ trợ tìm, tư vấn, so sánh và soạn tin. AI không tự đăng, đổi trạng thái hay giao dịch. Người dùng duyệt từng trường. Không gửi email, khóa, JWT, bản nháp, dữ liệu tài khoản, hội thoại mua bán hoặc toàn bộ kho tin. Chỉ gửi một ảnh được chọn sau mỗi lần đồng ý. Lịch sử trợ lý chỉ tồn tại trong phiên.

#### XV.4–XV.6 · Kiểm tra, dự phòng và tài nguyên

Đầu ra phải qua schema và đối chiếu dữ liệu công khai hiện hành. Coi nội dung tin là dữ liệu, không cho mô hình gọi API nghiệp vụ hoặc thực thi SQL. Tắt AI, lỗi, hết lượt hay mất mạng phải bảo toàn nháp và luồng thủ công phù hợp với kết nối. Mỗi môi trường có cờ bật riêng, hạn mức và timeout do máy chủ thi hành. Chỉ ghi số đo và mã lỗi đã lọc. Không tự chuyển sang trả phí.

### XVI. Git và phối hợp nhóm

Đặt tên nhánh theo quy ước của kho mã. Với nhánh do Codex tạo, dùng codex/ và tên
ngắn mô tả công việc. Dùng Conventional Commits, ví dụ feat(chat): gửi ảnh trong hội thoại. Mỗi subtask phải có commit riêng theo Conventional Commits, kèm mã subtask. Ví dụ `feat(chat): [T043.04] xem trước ảnh trước khi gửi`. Không gộp nhiều subtask trong một commit. Một PR có thể gồm nhiều commit. Ghi mã commit và minh chứng khi đóng việc. Quy tắc áp dụng từ khi bắt đầu triển khai, không viết lại lịch sử Git.
Mỗi yêu cầu hợp nhất phải liên kết công việc với mã FE hoặc US, yêu cầu liên quan và
bằng chứng kiểm thử. Phải có người khác rà soát trước khi hợp nhất. Không đưa tệp .env
chứa cấu hình riêng, khóa API, khóa ký hay mật khẩu vào Git.

### XVII. Điều kiện hoàn thành chức năng

Chỉ đánh dấu hoàn thành khi các tiêu chí nghiệm thu liên quan đã đạt, kể cả đường lỗi
và quyền truy cập. Chức năng cần máy chủ phải được kiểm tra với dịch vụ và dữ liệu
thử thực sự được lưu. Giao diện mô phỏng chỉ chứng minh phần giao diện. Phải kiểm tra
kiểu TypeScript, lint và các kiểm thử liên quan, ghi kết quả theo nền tảng, cập nhật
tài liệu và hoàn tất rà soát mã. Mục chưa kiểm thử phải ghi rõ theo nguyên tắc V.
Điều kiện phát hành riêng của từng nền tảng áp dụng theo mục 1.1.

## 1.1. Technology Stack

Android là nền tảng nghiệm thu chính với APK đã ký. Hỗ trợ iOS và Expo Web. Kiểm thử và phát hành iOS khi đủ điều kiện. Bản web triển khai dưới dạng website. Cả ba nền tảng hỗ trợ mua bán, chat realtime, Gemini và quản trị. Android và iOS hỗ trợ lưu ngoại tuyến, đồng bộ và phân loại ảnh trên thiết bị. Web hỗ trợ ngoại tuyến tùy khả năng, không bắt buộc ML Kit.

Đây là kiến trúc nhóm đã chọn cho Chợ Sinh Viên. Việc thay Flutter/Dart trong
Chuyên đề 3 bằng React Native cần được giảng viên xác nhận trước khi kết luận
bản bảo vệ đáp ứng yêu cầu công nghệ.

- **Ứng dụng** — React Native, Expo, TypeScript và Zustand trong `frontend/`.
  Tuân thủ `frontend/AGENTS.md`. Nêu rõ chế độ demo khi đối chiếu Figma.
- **Ngoại tuyến** — SQLite trên thiết bị lưu nháp, tin đã xem, yêu thích và hàng đợi theo tài khoản.
- **Máy chủ** — Node.js và Express kiểm tra quyền và xử lý nghiệp vụ.
  Express quản lý JWT và phiên làm mới. Supabase PostgreSQL lưu dữ liệu với RLS. Cloudinary lưu ảnh. Socket.IO chuyển sự kiện và Expo Push gửi thông báo trên thiết bị đã cho phép.
- **AI** — ML Kit Image Labeling đóng gói sẵn trên máy. Gemini API qua Express hỗ trợ
  tìm kiếm, tư vấn, phân tích ảnh và gợi ý mô tả. Khóa API chỉ được lưu ở máy chủ.
- **Phát hành** — GitHub Actions và Fastlane theo nguyên tắc X.

Khi chuyển sang phiên có thể làm mới và Cloudinary, phải kiểm tra ánh xạ tài khoản,
quyền sở hữu, vị trí ảnh và phương án quay lui. Với thay đổi dùng chung, phải kiểm tra
ảnh hưởng tới web, Flutter và backend SQLite hiện có. Cập nhật tài liệu tích hợp
khi khả năng ngoại tuyến thay đổi.

## Quy trình phát triển và kiểm chứng

1. Trong đặc tả, ghi phạm vi và tiêu chí nghiệm thu theo nguyên tắc I.
2. Trong mục Constitution Check của kế hoạch, đối chiếu từng nguyên tắc I–XVII trước
   và sau thiết kế. Với mục không áp dụng, ghi lý do.
3. Trong danh sách công việc, gắn từng tiêu chí nghiệm thu với bước kiểm tra cụ thể.
4. Trước khi hợp nhất, người rà soát phải đối chiếu kết quả với đặc tả và ghi nhận
   rủi ro còn lại. Vi phạm chưa được xử lý phải được sửa hoặc có ngoại lệ được duyệt.

### Minh chứng theo Chuyên đề 3

- Tuần 1–3 phải liên kết luồng người dùng với wireframe, sơ đồ ca sử dụng, ERD
  và sơ đồ phụ thuộc ba lớp. Ghi rõ phần nào dùng dữ liệu mẫu.
- Tuần 4–7 phải có kịch bản hai tài khoản cho bản cốt lõi và danh sách lỗi còn mở.
- Tuần 8–10 phải có sơ đồ đồng bộ, nhật ký thử mất mạng và bảng kết quả phân loại ảnh.
- Tuần 11–12 phải ghi kết quả kiểm thử đơn vị, thành phần giao diện, tích hợp, đo hiệu năng và
  thử cả nhánh thành công lẫn thất bại của quy trình đóng gói.
- Tuần 13 phải đối chiếu đủ năm yêu cầu VI–X với bằng chứng theo phiên bản.
  Chuẩn bị mã nguồn có thẻ phát hành, README hướng dẫn chạy và đóng gói trên máy mới,
  bản cài đã thử, báo cáo kèm sơ đồ CI/CD, video dự phòng và phân công trình bày.
  Chỉ dùng dữ liệu thử hoặc đã ẩn danh trong tài liệu trình diễn.

Các mini-project cung cấp kinh nghiệm thực hành. Yêu cầu về URL công khai, kho mã
công khai, Expo Go, thời lượng video và giới hạn PDF 2–4 trang chỉ áp dụng cho bài
tương ứng trừ khi đề cương Chuyên đề 3 quy định thêm.

## Governance

Khi quy ước dự án mâu thuẫn với tài liệu này, áp dụng tài liệu này. Mọi sửa đổi phải
nêu lý do, phạm vi ảnh hưởng và cách chuyển đổi, được người phụ trách dự án phê duyệt
và cập nhật phiên bản cùng ngày sửa đổi. Ngoại lệ phải ghi trong kế hoạch, kèm lý do,
người phê duyệt, biện pháp giảm rủi ro và thời hạn xem xét lại.

Tăng MAJOR khi bỏ hoặc thay đổi nguyên tắc gây mất tương thích, MINOR khi bổ sung
hoặc mở rộng quy định và PATCH khi chỉ làm rõ câu chữ. Mỗi lần rà soát thay đổi
phải kiểm tra việc tuân thủ và hiệu lực của các ngoại lệ liên quan.

Ngày 13/12/2026, chủ dự án duyệt D01–D16. Phiên bản 2.5.0 mở rộng XV để kiểm soát AI khi mở lại T058 và T061. Áp dụng cho tài liệu, hợp đồng và kiểm thử mới. Giữ ML Kit, duyệt triển khai riêng trước khi bật dịch vụ.

**Version**: 2.6.0 | **Ratified**: 2026-12-12 | **Last Amended**: 2026-12-13
