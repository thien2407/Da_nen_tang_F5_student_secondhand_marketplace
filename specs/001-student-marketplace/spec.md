# Feature Specification: Chợ Sinh Viên trên di động

**Feature Branch**: `codex/frontend-team-review` (nhánh hiện tại)

**Created**: 2026-12-12

**Status**: Draft

**Input**: Chuyên đề 3 (1).docx, năm yêu cầu kỹ thuật và lộ trình 13 tuần, cùng ba mini-project do người học cung cấp.

Sinh viên có thể đăng đồ cũ, tìm món phù hợp, lưu lại và liên hệ trực tiếp với nhau.
P1 là luồng giao dịch cốt lõi. P2 bổ sung trải nghiệm và AI. P3 gồm kiểm duyệt
và quản trị. Cả ba mức đều thuộc bản giao, thứ tự chỉ biểu thị ưu tiên triển khai.

### UI-00 · Quy tắc phục hồi giao diện FE01–FE30 đã duyệt ngày 13/12/2026

- **P0 duy nhất của UI** — bảo toàn nghiệp vụ, dữ liệu, API và bảo mật. FE phải giữ các luồng đang có trên main tại `2443989` và các bản sửa được duyệt về sau, kể cả khi thiết kế chưa thể hiện. Kiểm tra quyền, dữ liệu riêng, trạng thái lỗi, mất mạng và đồng bộ lại.
- **P1 của UI** — giữ trải nghiệm demo [8c03a1e](../../docs/architecture/legacy.md), tuân thủ [Figma](../../docs/FIGMA_HANDOFF.md) và đáp ứng Web, Android, iOS. Được bổ sung screen, button, tab, thẻ, form, modal, popup, bottom sheet và trạng thái thiếu. Dựa trên thành phần tương tự về màu, tương phản, kiểu chữ, lưới, căn chỉnh, khoảng cách, kích thước, bo góc, icon, sáng/tối, chuyển động, trạng thái nhấn và vô hiệu hóa.
- **P2 của UI** — cải thiện tính dễ dùng trong bố cục đã chốt. **P3 của UI** — thiết kế mới hoặc thay đổi lớn phải trình duyệt trước. Các mức UI không phân loại lại User Stories.
- **Điều kiện nghiệm thu** — mỗi phần bổ sung nêu nghiệp vụ, frame tham chiếu và lý do. So ảnh trước/sau ở cùng kích thước và trạng thái. Thử thành công, bị từ chối và lỗi dịch vụ nếu có. Phân biệt dữ liệu thử và kết quả thật. Không dùng dữ liệu giả để lấp chỗ trống trong bản vận hành.

[2.1. User Stories](user-stories-fe.md) · [2.2. Checklist](checklists/requirements.md)

Các tiêu chí kỹ thuật và bằng chứng phát hành nằm trong nguyên tắc VI–XIII của
[quy ước dự án](../../.specify/memory/constitution.md).

## Clarifications

### F07-AI · 13/12/2026 · D01–D16 thay quyết định tạm hoãn F02-11

Mở T058 và T061 ở mức đặc tả, bao gồm NFR-04, NFR-06 và SC-019. Chưa bật dịch vụ.

- CL-AI-01 — B · Express kiểm tra bộ lọc rồi truy vấn Catalog qua Prisma. Không huấn luyện, không vector DB.
- CL-AI-02 — Gemini 3.1 Flash-Lite (gemini-3.1-flash-lite).
- CL-AI-03 — Tiếng Việt mặc định.
- CL-AI-04 — API trực tuyến cần tài khoản đã xác minh, còn hoạt động.
- CL-AI-05 — 20 yêu cầu AI mỗi tài khoản mỗi ngày theo Asia/Ho_Chi_Minh. GET usage miễn lượt.
- CL-AI-06 — 15 giây cho toàn yêu cầu, kể cả lượt gọi thứ hai.
- CL-AI-07 — Tư vấn tối đa 5 sản phẩm.
- CL-AI-08 — So sánh 2–3 ID khác nhau.
- CL-AI-09 — Ngữ cảnh chỉ trong bộ nhớ phiên, xóa khi bắt đầu lại, đăng xuất hoặc đổi tài khoản.
- CL-AI-10 — Giữ tối đa 6 cặp hỏi đáp trợ lý gần nhất.
- CL-AI-11 — Một ảnh đã chọn mỗi lần.
- CL-AI-12 — Xin đồng ý từng lần, kể cả khi thử lại hoặc đổi ảnh.
- CL-AI-13 — Mất mạng dùng cache và ML Kit khi hỗ trợ.
- CL-AI-14 — Lỗi dịch vụ cho nhập tay, giữ câu hỏi và nháp.
- CL-AI-15 — Hết quota dừng AI, vẫn dùng tính năng thường.
- CL-AI-16 — Hoãn định giá.
- CL-AI-17 — Hoãn kiểm duyệt tự động.
- CL-AI-18 — Chỉ dùng hạn mức miễn phí khi khả dụng. Nếu chưa xác minh, giữ AI tắt.

### Session 2026-12-12

- Q: Ứng dụng chính thức sẽ dùng nền tảng nào? → A: Tiếp tục phát triển `frontend/` bằng React Native, Expo và TypeScript, với Zustand, SQLite và Supabase.
- Q: Backend sẽ dùng kiến trúc nào? → A: PL-04A và PL-16A. Node.js và Express xử lý nghiệp vụ, kiểm tra quyền và gọi API AI bằng khóa giữ trên máy chủ. Express quản lý JWT. Supabase cung cấp PostgreSQL và Cloudinary lưu ảnh. SQLite trên thiết bị lưu dữ liệu ngoại tuyến.
- Q: Nhóm triển khai AI theo phương án nào? → A: Chọn B, không tự huấn luyện. Dùng Gemini API qua Express cho tìm kiếm, tư vấn, phân tích ảnh và gợi ý mô tả trực tuyến. Đóng gói mô hình Google ML Kit Image Labeling có sẵn để phân loại ảnh ngoại tuyến và ánh xạ nhãn sang danh mục của chợ. Quyết định ban đầu hoãn Gemini đã được thay bởi F07-AI.
- Q: Hai bên giao dịch thế nào? → A: Chọn A. Hai bên thỏa thuận giá và địa điểm qua chat, gặp mặt và thanh toán trực tiếp. Sau giao dịch, người bán tự đánh dấu tin đã bán.
- Q: Quản trị viên cần những chức năng nào? → A: Chọn C. Bản giao gồm toàn bộ luồng quản trị FE24–FE27 trên K01–K08 và K11, cùng luồng gửi báo cáo FE15.
- Q: CL-06 — Đăng ký cần loại email nào? → A: Chọn D. Dùng email thông thường và giữ xác nhận email tài khoản. Không yêu cầu email trường, xác minh tư cách sinh viên hoặc cấp huy hiệu sinh viên.
- Q: CL-07 — Chat và thông báo hoạt động thế nào? → A: PL-19A và PL-20B. Dùng Socket.IO cho chat văn bản và ảnh. Hiển thị số tin nhắn chưa đọc và thông báo trong ứng dụng về tin nhắn mới, kiểm duyệt tin đăng và kết quả báo cáo. Dùng Expo Push khi người dùng cấp quyền, kể cả khi ứng dụng đóng.
- Q: CL-08 — Tài khoản bị hạn chế được làm gì? → A: Chọn B. Tài khoản bị hạn chế vẫn đăng nhập được nhưng không được đăng bán hoặc gửi tin nhắn mới. Quản trị viên phải ghi lý do khi hạn chế, có thể khôi phục quyền và phải lưu nhật ký cả hai thao tác. Admin căn cứ vào loại và mức độ vi phạm đã xác định để chọn thời hạn cho từng trường hợp. Không mặc định 7 ngày.
- Q: CL-09 — Ảnh đăng bán có giới hạn nào? → A: PL-10A và PL-24A. Mỗi tin có 1–5 ảnh JPEG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh trước khi nén. Ứng dụng nén ảnh trước khi tải lên Cloudinary. Bản nháp ngoại tuyến lưu trên máy.
- Q: CL-10 — Nền tảng nào dùng để nghiệm thu? → A: Chọn C. Android là nền tảng nghiệm thu chính với APK đã ký. Hỗ trợ iOS và Expo Web. Kiểm thử và phát hành iOS khi đủ điều kiện. Bản web triển khai dưới dạng website.
- Q: CL-11 — Chợ phục vụ khu vực nào? → A: Chọn B. Tập trung vào VKU và các trường đại học tại Đà Nẵng. Cho chọn trường trong hồ sơ và khu vực giao dịch khi đăng tin. Không yêu cầu GPS, bản đồ hoặc email trường.
- Q: CL-12 — Tin đăng được kiểm duyệt thế nào? → A: Chọn A. Tin hợp lệ được công khai ngay khi người bán xác nhận đăng thành công. Admin hậu kiểm khi phát hiện vi phạm hoặc nhận báo cáo. Không cần Admin hay AI duyệt trước.
- Q: CL-13 — Hội thoại được tổ chức thế nào? → A: Chọn B. Mỗi cặp người mua và người bán có tối đa một hội thoại cho từng tin. Mở lại cùng tin dùng lại hội thoại cũ. Không cho tự nhắn tin. Ẩn hội thoại chỉ tác động tới danh sách của người ẩn.
- Q: CL-14 — Báo cáo vi phạm được xử lý thế nào? → A: Chọn B. Admin xem xét minh chứng, ghi lý do xử lý hoặc bác bỏ. Hệ thống thông báo kết quả cho người báo cáo, bảo mật danh tính của họ trước chủ tin và ghi nhật ký quản trị.
- Q: CL-15 — Tài khoản và dữ liệu được xử lý thế nào khi người dùng yêu cầu xóa? → A: Chọn B. Sau khi xác nhận mật khẩu, tài khoản bị vô hiệu hóa ngay. Chủ tài khoản có thể khôi phục trong 30 ngày. Khi hết hạn, tài khoản bị xóa và dữ liệu được xử lý theo BR-09.

Chi tiết công nghệ nằm tại mục 1.1 của Constitution. Cần xác nhận với giảng viên
về việc thay Flutter bằng React Native. Các quyết định trên là mục tiêu triển khai.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Quản lý tài khoản (Priority: P1)

**Why this priority**: Sinh viên cần giữ hồ sơ riêng khi dùng chung thiết bị.

**Independent Test**: Dùng hai tài khoản A và B trên cùng một máy.

**Acceptance Scenarios**:

1. A đăng ký, đăng nhập và sửa tên, khi mở lại phiên hợp lệ thì tên mới vẫn hiển thị.
2. Khi nhập sai mật khẩu hoặc mất mạng lúc đăng nhập, ứng dụng kết thúc trạng thái chờ và báo lỗi để thử lại.
3. Sau khi A đăng xuất, B không xem được dữ liệu riêng của A và không thể sửa hồ sơ A.

---

### User Story 2 - Đăng và quản lý tin (Priority: P1)

**Why this priority**: Người bán cần công bố đúng giá và kiểm soát vòng đời tin.

**Independent Test**: Dùng tài khoản người bán, một tài khoản khác và ba ảnh.

**Acceptance Scenarios**:

1. Khi chọn ba ảnh và bỏ một ảnh trước khi đăng, tin hợp lệ hiển thị đúng hai ảnh còn lại và giá đã nhập.
2. Khi tải ảnh bị gián đoạn, không xuất hiện tin thiếu ảnh. Thử lại thành công chỉ tạo một tin.
3. Chủ tin sửa giá, ẩn, mở bán lại, đánh dấu đã bán và xóa được tin. Tài khoản khác bị từ chối từng thao tác.

---

### User Story 3 - Tìm, hỏi và so sánh đồ phù hợp (Priority: P1)

**Why this priority**: Người mua cần so sánh các món còn bán trong ngân sách.

**Independent Test**: Chuẩn bị hai trang tin có giá, ngày đăng và tình trạng khác nhau.

**Acceptance Scenarios**:

1. Khi tìm theo tên, kết hợp danh mục, giá và tình trạng, mọi tin trả về thỏa tất cả điều kiện kể cả hai biên giá.
2. Khi đổi cách sắp xếp và tải thêm, danh sách giữ đúng thứ tự, không lặp tin. Mở một tin thấy đúng thông tin người bán và món hàng.
3. Khi không có kết quả, người mua có thể xóa bộ lọc. Khi mất mạng, ứng dụng báo lỗi kết nối và cho thử lại.

4. Khi kiểm thử tìm kiếm và tư vấn, nhập “Laptop dưới 7 triệu để học lập trình”.
Chỉ đề xuất tin đang bán dưới 7 triệu đồng. Khi không có kết quả, báo rõ và cho
đổi điều kiện. Khi dịch vụ AI lỗi, vẫn dùng được tìm kiếm theo từ khóa và bộ lọc.
5. Hỏi tiếp về tin vừa tìm được, chọn 2–3 tin để so sánh. Nếu một tin đã bán, trợ lý thông báo chọn lại. Đăng xuất xóa ngữ cảnh.

---

### User Story 4 - Lưu yêu thích khi mất mạng (Priority: P1)

**Why this priority**: Người mua cần giữ lựa chọn qua lần đóng ứng dụng.

**Independent Test**: Mở hai tin trên máy A, lưu một tin rồi bật chế độ máy bay.

**Acceptance Scenarios**:

1. Sau khi mở lại, người mua đọc được hai tin, bỏ yêu thích tin cũ và thêm tin mới. Mở lại lần nữa vẫn thấy lựa chọn đang chờ.
2. Khi kết nối trở lại, máy B cùng tài khoản thấy đúng lựa chọn sau khi làm mới. Gửi lại không sinh bản trùng.
3. Khi đồng bộ thất bại, thay đổi vẫn còn với trạng thái lỗi và có thể thử lại.

---

### User Story 5 - Liên hệ người bán (Priority: P1)

**Why this priority**: Hai sinh viên cần trao đổi đúng món hàng.

**Independent Test**: Dùng tin còn bán và ba tài khoản độc lập.

**Acceptance Scenarios**:

1. Khi người mua nhắn từ chi tiết tin, người bán nhận được nội dung kèm đúng tin và có thể trả lời. Mở lại vẫn thấy các tin nhắn theo thời gian.
2. Người thứ ba bị từ chối đọc và gửi. Khi mất mạng, người gửi thấy thông báo chưa gửi và có thể thử lại.
3. Sau khi hai bên thỏa thuận, tin vẫn đang bán cho đến khi chủ tin đổi trạng thái.
   Khi chủ tin đánh dấu đã bán, tin biến mất khỏi danh sách đang bán sau khi tải lại.

---

### User Story 6 - Gợi ý danh mục và nội dung từ ảnh (Priority: P2)

**Why this priority**: Người bán cần giảm thao tác nhập liệu và giữ quyền quyết định.

**Independent Test**: Mở biểu mẫu khi đã đăng nhập, tắt mạng và chọn ảnh mới chưa từng dùng.

**Acceptance Scenarios**:

1. Khi chọn ảnh, người bán nhận được gợi ý ngay trên máy, có thể xác nhận hoặc sửa. Khi có mạng và đăng tin, danh mục đã xác nhận được giữ nguyên.
2. Nếu ảnh không phân loại được, người bán vẫn chọn thủ công. Thay ảnh không làm mất danh mục đã chọn.
3. Có mạng, xác nhận riêng ảnh bìa và xem trước tiêu đề, danh mục, mô tả. Chỉ ghi trường được chọn. Hủy, lỗi hoặc đổi ảnh không được thay nội dung bằng kết quả cũ.

---

### User Story 7 - Tiếp tục soạn tin ở nơi mất sóng (Priority: P2)

Người bán có thể chụp ảnh và soạn tin trong tầng hầm rồi kiểm tra lại trước khi đăng.

**Why this priority**: Bổ sung khả năng phục hồi biểu mẫu cho luồng đăng bán của Chuyên đề 3.

**Independent Test**: Dùng một phiên đã đăng nhập, bật chế độ máy bay và chuẩn bị hai ảnh.

**Acceptance Scenarios**:

1. Sau khi nhập một phần thông tin và chọn hai ảnh, chờ báo đã lưu rồi đóng ứng dụng.
   Khi mở lại ngoại tuyến, người bán thấy đúng các trường, thứ tự ảnh và danh mục đã chọn.
2. Khi có mạng trở lại, tin vẫn ở dạng nháp. Chỉ khi người bán bấm đăng và nhận xác nhận
   thì tin mới xuất hiện công khai và bản nháp tương ứng được xóa.
3. Nếu người bán từ chối quyền chụp, họ vẫn chọn được ảnh có sẵn. Khi hủy chụp
   hoặc chọn ảnh hỏng, các trường và ảnh hợp lệ trước đó vẫn còn.
4. Khi đổi tài khoản, người dùng mới không thấy bản nháp cũ. Chủ cũ đăng nhập lại
   có thể tiếp tục soạn hoặc xác nhận bỏ nháp. Nháp đã bỏ không xuất hiện khi mở lại.

---

### User Story 8 - Tránh liên hệ nhầm tin vừa ngừng bán (Priority: P1)

Người mua đang xem một tin trong danh sách đã lọc cần biết nếu người bán đổi trạng thái.

**Why this priority**: Tránh tạo liên hệ mới cho món đồ không còn bán.

**Independent Test**: Dùng hai máy với hai tài khoản cùng mở một tin đang bán.

**Acceptance Scenarios**:

1. Người bán đánh dấu đã bán khi người mua vẫn mở chi tiết. Khi người mua bấm liên hệ,
   ứng dụng báo đã bán, không tạo cuộc trò chuyện và cập nhật trạng thái hiển thị.
2. Khi quay lại, từ khóa, bộ lọc và thứ tự sắp xếp vẫn giữ nguyên. Tin ngừng bán
   không còn trong kết quả sau khi tải lại.
3. Khi chủ tin gửi bản sửa giá từ màn hình cũ sau khi đã đánh dấu bán ở máy khác,
   ứng dụng từ chối cập nhật và hiển thị trạng thái mới nhất.

### User Story 9 - Báo cáo và kiểm duyệt (Priority: P3)

Sinh viên cần báo cáo tin đáng ngờ. Quản trị viên cần đối chiếu minh chứng, xử lý
đúng đối tượng và truy vết quyết định. Phạm vi gồm FE15, FE24–FE27.

Kiểm thử độc lập với một quản trị viên, một sinh viên và hai tin P01, P14.

1. Sinh viên gửi báo cáo P14 kèm lý do. Quản trị viên mở Báo cáo từ K02,
   chọn báo cáo tại K06 và bắt đầu xem xét ở K07. Trạng thái phải đổi và
   chi tiết phải mở P14, không mở P01. Hủy gửi không tạo báo cáo.
2. Khi quản trị viên ẩn P14, tin biến mất khỏi danh sách công khai sau khi tải lại.
   P01 giữ nguyên. K11 ghi đúng người thực hiện, hành động, mã tin và thời điểm.
3. Sinh viên mở trực tiếp màn quản trị hoặc gửi yêu cầu kiểm duyệt phải bị từ chối.
   Không hiển thị dữ liệu quản trị và không thay đổi dữ liệu đích.

4. Khi hủy báo cáo, hệ thống không gửi dữ liệu. Mô tả tối đa 500 ký tự.
   Nếu quản trị viên mở sai mã tin hoặc tin đã bị gỡ, phải báo tình trạng và chặn xử lý nhầm.

### Edge Cases

- Nếu người bán không đồng ý gửi ảnh để phân tích trực tuyến, chỉ xử lý trên thiết bị.
  Nếu dịch vụ trực tuyến lỗi, giữ nguyên biểu mẫu và cho phép nhập thủ công.

- Khi bộ nhớ đầy, phải báo chưa lưu, giữ nội dung đang soạn trên màn hình và cho thử lại.
- Khi mất phản hồi sau khi gửi, hiển thị trạng thái chưa xác nhận. Thử lại không tạo
  tin thứ hai hoặc áp dụng lại một lựa chọn yêu thích đã xử lý.
- Khi từ chối quyền ảnh và camera, người bán vẫn lưu được nháp văn bản. Chưa cho đăng
  đến khi có ảnh hợp lệ.

- Tên chỉ có khoảng trắng, giá âm hoặc tệp không phải ảnh phải bị từ chối tại trường tương ứng. Giá 0 hợp lệ.
- Khi chưa có dữ liệu lưu, màn hình ngoại tuyến giải thích cần kết nối lần đầu. Ảnh chưa lưu có vùng thay thế.
- Tin đã bán chỉ cho xem trạng thái qua liên kết cũ. Tin tự ẩn, bị gỡ hoặc đã xóa báo không còn khả dụng.
  Cả bốn trường hợp đều chặn liên hệ mới. Tin đã xóa phải biến mất khỏi danh sách lưu khi đồng bộ.
- Nếu hai máy thay đổi cùng một mục, thay đổi được xác nhận sau cùng có hiệu lực.
  Một lần gửi lại thao tác đã được xác nhận không được đảo ngược lựa chọn mới hơn.
- Nếu phiên hết hạn khi đang đồng bộ, tạm dừng cho đến khi đúng tài khoản đăng nhập lại.

## Requirements *(mandatory)*

### 2.3. Functional Requirements

- **FR-001** Phải cho đăng ký bằng email thông thường, đăng nhập, duy trì phiên hợp lệ, đăng xuất và sửa hồ sơ của chính mình. Khi chờ xác thực phải hiển thị tiến trình và chặn gửi lặp.
- **FR-002** Tin phải có tên, mô tả, giá không âm tính bằng đồng, danh mục, tình trạng và 1–5 ảnh hợp lệ theo BR-02. Cho chọn nhiều ảnh, xem trước và bỏ ảnh trước khi đăng.
- **FR-003** Trong vai trò người bán, chỉ chủ tin được sửa, ẩn, mở lại tin tự ẩn hoặc đã bán, đánh dấu đã bán hoặc xóa trong trang quản lý. Tin bị kiểm duyệt không được chủ tin tự mở lại. Khi chủ tin xác nhận đăng, công khai ngay sau khi lưu đủ ảnh và thông tin hợp lệ, không qua bước duyệt trước.
- **FR-004** Trang chủ phải cho tìm tin đang bán theo tên, lọc kết hợp danh mục, khoảng giá và tình trạng, sắp theo giá tăng hoặc giảm hay mới nhất trước và tải thêm.
- **FR-004a** Người mua có thể lọc theo trường do người bán khai trong hồ sơ, theo khu vực giao dịch của tin hoặc kết hợp cả hai. AI ưu tiên tin ở khu vực người mua chọn khi các tiêu chí khác tương đương. Không suy ra vị trí từ trường học.
- **FR-005** Chi tiết phải hiển thị tên, ảnh, giá, mô tả, danh mục, tình trạng, trạng thái bán và tên công khai của người bán. Phân biệt đang tải, danh sách trống và lỗi mạng.
- **FR-006** Phải cho thêm và bỏ yêu thích cả khi mất mạng, đọc lại thông tin đã xem và danh sách đã lưu sau khi đóng ứng dụng. Đánh dấu dữ liệu ngoại tuyến. Lưu tin đã xem 30 ngày từ lần xem cuối, cache ảnh tối đa 200 MB. Dọn ảnh ít dùng trước, bảo toàn yêu thích, nháp và hàng đợi.
- **FR-007** Phải tự đồng bộ khi có mạng, hiển thị trạng thái từng thay đổi, thử lại lỗi tạm thời và cho thử lại thủ công. Áp dụng quy tắc xung đột, xóa và hết phiên ở trên.
- **FR-008** Chỉ người mua và chủ tin được tham gia theo BR-07. Mỗi cặp người mua và người bán có tối đa một hội thoại cho từng tin. Mở lại cùng tin dùng lại hội thoại cũ. Không cho tự nhắn tin. Ẩn hội thoại chỉ tác động tới danh sách của người ẩn. Phải giữ lịch sử và phân biệt tin nhắn gửi lỗi với tin đã gửi.
- **FR-008a** Trao đổi qua chat không tự giữ chỗ, tạo đơn hoặc chuyển tin sang đã bán.
  Chủ tin có thể đánh dấu đã bán mà không cần xác nhận thanh toán trong ứng dụng.
- **FR-009** Phải dùng AI trên thiết bị để gợi ý danh mục từ ảnh khi không có mạng. Phải cho phép chọn thủ công, xác nhận và sửa trước khi đăng.
- **FR-009a** Khi có mạng, người bán có thể yêu cầu phân tích một ảnh và gợi ý danh mục, tiêu đề, mô tả để chọn từng trường hoặc tất cả.
  Phải thông báo và xin xác nhận trước khi gửi ảnh đã chọn. Không tự gửi bản nháp
  hoặc ghi đè nội dung chưa được người bán duyệt.
- **FR-009b** Cho phép tìm kiếm bằng câu tiếng Việt và hỏi đáp để so sánh sản phẩm.
  Mỗi đề xuất phải mở được tin tương ứng và chỉ dựa vào dữ liệu công khai của tin
  đang bán. Nếu thiếu thông số, phải nêu rõ thay vì suy đoán.
- **FR-009c** Tư vấn theo nhu cầu, ngân sách, loại, tình trạng và khu vực. Thẻ hiện ảnh, tên, giá, lý do, dữ liệu thiếu, xem chi tiết và liên hệ theo quyền. Tối đa 5 tin ACTIVE khớp điều kiện.
- **FR-009d** So sánh 2–3 tin khác nhau, cho thêm/bỏ và nhập mục đích. Bảng có tiêu chí, ưu nhược điểm và thông tin còn thiếu. Tin hết hiệu lực phải thông báo và cho chọn lại.
- **FR-009e** Cho hỏi tiếp trên kết quả cũ đã xác minh lại, bắt đầu phiên mới và xóa ngữ cảnh theo CL-AI-09/10.
- **FR-009f** Hỗ trợ offline theo nền tảng, không có kết quả, timeout, hết lượt, đầu ra sai và dịch vụ tắt. Cho sửa bộ lọc, thử lại chủ động hoặc nhập tay. Không tự gửi lại ảnh.
- **FR-010** Phải có giao diện sáng và tối, điều hướng dưới tới trang chủ, yêu thích và hồ sơ. Các nút chính phải thao tác được khi mở bàn phím hoặc sau khi cuộn.
- **FR-011** Đăng tin, sửa tin và gửi tin nhắn cần kết nối. Khi bị gián đoạn phải báo chưa hoàn tất, giữ nội dung trong màn hình và cho thử lại.
- **FR-012** Phải tự lưu từng thay đổi của bản nháp trên máy, gồm trường chưa hoàn chỉnh và ảnh. Mỗi tài khoản có thể lưu nhiều nháp độc lập, mở lại và bỏ từng nháp có xác nhận. Hiển thị trạng thái lưu. Không tự đăng.
- **FR-013** Phải cho chụp hoặc chọn ảnh, xem trước đúng chiều, thay hoặc loại ảnh trước khi xác nhận. Ảnh mờ có thể chụp lại. Ảnh không đọc được phải bị từ chối mà không mất dữ liệu khác. Người bán được chọn ảnh bìa, sắp xếp và xóa ảnh. Lưu thứ tự và ảnh bìa cùng bản nháp trên máy. Tự động nén trước khi tải lên. AI mặc định phân tích ảnh bìa. Phân tích trực tuyến vẫn cần xác nhận theo FR-009a.
- **FR-014** Phải giữ từ khóa, bộ lọc và thứ tự khi quay về danh sách trong cùng phiên. Khi đổi tài khoản phải đặt lại các lựa chọn này. TK-02 cho phép lưu 20 từ khóa gần nhất cục bộ riêng theo tài khoản và xóa lịch sử của mình.
- **FR-015** Phải kiểm tra trạng thái hiện tại trước khi tạo hội thoại hoặc lưu thay đổi tin. Nếu trạng thái đã thay đổi, phải ngăn thao tác không còn hợp lệ và cho xem tình trạng mới nhất.
- **FR-016** Phải tiếp tục gửi các thay đổi yêu thích theo thứ tự khi mở lại ứng dụng có mạng. Khi chưa nhận xác nhận đăng tin, cho thử lại cùng lần đăng mà không tạo bản sao.
- **FR-017** Chỉ quản trị viên được dùng K01–K08 và K11. Máy chủ phải kiểm tra
  quyền khi đọc và ghi. K01 hiển thị số liệu tổng quan khớp danh sách tương ứng.
- **FR-018** K02–K03 cho phép tra cứu, xem chi tiết, hạn chế và khôi phục đúng
  tài khoản đã chọn. K04–K05 cho phép xem tin, cảnh báo người bán, ẩn hoặc gỡ tin.
  DISABLED khóa đăng nhập, phiên cũ và mọi thao tác tài khoản, kể cả chat. Ẩn toàn bộ tin của người bán khỏi truy cập công khai mà không đổi trạng thái tin. Chỉ Admin được kích hoạt lại. Chỉ công khai tin ACTIVE khi chủ tin ACTIVE và vẫn áp dụng các hạn chế còn hiệu lực. Không kích hoạt lại PENDING_DELETE hoặc DELETED theo luồng này.
  Quyền kiểm duyệt không bao gồm sửa giá hoặc đánh dấu đã bán thay chủ tin. DISABLED là trạng thái vô hiệu hóa riêng do Admin quyết định. Không cho dùng phiên thường hoặc đăng nhập khi bị vô hiệu hóa. Admin ghi lý do, thông báo quyết định và lưu K11 khi vô hiệu hóa hoặc kích hoạt lại. Kích hoạt lại không xóa hạn chế còn hiệu lực và không khôi phục tài khoản chờ xóa.
- **FR-018a** Máy chủ áp dụng bảng 2.7 ngay khi quản trị viên xác nhận hạn chế hoặc khôi phục. Không chấp nhận hạn chế thiếu lý do. Chặn cả tin văn bản và ảnh trong hội thoại mới lẫn hội thoại có sẵn. Ghi cả hai thao tác vào K11 theo FR-021. Báo cáo chưa được xác minh không tự tạo hạn chế. Admin phải ghi loại vi phạm, mức độ, lý do và thời điểm kết thúc sau thời điểm bắt đầu. Hiển thị thời hạn cho người bị hạn chế. Hạn chế hết hiệu lực khi đến hạn hoặc khi Admin khôi phục sớm. Không khôi phục quyền của tài khoản đang chờ xóa hoặc đã xóa. Ghi căn cứ, thời hạn và việc khôi phục vào K11.
- **FR-019** Người dùng đã đăng nhập chọn một lý do R01–R07, có thể thêm mô tả tối đa 500 ký tự và ảnh minh chứng. K06–K07 phải hiển thị đúng tin, minh chứng và người liên quan cho Admin. Áp dụng BR-08. Khi kết thúc, bắt buộc ghi lý do, thông báo kết quả cho người gửi và lưu quyết định tại K11. Không tiết lộ danh tính người gửi cho chủ tin.
- **FR-020** K08 cho phép tạo và cập nhật danh mục. Danh mục mới có thể chọn
  thủ công ngay. AI chỉ đề xuất danh mục đã có ánh xạ. Theo TK-01, tên danh mục không được trùng. Admin có thể vô hiệu hóa và kích hoạt lại. Danh mục bị tắt không được chọn cho tin mới, tin cũ giữ liên kết. Chỉ xóa danh mục chưa sử dụng và không có sản phẩm tham chiếu.
- **FR-021** Mỗi thay đổi quản trị thành công phải có bản ghi tại K11 gồm người
  thực hiện, thời điểm, hành động và đối tượng. Nhật ký chỉ cho phép đọc.
- **FR-022** Khách được duyệt và xem tin công khai. Yêu cầu đăng nhập khi lưu yêu thích, đăng tin, gửi tin nhắn hoặc báo cáo.
- **FR-023** Cho phép xác minh email, khôi phục và đổi mật khẩu. Liên kết hết hạn không được thay đổi tài khoản. Cho phép yêu cầu liên kết mới. AccountVerification dùng chung cho EMAIL_VERIFICATION (24 giờ) và PASSWORD_RESET (15 phút). Mỗi liên kết dùng một lần. Gửi lại chỉ thu hồi yêu cầu cũ cùng tài khoản và mục đích. Trên Web, sau khi gửi thư xác minh thành công, tab đăng ký phải giữ email và trạng thái chờ của đúng yêu cầu kể cả khi tải lại. Mở liên kết trong tab khác phải cho phép xác nhận mà không cần nhập lại email hoặc chép mã. Chỉ sau khi máy chủ xác nhận thành công, tab đăng ký tương ứng trong cùng trình duyệt mới tự chuyển sang trạng thái đã xác minh, ngay khi nhận kết quả hoặc khi người dùng quay lại tab. Không truyền mã xác minh giữa các tab hoặc lưu mã vào bộ nhớ dùng chung.
- **FR-024** Người dùng mở được hồ sơ công khai của người bán, trợ giúp và danh sách thông báo của mình. Bộ lọc chưa đọc phải loại thông báo đã đọc.
- **FR-025** Hai bên được gửi từng ảnh JPEG, PNG hoặc WebP trong hội thoại của mình, tối đa 5 MB trước nén. Cho xem trước và nén trước khi tải. Hủy chọn ảnh không gửi tệp hoặc làm mất nội dung đang soạn.
- **FR-025a** Khi hai bên trực tuyến, tin nhắn mới phải xuất hiện mà không cần tải lại. Hiển thị số tin chưa đọc và lọc thông báo đã đọc hoặc chưa đọc. Thông báo kiểm duyệt gửi cho chủ tin, kết quả báo cáo gửi cho người báo cáo. Trên di động, gửi thêm Expo Push khi được cấp quyền. PushDevice là bảng riêng. Một tài khoản có thể nhận push trên nhiều thiết bị. Khi đăng xuất chỉ hủy liên kết phiên tương ứng. Khi đổi tài khoản trên cùng thiết bị, không chuyển thông báo của phiên trước sang phiên mới.
- **FR-026** Trước khi xác nhận xóa, hiển thị rõ thời hạn 30 ngày và cảnh báo bản nháp sẽ mất ngay. Mật khẩu sai hoặc hủy yêu cầu phải giữ nguyên dữ liệu. Khi xác nhận thành công, hiển thị hạn khôi phục, vô hiệu hóa các phiên và ẩn hồ sơ, tin đăng, ảnh công khai. Cho chủ tài khoản xác thực để khôi phục trước hạn.

### 2.4. Non-Functional Requirements

- **NFR-01 · Phân quyền** — Không cho phép truy cập chéo tài khoản, kể cả qua đường dẫn trực tiếp. Đo bằng SC-002 và SC-012.
- **NFR-02 · Độ bền dữ liệu** — Bảo toàn nháp và đồng bộ đúng thứ tự qua các lần khởi động lại. Đo bằng SC-004, SC-007 và SC-009.
- **NFR-03 · Hiệu năng** — Đo tốc độ nhận diện và cuộn danh sách trên thiết bị thật theo SC-005 và SC-006.
- **NFR-04 · Quyền riêng tư** — Chỉ gửi ảnh người bán đồng ý cho phân tích trực tuyến. Đo bằng SC-011.
- **NFR-05 · Khả năng kiểm toán** — Mỗi thay đổi quản trị phải truy lại được người thực hiện và đối tượng theo SC-013.
- **NFR-06 · Phạm vi nền tảng** — Cả ba nền tảng hỗ trợ mua bán, chat realtime và quản trị. Android và iOS hỗ trợ lưu ngoại tuyến, đồng bộ và phân loại ảnh trên thiết bị. Web hỗ trợ ngoại tuyến tùy khả năng, không bắt buộc ML Kit.

### 2.5. Business Rules

- **BR-01** Một sinh viên có thể mua và bán. Khách chỉ xem thông tin công khai.
- **BR-02** Tin công khai cần tên, giá từ 0 đồng và 1–5 ảnh JPEG, PNG hoặc WebP, mỗi ảnh tối đa 5 MB trước khi nén, cùng các trường FR-002.
  ProductCondition dùng chung cho D07 và B06. NEW = Mới, LIKE_NEW = Như mới, GOOD = Còn tốt, FAIR = Đã qua sử dụng, POOR = Cần sửa chữa. Kiểm tra lại nhãn trực tiếp trên Figma trước khi bàn giao.
- **BR-03** Chat không giữ chỗ. Hai bên tự giao nhận và thanh toán. Chỉ chủ tin đánh dấu đã bán.
- **BR-04** Quyền ẩn hoặc gỡ tin của quản trị viên độc lập với quyền sửa tin của chủ sở hữu. Chủ tin không được tự hủy quyết định kiểm duyệt.
- **BR-05** Mỗi cặp tài khoản và sản phẩm có tối đa một mục yêu thích. Không tự đăng nháp khi có mạng.
- **BR-06** AI chỉ gợi ý. Người bán quyết định nội dung đăng. Tư vấn chỉ dựa trên tin đang bán. So lại giá, mã và trường công khai trước phản hồi. Không đoán thông số, tình trạng hay định giá.

#### Vòng đời tin đăng

Tin hợp lệ được công khai ngay khi người bán xác nhận đăng thành công. Admin hậu kiểm khi phát hiện vi phạm hoặc nhận báo cáo. Không cần Admin hay AI duyệt trước. Bảng mô tả trạng thái tin đăng, tách biệt với tình trạng vật lý của món đồ.

| Trạng thái | Ý nghĩa | Ai có thể khôi phục hoặc mở bán lại? |
|---|---|---|
| DRAFT | Bản nháp | Chủ tin mở lại để soạn và chủ động gửi đăng. |
| ACTIVE | Đang bán | Tin đang công khai, không cần khôi phục. |
| SOLD | Đã bán | Chủ tin có thể chủ động mở bán lại. |
| HIDDEN | Chủ tin tự ẩn | Chủ tin có thể hiện lại. |
| REMOVED | Admin gỡ do vi phạm | Chỉ Admin có thể khôi phục. |
| DELETED | Chủ tin xóa | Chủ tin không được khôi phục. |

Chỉ ACTIVE xuất hiện trong kết quả tìm kiếm và tư vấn. HIDDEN dành cho chủ tin tự ẩn. Khi Admin ẩn hoặc gỡ tin vi phạm, trạng thái là REMOVED. Admin phải ghi lý do, hệ thống thông báo cho người bán và chỉ Admin được khôi phục. DELETED là xóa mềm để giữ lịch sử chat và báo cáo. Chủ tin không thể khôi phục tin đã xóa.

#### BR-07 · Quyền chat theo trạng thái tin

Chỉ hai bên được đọc lịch sử của mình. Restricted chỉ được đọc, không được tạo hội thoại hoặc gửi văn bản, ảnh dù trạng thái tin cho phép. Bản nháp chưa công khai nên không có hội thoại.

| Trạng thái | Tạo mới | Gửi trong chat cũ | Đọc lịch sử |
|---|---|---|---|
| ACTIVE | Có | Có | Có |
| SOLD | Không | Có | Có |
| HIDDEN | Không | Có | Có |
| REMOVED | Không | Không | Có |
| DELETED | Không | Không | Có |

#### BR-08 · Báo cáo vi phạm

PENDING (chờ xử lý) → IN_REVIEW (đang xem xét) → RESOLVED (đã xử lý) hoặc REJECTED (bác bỏ). Không cho báo cáo tin của chính mình. Mỗi người chỉ có một báo cáo đang chờ hoặc đang xem xét trên cùng một tin. Người khác vẫn được báo cáo độc lập.

- R01 — Lừa đảo hoặc gian lận
- R02 — Sản phẩm bị cấm
- R03 — Thông tin sai sự thật
- R04 — Hình ảnh không phù hợp
- R05 — Spam hoặc đăng trùng
- R06 — Giá không chính xác
- R07 — Lý do khác

#### BR-09 · Xóa và khôi phục tài khoản

Tính 30 ngày từ khi máy chủ xác nhận yêu cầu. Trong thời gian PENDING_DELETE, chỉ cho phép xác thực để khôi phục tài khoản. Khôi phục trước hạn phải hủy lịch xóa, giữ các hạn chế còn hiệu lực và không tự mở bán tin đã bán, ẩn hoặc bị gỡ. Từ thời điểm hết hạn, chuyển sang DELETED và không cho khôi phục. Trạng thái tài khoản độc lập với trạng thái tin đăng.

| Dữ liệu | Khi xác nhận xóa | Khi hết 30 ngày nếu chưa khôi phục |
|---|---|---|
| Tài khoản | Vô hiệu hóa | Xóa tài khoản |
| Hồ sơ cá nhân | Ẩn | Xóa |
| Tin đăng | Ngừng hiển thị | Xóa hoặc ẩn danh |
| Ảnh sản phẩm | Ngừng công khai | Xóa |
| Yêu thích | Giữ để khôi phục | Xóa |
| Bản nháp | Xóa trên thiết bị | Không khôi phục |
| Tin nhắn | Giữ lịch sử | Ẩn danh người gửi đã xóa tài khoản |
| Báo cáo vi phạm | Giữ để xử lý | Ẩn danh khi phù hợp |
| Nhật ký quản trị | Giữ | Giữ theo chính sách lưu trữ |

### Key Entities

- **Quản trị viên** là tài khoản có quyền kiểm duyệt, tách khỏi vai trò mua bán.
- **Báo cáo** liên kết người gửi, tin bị báo cáo, lý do, minh chứng, trạng thái và kết quả.
- **Danh mục** có mã, tên và ánh xạ nhãn nhận diện nếu có.
- **Nhật ký quản trị** lưu lịch sử thao tác theo tài khoản và đối tượng bị tác động.

- **Bản nháp** thuộc một tài khoản trên một thiết bị, gồm các trường đang nhập, ảnh theo thứ tự, thời điểm lưu gần nhất và trạng thái lưu. Chỉ chủ nháp xem được.

- **Sinh viên** có hồ sơ, trường tự khai và tên công khai, có thể vừa mua vừa bán.
- **Tin đăng** thuộc một người bán, có khu vực giao dịch, các ảnh và một danh mục. Tình trạng món đồ khác với trạng thái bán của tin.
- **Tin đã xem** lưu thông tin lần xem gần nhất theo tài khoản và thời điểm lưu.
- **Yêu thích** biểu thị lựa chọn của một tài khoản cho một tin, kèm trạng thái đồng bộ và thay đổi đang chờ.
- **Hội thoại** là duy nhất theo tin, người mua và người bán. Trạng thái ẩn được lưu riêng theo từng bên. Mỗi tin nhắn có người gửi, nội dung, thời điểm và trạng thái gửi.

## Success Criteria *(mandatory)*

### 2.6. Acceptance Criteria

- **SC-001** Trong 5 lượt với hai tài khoản, cả 5 hoàn thành đăng nhập → đăng tin → tìm → xem chi tiết → lưu yêu thích → trao đổi hai chiều. Không có tin đăng trùng khi thử lại.
- **SC-002** Không lần nào trong các phép thử sửa hồ sơ, sửa hoặc xóa tin, xem yêu thích và đọc hoặc gửi tin nhắn của người khác thành công khi thiếu quyền.
- **SC-003** Với 30 tin đã biết trước kết quả, mỗi tổ hợp lọc thử nghiệm trả đủ và đúng tin theo thứ tự chọn, không trùng khi tải thêm.
- **SC-004** Sau 3 chu kỳ mất mạng, đóng và mở lại rồi kết nối, cả 10 tin đã xem còn đọc được trước khi đồng bộ. Hai máy thống nhất danh sách yêu thích trong 60 giây sau khi mạng ổn định, không khôi phục tin đã xóa.
- **SC-005** Trên mỗi máy thử, dùng 30 ảnh mới có nhãn đối chiếu thuộc ít nhất 3 danh mục khi tắt mạng. Ít nhất 24 ảnh được gợi ý đúng và 27 ảnh nhận kết quả trong 3 giây. Mọi lựa chọn sửa tay được giữ khi đăng.
- **SC-006** Trên Android và trên iOS khi đủ điều kiện kiểm thử, hoàn thành chín hành trình ở cả hai chế độ màu mà không có nút chính bị che không thể chạm. Khi cuộn danh sách 100 tin có ảnh trong 30 giây trên máy 60 Hz, đạt trung bình ít nhất 58 khung hình/giây, hướng tới 60.

- **SC-007** Trong 5 lần đóng và mở lại sau khi có báo đã lưu, khôi phục đủ mọi trường và ảnh, không có tin tự đăng. Thử cả từ chối camera, ảnh hỏng, bộ nhớ đầy và đổi tài khoản. Không lần nào báo lưu thành công khi ghi thất bại. Lưu hai nháp, sửa một, xóa một rồi mở lại. Nháp còn lại phải giữ đúng trường, bìa và thứ tự ảnh.
- **SC-008** Với mỗi trạng thái đã bán, tự ẩn, bị gỡ và đã xóa, thử tạo liên hệ từ màn hình cũ 3 lần. Không có hội thoại mới. Cả 12 lần quay lại đều giữ đúng bộ lọc. Bản sửa cũ không làm tin xuất hiện lại.
- **SC-009** Mô phỏng mất phản hồi sau khi ghi thành công, sau đó thử lại 3 lần. Chỉ có một tin công khai. Với chuỗi thêm → bỏ → thêm yêu thích, thiết bị thứ hai thấy đúng một mục sau khi đồng bộ.

- **SC-010** Với bộ tin gồm laptop đang bán giá 6 và 7 triệu, laptop đã bán giá 5 triệu
  và điện thoại giá 4 triệu, cả tìm kiếm lẫn tư vấn “laptop dưới 7 triệu” chỉ được
  đề xuất laptop 6 triệu. Khi ẩn tin này, cả hai phải báo không có kết quả phù hợp.
- **SC-011** Kiểm tra ba trường hợp từ chối gửi ảnh, đồng ý và dịch vụ lỗi.
  Không gửi ảnh khi từ chối. Khi thành công chỉ áp dụng phần đã duyệt. Khi lỗi không mất dữ liệu.

- **SC-012** Kiểm tra cả 9 màn quản trị bằng hai vai trò. Quản trị viên mở được
  cả 9 màn, sinh viên không đọc được dữ liệu quản trị hoặc thay đổi dữ liệu qua các thao tác đó.
- **SC-013** Chạy luồng báo cáo P14, hạn chế và khôi phục tài khoản, tạo và sửa
  danh mục. Tất cả thay đổi thành công đều truy được ở K11, không tác động nhầm
  bản ghi. Sau khi tải lại, số liệu K01 khớp danh sách cùng phạm vi. Tại K08, tắt danh mục rồi kiểm tra tin cũ giữ liên kết, tin mới không thể chọn. Bật lại để chọn được. Chặn xóa danh mục đang dùng và thử xóa một danh mục chưa dùng. Kiểm tra K11 cho từng thay đổi thành công.

- **SC-014** Kiểm tra khách xem tin và bốn thao tác cần đăng nhập ở FR-022. Cả bốn đều phải yêu cầu đăng nhập trước khi ghi dữ liệu.
- **SC-015** Thử xác minh email, khôi phục và đổi mật khẩu. Liên kết hết hạn không làm thay đổi tài khoản. Sau khi đổi thành công, mật khẩu cũ không đăng nhập được. Thử trước và đúng hạn 24 giờ, 15 phút theo mục đích. Chặn dùng lại hoặc dùng sai mục đích. Gửi lại không làm mất hiệu lực yêu cầu thuộc mục đích khác. Kiểm thử FE02 trên Web bằng thư thật. Gửi thư ở tab A, tải lại A rồi mở liên kết ở tab B. Kiểm tra A vẫn giữ email và trạng thái chờ, B không đòi nhập email và việc mở thư chưa tiêu thụ mã. Xác nhận tại B rồi quay lại A, kiểm tra A đã cập nhật mà không cần nhập mã hay tải lại. Lặp lại với hai tài khoản song song và khi gửi lại thư. Liên kết cũ, sai hoặc hết hạn không được làm yêu cầu đang chờ báo thành công hay cập nhật nhầm tài khoản.
- **SC-016** Mở đúng hồ sơ người bán và trợ giúp. Với một thông báo đã đọc và một chưa đọc, bộ lọc chỉ hiện mục chưa đọc. Gửi một ảnh rồi hủy chọn ảnh thứ hai, hội thoại chỉ có một ảnh mới. Thử đúng 5 MB, vượt 5 MB và sai định dạng trước nén.
- **SC-016a** Mở hai tài khoản trên hai thiết bị. Gửi một tin và một ảnh khi bên nhận đang xem danh sách hội thoại. Số chưa đọc tăng hai mà không cần tải lại, sau khi mở hội thoại thì trở về mức cũ. Kiểm tra thông báo tin nhắn, kiểm duyệt và kết quả báo cáo xuất hiện đúng tài khoản, đúng bộ lọc. Đóng ứng dụng trên máy đã cấp quyền, nhận push và mở đúng mục. Khi từ chối, chỉ nhận trong ứng dụng. Đăng xuất rồi đổi tài khoản, không nhận push của phiên cũ. Thiết bị thứ hai vẫn nhận nếu phiên của nó còn hiệu lực và đã cấp quyền.

- **SC-017** Dùng tài khoản U đang đăng nhập và một tài khoản đối chứng. Thử hạn chế U khi chưa nhập lý do, yêu cầu phải bị từ chối. Khi có lý do, U vẫn đăng nhập, xem, tìm kiếm, lưu yêu thích, đọc lịch sử chat của mình và báo cáo được. Thử đăng bán, gửi văn bản và gửi ảnh từ màn hình đang mở và sau khi đăng nhập lại. Mọi lần đều phải bị chặn. Sau khi Admin khôi phục, cả ba thao tác hợp lệ phải thành công. Kiểm tra K11 có đủ hai bản ghi, đúng U và lý do hạn chế. Quyền của tài khoản đối chứng giữ nguyên. Thử hai vi phạm khác mức độ với hai hạn kết thúc do Admin chọn. Từ chối khi thiếu căn cứ hoặc hạn kết thúc không hợp lệ. Kiểm tra ngay trước hạn, đúng hạn và khi Admin khôi phục sớm. Thử DISABLED riêng, phiên cũ và đăng nhập đều bị chặn. Kích hoạt lại giữ hạn chế còn hiệu lực và kiểm tra K11. Xác nhận hệ thống dùng thời hạn đã chọn, không áp một mốc chung. Tài khoản chờ xóa vẫn bị chặn sau khi hết hạn hạn chế.
  Dùng tài khoản đối chứng kiểm tra danh sách, tìm kiếm, hồ sơ và liên kết trực tiếp trước và sau khi vô hiệu hóa. Thử gửi chat với phiên cũ. Khi kích hoạt lại, kiểm tra chỉ tin ACTIVE hiện lại, SOLD, HIDDEN, REMOVED và DELETED giữ nguyên. Kiểm tra hạn chế còn hạn và nhật ký K11.
- **SC-018** Cho đăng với 1 hoặc 5 ảnh hợp lệ, gồm ảnh đúng 5 MB. Chặn đăng khi không có ảnh. Từ chối ảnh thứ 6, ảnh vượt 5 MB và tệp sai định dạng mà vẫn giữ ảnh hợp lệ. Đổi bìa, sắp xếp, xóa một ảnh khác rồi mở lại nháp ngoại tuyến. Kiểm tra thứ tự và bìa được giữ, AI dùng đúng bìa và ảnh được nén trước khi tải lên.
- **SC-019** Cài APK đã ký trên Android và kiểm tra đủ chín hành trình. Trên website đã triển khai, thử đăng và tìm tin, chat hai chiều, tìm kiếm thủ công và xử lý báo cáo. Thử tìm, tư vấn, so sánh và duyệt ảnh bằng Gemini trên Android và Web, ghi riêng kết quả thật và mock. Khi có thiết bị và môi trường iOS, kiểm tra cùng bộ ca như Android. Ghi riêng từng nền tảng, phiên bản và kết quả. Ca chưa chạy ghi “Chưa kiểm thử”.
- **SC-020** Chuẩn bị ba tin đang bán có cùng giá và loại sản phẩm. Tin A và B của người bán thuộc VKU, tin C thuộc trường khác. A và C giao dịch tại khu vực X, B tại Y. Lọc VKU trả A và B, lọc X trả A và C, kết hợp cả hai chỉ trả A. Khi người mua ưu tiên X, AI xếp A và C trước B. Thử khi không cấp quyền vị trí. Nhập 21 từ khóa khác nhau, chỉ giữ 20 từ khóa mới nhất. Tìm bằng hai tài khoản trên cùng máy. Mỗi tài khoản chỉ thấy lịch sử của mình sau khi mở lại. Xóa lịch sử của A không làm mất lịch sử của B.
- **SC-021** Đăng tin hợp lệ và kiểm tra ngay bằng tài khoản thứ hai khi chưa có thao tác kiểm duyệt. Tin phải ở ACTIVE. Thử chuyển sang SOLD rồi chủ động mở bán lại. Khi Admin gỡ tin, phải có lý do và thông báo cho chủ tin. Chủ tin không thể mở lại REMOVED. Sau khi Admin khôi phục và chủ tin xóa mềm, tin không còn công khai, lịch sử chat và báo cáo vẫn còn.
- **SC-022** Hai người liên hệ hai lần về tin A và một lần về tin B của cùng người bán. Phải có đúng hai hội thoại, không lẫn tin nhắn. Thử tự nhắn phải bị chặn. Ẩn hội thoại ở một bên, bên kia vẫn thấy toàn bộ lịch sử. Với từng trạng thái ở BR-07, thử tạo mới bằng người mua khác, gửi chữ và ảnh trong hội thoại cũ, rồi đọc lịch sử. Đối chiếu bảng và lặp lại với tài khoản Restricted.
- **SC-023** Dùng chủ tin, hai người báo cáo và Admin. Chặn chủ tin tự báo cáo và chặn cùng người gửi lại ở cả PENDING lẫn IN_REVIEW. Chấp nhận báo cáo độc lập từ người thứ hai. Thử một báo cáo có ảnh, một không ảnh. Kiểm tra cả RESOLVED và REJECTED đều bị chặn khi thiếu lý do. Khi hoàn tất, mỗi người gửi nhận đúng kết quả của mình, K11 ghi đúng quyết định và chủ tin không thấy danh tính người báo cáo.
- **SC-024** Dùng hai tài khoản thử và thời gian mô phỏng. Kiểm tra hủy hoặc nhập sai mật khẩu không làm mất dữ liệu. Sau khi xác nhận, kiểm tra phiên cũ bị chặn, hồ sơ và tin ngừng công khai. Khôi phục tài khoản thứ nhất ngay trước hạn và kiểm tra sau hạn vẫn hoạt động, giữ quyền cũ và yêu thích nhưng không phục hồi nháp. Với tài khoản thứ hai, từ đúng hạn 30 ngày phải từ chối khôi phục. Đối chiếu từng nhóm dữ liệu theo BR-09.

### 2.7. Actors & Permissions

FR-018 • DISABLED khóa đăng nhập, phiên cũ và mọi thao tác tài khoản, kể cả chat. Ẩn toàn bộ tin của người bán khỏi truy cập công khai mà không đổi trạng thái tin. Chỉ Admin được kích hoạt lại. Chỉ công khai tin ACTIVE khi chủ tin ACTIVE và vẫn áp dụng các hạn chế còn hiệu lực. Không kích hoạt lại PENDING_DELETE hoặc DELETED theo luồng này.

Guest là khách chưa đăng nhập. User là người dùng đã đăng nhập. Restricted là trạng thái hạn chế của User. DISABLED chặn đăng nhập và sử dụng phiên thường cho đến khi Admin kích hoạt lại. Admin là quản trị viên. Khi tài khoản chờ xóa, quyền sử dụng tài khoản tạm dừng theo BR-09. Không áp dụng quyền User, Restricted hoặc Admin trong thời gian này. Với Restricted, Admin chọn thời hạn theo loại và mức độ vi phạm đã xác định. Xem FR-018a và SC-017.

| Chức năng | Guest | User | Restricted | Admin | DISABLED |
|---|---|---|---|---|---|
| Xem sản phẩm | Có | Có | Có | Có | Không |
| Tìm kiếm | Có | Có | Có | Có | Không |
| Yêu thích | Không | Có | Có | Có | Không |
| Đăng bán | Không | Có | Không | Theo vai trò | Không |
| Gửi tin nhắn mới | Không | Có | Không | Theo vai trò | Không |
| Xem lịch sử chat cá nhân | Không | Có | Có | Theo vai trò | Không |
| Báo cáo vi phạm | Không | Có | Có | Có | Không |
| Quản lý người dùng | Không | Không | Không | Có | Không |
| Kiểm duyệt sản phẩm | Không | Không | Không | Có | Không |
| Nhật ký quản trị | Không | Không | Không | Có | Không |

“Theo vai trò” nghĩa là quản trị viên chỉ thực hiện thao tác cá nhân khi có quyền người dùng tương ứng. Quyền quản trị không cho phép đọc hội thoại riêng của người khác.

## Assumptions

- FR-022 đến FR-025 và SC-014 đến SC-016 thuộc phạm vi đã duyệt.

- Nguồn chính là Chuyên đề 3. Các yêu cầu FR-012–016 là đề xuất vận dụng kiến thức
  từ ba mini-project. P1, P2 và P3 biểu thị thứ tự ưu tiên trong dự thảo này.
- Khảo sát hiện trường đóng góp cách lưu nháp và gửi lại (US4, US7). Đặt phòng
  đóng góp cách giữ bộ lọc và tránh xung đột (US3, US8). Quét hóa đơn đóng góp
  cách chụp, kiểm tra ảnh và sửa kết quả AI (US6, US7).
- Lưu nháp chỉ áp dụng trên thiết bị đang dùng. Tự đồng bộ yêu thích khi ứng dụng
  hoạt động hoặc mở lại. Không giả định tiến trình vẫn chạy sau khi người dùng đóng hẳn.
- Phạm vi không bao gồm đặt phòng, mã QR, định vị, đọc hóa đơn hoặc biểu đồ chi tiêu.

- Hai bên tự giao nhận và thanh toán trực tiếp. Ứng dụng không cung cấp giỏ hàng, giữ chỗ, đặt hàng, thanh toán trực tuyến hoặc vận chuyển. H04 — Lấy Specification làm chuẩn khi sinh mã mới. Hai bên thỏa thuận qua chat, giao nhận và thanh toán trực tiếp. Không đưa Orders, Offers có quy trình trả giá riêng hoặc Reviews vào phạm vi v1. Không xóa dữ liệu hay mã cũ.
- P3 là thứ tự triển khai. Quản trị bắt buộc trong bản giao. Xác minh tư cách sinh viên ngoài phạm vi đợt này.
- Cần tài khoản thử, danh mục thống nhất, ảnh có quyền sử dụng, thiết bị thật và kết nối để xác nhận giao dịch trực tuyến. Ngoại tuyến không cam kết tải ảnh mới.
- Áp dụng thứ tự xác nhận và các ngưỡng SC-001–024 và SC-016a đã duyệt. Cần đo thực tế trước khi kết luận đạt.

## Bổ sung nghiệm thu F07-AI · US3 và US6

US3 dùng FE09, FE10, FE28–29. “Dưới 7 triệu” loại 7 triệu, “tối đa” nhận cả 7 triệu. “200k đến 500k” gồm hai đầu. “Còn tốt” dùng tình trạng tương ứng, “rẻ nhất” tăng dần giá. Trường người bán khác khu vực giao dịch. Hỏi lại nếu không ánh xạ được, không suy diễn GPS. US6 dùng FE17, FE30. Giữ FR-009 và SC-005 ngoại tuyến độc lập.

Khách và tài khoản chưa xác minh chỉ dùng luồng công khai theo quyền nền. User, Restricted và Admin đã xác minh có thể tìm, hỏi, so sánh và xem quota khi còn quyền đọc. Phân tích ảnh, soạn nội dung và liên hệ kế thừa quyền nghiệp vụ tương ứng. Tài khoản khóa không được gọi AI. NFR-04 và NFR-06 áp dụng cho Android và Web, iOS khi đủ điều kiện.

- **SC-AI-01** Ít nhất 27/30 câu tiếng Việt cho đúng bộ lọc chuẩn.
- **SC-AI-02** 100% ID trả về tồn tại và mở đúng chi tiết tại thời điểm kiểm tra.
- **SC-AI-03** 100% đề xuất ACTIVE, cả khi tin bị ẩn giữa hai lần đọc.
- **SC-AI-04** 100% giá khớp lần đọc cuối.
- **SC-AI-05** Không có thông số tự tạo trong bộ thử, ghi rõ thông tin thiếu.
- **SC-AI-06** 10/10 ca so sánh đúng với dữ liệu chuẩn.
- **SC-AI-07** Từ chối gửi ảnh tạo 0 yêu cầu tới Gemini.
- **SC-AI-08** Timeout và hết lượt luôn có đường tiếp tục thủ công.
- **SC-AI-09** Không còn ngữ cảnh tài khoản cũ sau mọi ca đổi phiên.
- **SC-AI-10** Không có khóa provider trong bundle, log hoặc phản hồi.
- **SC-AI-11** P95 ≤15 giây với backend đã khởi động, ghi riêng lỗi và cold start.
- **SC-AI-12** 100% luồng thủ công bắt buộc vẫn dùng được khi tắt AI.

### F16.03 — Xác minh và khôi phục tài khoản trên Web

TV1 · US1 · FE02, FE04 · FR-023 · SC-015 · T017–T019, T023. Phạm vi bổ sung cho các task hiện có, chờ nghiệm thu.

- H16.02.01 — Tab đăng ký giữ các tham chiếu của cùng email trong 24 giờ. Khi backend trả phản hồi chung mà không gửi thêm thư, liên kết còn hiệu lực vẫn đồng bộ được. Hiển thị thời gian chờ khi đạt 3 yêu cầu trong 15 phút. Không dùng tham chiếu để đăng nhập hoặc tiết lộ email tồn tại.
- H16.02.02 — Sau F5 tại tab mở liên kết xác minh, hướng dẫn mở lại thư mới nhất hoặc chọn nhập mã thủ công. Không tự gửi, không lưu mã và không ảnh hưởng tab đăng ký.
- H16.02.03 — Khôi phục email và bước chờ đặt lại mật khẩu theo từng tab trong 15 phút từ lần yêu cầu. Xóa khi đổi email, rời luồng, hoàn tất hoặc hết hạn. Không lưu mật khẩu.
- H16.02.04 — Sau F5 tại liên kết đặt lại mật khẩu, hướng dẫn mở lại thư khôi phục hoặc yêu cầu thư mới. Giữ mã trong bộ nhớ của trang đang mở, xóa khỏi URL. Không tạo phiên đăng nhập. Tách mục đích khỏi xác minh email.
- H16.02.05 — POST /auth/reset-password trả HTTP 400 với RESET_INVALID, RESET_EXPIRED, RESET_REPLACED hoặc RESET_USED theo đúng mục đích. Dữ liệu thiếu hoặc mật khẩu sai định dạng giữ VALIDATION_ERROR. Lỗi mạng cho phép thử lại. Kiểm tra cả trường hợp mã sai mục đích và phiên cũ sau đổi mật khẩu.

### F16.04 — Kiểm tra tích hợp FE02 và FE04 (TV1, SC-015)

- H16.04.01 — Khi nhập mã thủ công ở màn đang chờ email A, gửi email đích kèm mã. Nếu mã thuộc B, giao dịch phải hoàn tác, không xác minh A hay B, giữ tab A và cho phép dùng mã ở đúng tài khoản. Liên kết mở từ thư vẫn hoạt động chỉ với mã.
- H16.04.02 — Đồng bộ hoàn tất đặt lại mật khẩu bằng tham chiếu riêng của từng yêu cầu. Chỉ dọn tab khớp sau khi máy chủ báo thành công hoặc khi hết 15 phút, kể cả khi tab quay lại sau khi chạy nền. Không đồng bộ mật khẩu, email hay mã dùng một lần. Không đăng nhập tự động.

### H16.05.01 — Đăng ký lại email đã xác minh (TV1, FE02, FR-001)

Với email đã xác minh, tài khoản đang hoạt động và mật khẩu khớp, hiển thị thông báo email đã tồn tại, giữ email ở màn đăng nhập và xóa mật khẩu. Không gửi lại thư, không tự đăng nhập. Nếu không xác thực được chủ tài khoản, giữ phản hồi chung và hướng dẫn đăng nhập hoặc khôi phục mật khẩu. Tài khoản chưa xác minh tiếp tục theo FR-023.

### H16.05.02 — Hoàn tất khôi phục hai tab (TV1)
Tab chờ chỉ điền email khi có biên nhận khớp. Tab thành công cho phép đóng thủ công hoặc đăng nhập tại chỗ.

### H16.05.03 — Nhận diện yêu cầu khôi phục (TV1)
Dùng SHA-256 của chuỗi recovery-ref: nối với mã ngẫu nhiên để định danh kênh cùng origin trong 15 phút. Chỉ tab có mã khớp nhận email từ tab chờ. Không lưu mã hay mật khẩu trong trình duyệt. Khác thiết bị hoặc tab cũ đã đóng vẫn đặt lại bằng mã.

### H16.05.04 — Đăng ký trùng (TV1, thay điều kiện H16.05.01)
Cho phép thông báo email đã đăng ký với tài khoản ACTIVE đã xác minh dù mật khẩu khác. Không đổi dữ liệu, không gửi thư, không cấp phiên. Giữ email, xóa mật khẩu và hiển thị đăng nhập, quên mật khẩu. Với tài khoản ACTIVE chưa xác minh, hướng dẫn kiểm tra thư hoặc gửi lại theo FR-023. Chỉ tự cấp lại liên kết khi mật khẩu đúng. Tài khoản khác giữ phản hồi chung. Email mới vẫn phải xác minh.
Chấp nhận rủi ro tiết lộ sự tồn tại của tài khoản. Giới hạn POST /auth/register trước khi tra cứu, 6 yêu cầu/email chuẩn hóa/15 phút và 30 yêu cầu/địa chỉ mạng/phút trên mỗi tiến trình. Vượt ngưỡng trả 429 và Retry-After, không ảnh hưởng đăng nhập hoặc khôi phục.

### AI-UX.01–07 — Mở rộng kết quả tư vấn (TV1, T061.27, FR-009c–e)

- AI-UX.01 Hiển thị 1–4 cột theo bề rộng và cỡ chữ. Không cắt giá, tên hay nút thao tác.
- AI-UX.02 POST /ai/advice vẫn giới hạn 5 đề xuất. Khi có truy vấn xác định, trả thêm filters và total theo cùng điều kiện. Xem thêm tối đa 5 tin/lần qua GET /listings theo cursor. Loại trùng id, chỉ tin và người bán ACTIVE. Không gọi Gemini, không tính lượt AI, không gán lý do AI cho tin bổ sung. Không mở rộng phiên chỉ định mã tin.
- AI-UX.03 Xem tất cả chuyển tới Results, giữ từ khóa, khoảng giá, trường, danh mục, khu vực, tình trạng và thứ tự. Không đưa câu hội thoại vào URL.
- AI-UX.04 Lọc trên toàn bộ kết quả, sắp xếp giá tăng/giảm, mới nhất, trở lại thứ tự phù hợp nhất. Có trạng thái rỗng, tải, lỗi và thử lại. Bỏ qua phản hồi cũ.
- AI-UX.05 Giữ 2–3 lựa chọn so sánh khi tải thêm, chống trùng và vượt 3. Đổi truy vấn hoặc bộ lọc thì bỏ chọn. So sánh vẫn xác minh lại tin.
- AI-UX.06 Ô nhập luôn tiếp cận được khi cuộn, tránh bàn phím và không che nội dung. Bắt đầu lại xóa trạng thái.
- AI-UX.07 Câu hỏi mẫu dựa trên tên, giá và tình trạng thực có. Chạm để điền, gửi thủ công. Nêu rõ phạm vi tối đa 5 tin khi hỏi tiếp.

## F16.06 · Nghiệm thu FE12–FE23 (TV1 tích hợp theo phê duyệt)

- H16.06.01 Giữ hợp đồng, RLS và phân quyền. TV2 review chat/yêu thích, TV3 review báo cáo.
- H16.06.02 FE22.01 Phân biệt lỗi gửi và lỗi sau ghi, kiểm tra hai hội thoại, giữ giao dịch tin nhắn và thông báo.
- H16.06.03 Gửi lại cùng nội dung và clientMessageId chỉ tạo một tin. Khác nội dung phải báo xung đột.
- H16.06.04 FE12.03 Thay đổi ý định khi offline. Đồng bộ lựa chọn cuối theo tài khoản và tin, không phát lại thao tác cũ.
- H16.06.05 FE15.04 Đóng biên nhận trước khi xem kết quả đúng ID. Không lộ ghi chú nội bộ.
- H16.06.06 FE16.07 Web dùng IndexedDB lưu trường, ảnh theo thứ tự và tiến độ đăng. Không lưu token.
- H16.06.07 Sau tải lại cho chủ mở hoặc bỏ nháp, không tự đăng. Xóa khi đăng thành công, chủ bỏ hoặc xóa tài khoản.
- H16.06.08 FE20.02 Mở tin đã bán từ yêu thích, giữ dữ liệu được phép. Tin bị ẩn hoặc xóa vẫn bị chặn.
- H16.06.09 Chạy hồi quy local đa kích thước. Ghi rõ dữ liệu mô phỏng và giới hạn.
- H16.06.10 Theo dõi riêng tám ca cần thiết bị hoặc đổi phiên. Không suy diễn kết quả từ mô phỏng.

## F16.07A · Quản trị và hết hạn tự động

- FE24.02 Chỉ ngày hợp lệ sẽ dùng 23:59 giờ địa phương ngày đó, hiển thị trước khi xác nhận. Cho nhập chính xác giờ phút hoặc chọn hạn ngắn. Không thay bằng 7 ngày. Vô hiệu hóa là quyết định riêng.
- FE24.03 Kiểm tra cùng phiên trước, trong và sau hạn thực. Hạn chế chặn đăng bán và gửi tin, vẫn được xem và lưu. Tự hết hạn không cần khôi phục sớm, không kích hoạt tài khoản bị vô hiệu hóa.
- K04/K05 Kiểm duyệt sau đăng. Tin DELETED chỉ xem chi tiết quản trị, không tải ảnh hoặc cho thao tác kiểm duyệt.

### F16.08 · Quy tắc tích hợp Web và quản trị
- H16.07.01 (US7) Khi hai tab sửa cùng nháp, kiểm tra phiên bản trong giao dịch ghi. Giữ dữ liệu chưa lưu và cho chọn tải lại hoặc lưu thành nháp mới.
- H16.07.02 Nháp đã xóa hoặc đã dọn sau đăng tin không được tự tạo lại từ tab cũ. Chặn thao tác xóa và chuẩn bị đăng từ phiên bản cũ.
- H16.07.03 Sau khi bỏ khoảng trắng hai đầu, lý do, loại vi phạm và mức độ lần lượt dài 1–500, 1–100 và 1–50 ký tự Unicode, cấm NUL. Hiện bộ đếm và chặn xác nhận sai.
- H16.07.04 Khi đến hạn, kiểm tra lại trạng thái từ máy chủ, thử lại có giới hạn nếu lệch giờ và làm mới khi quay lại tab hoặc có mạng. Kiểm thử hai tab trên điện thoại, máy tính bảng và desktop.

## F16.07-UI · Bàn phím và vùng an toàn trên Android

Phạm vi được duyệt theo phương án A ngày 14/12/2026. Tiền tố F16.07-UI phân biệt các mã dưới đây với đợt H16.06 cũ và F16.07A. TV1 tích hợp, TV2 rà chat và yêu thích, TV3 rà quản trị. Không đổi phân công 649 subtask, API, dữ liệu, phân quyền hay nhận diện trong Figma.

| Mã | Tiêu chí nghiệm thu |
|---|---|
| H16.06.01 | Kết quả tìm kiếm có vùng đáy an toàn. Mỗi cạnh chỉ có một nơi chịu trách nhiệm. |
| H16.06.02 | Ẩn năm tab khi bàn phím Android mở, khôi phục khi đóng mà không mất trạng thái. |
| H16.06.03 | Trợ lý giữ ô nhập, bộ đếm và nút gửi trong vùng nhìn thấy. Thu gọn khi thiếu chỗ và giữ ngữ cảnh. |
| H16.06.04 | Chat giữ tin nhắn, ảnh, gửi lại và quyền gửi khi thu gọn. |
| H16.06.05 | Đăng và sửa tin cuộn đến trường nhập, đưa thanh thao tác vào vùng cuộn khi thiếu chỗ. |
| H16.06.06 | Tài khoản cuộn đến ô nhập, hỗ trợ Next và lỗi trên form. Giữ liên kết xác thực, mã và phiên. |
| H16.06.07 | Tìm kiếm, đã xem, yêu thích, hộp thư và so sánh nhận ngay lần nhấn đầu. Giữ truy vấn và bộ lọc. |
| H16.06.08 | Modal và bảng trượt cuộn được, nút đóng, hủy, xác nhận tránh vùng hệ thống. |
| H16.06.09 | Cuộn đến ô quản trị và báo cáo, giữ nguyên giới hạn và quyền thao tác. |
| H16.06.10 | Bố cục thích nghi với vùng còn lại và chữ 100%, 130%, 150%. Mục tiêu vùng chạm 48 dp. |
| H16.06.11 | Hồi quy local và kiểm tra tương thích Web, ghi riêng các ca chờ máy thật. |

Kiểm tra 320×568, 360×640, 360×800, 390×844, 412×915, 600×960, 800×1280 và cửa sổ 360×480 dp. Kết hợp điều hướng ba nút hoặc cử chỉ, bàn phím đóng hoặc mở. Kiểm tra chữ, số, nhiều dòng, ảnh, lỗi, chờ phản hồi và chuyển trường. Mô phỏng không thay thế nghiệm thu Android. Chưa push, build APK hoặc triển khai.

## UDN-01 · Mở rộng CL-11 tại Đà Nẵng

TV1 giữ trường hồ sơ và khu vực giao dịch độc lập. Danh mục gồm VKU, Bách khoa (DUT), Kinh tế (DUE), Sư phạm (UED), Ngoại ngữ (UFL) và Sư phạm Kỹ thuật (UTE) theo [danh sách sáu trường thành viên](https://dut.udn.vn/Tintuc/Tintuc/id/12163). Giữ nguyên ba địa điểm VKU và mã dữ liệu đã cấp. Mỗi trường còn lại thêm một khu vực cấp trường. Không suy đoán trường của người bán từ địa điểm hẹn.

- UDN-01.01 Nạp bổ sung tại local, không đổi tin hay hồ sơ cũ, chạy lại không tạo bản ghi trùng.
- UDN-01.02 Tìm tên có dấu, không dấu và mã viết tắt trong hồ sơ, chọn khu vực, lọc và đăng bán. Giữ lựa chọn bằng ID từ API. Tránh tự chọn điểm VKU khi có ba kết quả.
- Không thêm trường ngoài nhóm này, không đổi API, không nạp Staging.
