# Chợ Sinh Viên – đồ án đầy đủ

## Cập nhật Figma Supabase AI và Offline Sync

- [Prototype Figma tương tác](https://www.figma.com/proto/3B2rAfrRxgiydTzeYTVBwl?node-id=4-2401&starting-point-node-id=4%3A2401): 16 màn hình, 37 tương tác, 4 luồng.
- [Project Supabase](https://supabase.com/dashboard/project/oddkiyrekmfnnjxcxdhe): PostgreSQL thật, 13 bảng bật RLS, 24 tin mẫu. Máy hiện tại đã có cấu hình backend riêng trong `.env`, không đưa khóa vào Git.
- AI gợi ý danh mục theo tên và mô tả trên Flutter/web. Mô hình ML local dùng được ngay; có adapter LLM tùy chọn, cần khóa API và model riêng để bật.
- Flutter và web lưu dữ liệu đã xem để đọc khi mất mạng, lưu hàng đợi yêu thích và đồng bộ khi kết nối lại. Đơn hàng, chat và đăng tin vẫn cần mạng; chưa tải ảnh offline.
- Hướng dẫn, giới hạn, cấu hình và kịch bản kiểm thử: [docs/INTEGRATIONS.md](docs/INTEGRATIONS.md).

Backend vẫn hỗ trợ SQLite cho máy mới chưa có cấu hình Supabase. Tài khoản và phân quyền hiện dùng JWT của Express, chưa chuyển sang Supabase Auth. Ảnh vẫn lưu trên máy chủ backend.

Ứng dụng mua bán đồ cũ cho sinh viên: **backend Node.js + SQLite**, giao diện **web** (chạy ngay) và **Flutter**.

## Đã triển khai

- Đăng ký / đăng nhập JWT, mật khẩu băm scrypt
- Xác minh sinh viên bằng mã 6 số (email `.edu.vn` được đánh dấu); admin duyệt thủ công
- Cơ sở dữ liệu SQLite trên máy chủ
- Đăng tin, sửa tin, ẩn tin, tìm kiếm, danh mục, yêu thích
- Tải ảnh sản phẩm
- Đặt mua / xác nhận / giao / nhận / hủy đơn
- Chat thời gian thực (Socket.io)
- Báo cáo tin, khóa tài khoản, thống kê quản trị
- Phân quyền admin thật (không còn công tắc demo)
- Đánh giá người bán sau đơn hoàn tất: 1–5 sao, nhận xét 3–1000 ký tự, mỗi đơn một đánh giá từ người mua
- Xem đánh giá và điểm trung bình người bán; admin ẩn/hiện nội dung vi phạm trên web và Flutter

## Phần phát triển theo đề cương

Đã bổ sung F17/S38, xem đánh giá người bán S19 và quản trị đánh giá A09/AD12.
Trong Đơn mua và đơn bán, sau khi người mua xác nhận nhận hàng, chọn **Đánh giá giao dịch**.
Chọn **Xem đánh giá người bán** để xem các nhận xét công khai. Admin vào tab **Đánh giá** để ẩn hoặc hiện lại.
Đánh giá bị ẩn vẫn được giữ trong cơ sở dữ liệu và không tính vào điểm công khai.

Chạy `npm test` trong `backend` để kiểm tra quyền, trạng thái đơn, dữ liệu đánh giá, chống gửi trùng và ẩn/hiện.
Kiểm thử dùng SQLite trong bộ nhớ, không thay đổi dữ liệu giao dịch đang lưu.

Các mục đề cương còn cần triển khai: quên mật khẩu,
địa chỉ, chặn liên hệ và quy trình tranh chấp giao dịch.
Xác minh hiện vẫn là mã demo/admin duyệt, chưa phải quy trình hồ sơ xác minh đầy đủ.

### Cập nhật bộ lọc và Flutter

Đã hoàn thiện bộ lọc F04/F05/S15 trên web và Flutter: khoảng giá, tình trạng, khu vực,
trường của người bán và sắp xếp mới nhất/giá tăng/giá giảm. Nút Xóa bộ lọc khôi phục danh sách.
Khoảng giá ngược hoặc giá không hợp lệ bị từ chối cả ở biểu mẫu Flutter và API.

Flutter SDK 3.50.0 được cài tại `C:\Users\ASUS\development\flutter`.
Đã tạo cấu hình Android/web. `flutter analyze`, `flutter test` và kiểm thử API đã đạt.
Android SDK hiện thiếu cmdline-tools và chưa xác nhận giấy phép; cần hoàn tất trước khi tạo APK.
Đã tạo thành công bản Flutter web trong `cho_sinh_vien_flutter/build/web`.
Để xem: chạy `npm start` trong `backend`, mở terminal khác tại đó chạy `npm run preview:flutter`,
rồi truy cập http://127.0.0.1:8080. API vẫn chạy ở cổng 3000.

### Hồ sơ và bảo mật tài khoản

Trong tab Cá nhân, chọn **Chỉnh sửa hồ sơ** để đổi họ tên, mã sinh viên, trường học;
hoặc **Đổi mật khẩu** để nhập mật khẩu hiện tại và mật khẩu mới (8–128 ký tự).
Cả web và Flutter kiểm tra nhập lại mật khẩu. API xác minh mật khẩu hiện tại và chỉ cho cập nhật tài khoản đang đăng nhập.
Sau khi đổi mật khẩu, mọi phiên đăng nhập trước đó bị vô hiệu hóa và kết nối chat cũ bị ngắt.
Dữ liệu cũ được giữ nguyên bằng thay đổi bổ sung cột phiên đăng nhập trong SQLite.
Kiểm thử tài khoản dùng cơ sở dữ liệu trong bộ nhớ, không đổi mật khẩu tài khoản mẫu đang lưu trên máy.

### Thương lượng giá F12 S28 S29

Trong chi tiết sản phẩm, chọn **Thương lượng giá**. Người mua gửi giá, người bán có thể
chấp nhận, từ chối hoặc đề nghị giá khác; người mua cũng có thể chấp nhận hoặc trả giá tiếp.
Vào **Cá nhân → Đề nghị giá của tôi** để xem toàn bộ đề nghị mua/bán và lịch sử trả giá.
Sau khi hai bên chấp nhận, người mua chọn **Đặt mua với giá này**.
Giá trong đơn được lưu riêng, không đổi khi sửa giá tin. Đặt mua thông thường vẫn dùng giá niêm yết.

Mỗi đề nghị có hiệu lực 48 giờ tính từ lúc gửi; chấp nhận giá chưa giữ hàng.
Gửi đề nghị mới thay thế đề nghị đang chờ/đã chấp nhận của cùng người mua trên cùng sản phẩm.
Khi đặt mua, đề nghị được dùng một lần, các đề nghị còn lại của sản phẩm hết hiệu lực.
Hủy đơn không khôi phục đề nghị cũ; có thể thương lượng lại nếu sản phẩm đã mở bán.
Đề nghị được lưu SQLite, chỉ hai bên xem và xử lý; cập nhật thời gian thực khi đang kết nối.
Quá trình giữ hàng và tạo đơn nằm trong cùng một transaction.
Thông báo thương lượng cũng được lưu trong hộp thông báo F18.

### Hộp thông báo F18 S40 S41

Chọn biểu tượng chuông ở thanh trên hoặc **Cá nhân → Thông báo** trên Flutter/web.
Thông báo được lưu vào SQLite cho tin nhắn mới, đơn mua mới, thay đổi đơn hàng,
đề nghị/trả giá/chấp nhận/từ chối giá, thay đổi trạng thái tin và kết quả xử lý báo cáo.
Thông báo tin nhắn chứa tối đa 160 ký tự xem trước; mở nội dung liên quan để đọc đầy đủ.

Mở thông báo để đánh dấu đã đọc, xem chi tiết và chuyển tới đúng đơn hàng, cuộc trò chuyện,
tin đăng hoặc danh sách đề nghị của sản phẩm. Có số chưa đọc, nút đọc tất cả và tải thêm 20 mục/lần.
Số chưa đọc cập nhật qua kết nối thời gian thực và được đồng bộ khi kết nối lại.
Chỉ tài khoản nhận mới được truy cập/đánh dấu; thao tác đọc tất cả không xóa lịch sử.
Lịch sử được ghi từ lúc triển khai chức năng này, không tạo giả thông báo cho giao dịch cũ.
Đây là thông báo trong ứng dụng; chưa có thông báo đẩy hệ điều hành hoặc gửi email.
Gửi thông báo chung từ admin A10 và cài đặt bật/tắt từng loại vẫn chưa triển khai.

### Kiểm duyệt tin đăng A06 AD07

Tin mới hoặc tin được chỉnh sửa chuyển sang trạng thái chờ duyệt, không xuất hiện trên trang chủ
và chưa cho đặt mua/thương lượng. Người bán vẫn xem được trong **Tin của tôi**.
Admin vào **Cá nhân → Quản trị hệ thống → Tin đăng**; mặc định lọc tin chờ duyệt.
Mở tin để xem ảnh, nội dung, người bán và lịch sử kiểm duyệt, sau đó duyệt hoặc từ chối.
Từ chối bắt buộc lý do 8–1000 ký tự. Người bán nhận thông báo, xem lý do và sửa tin để gửi lại.

Các tin cũ giữ nguyên trạng thái được duyệt để không làm gián đoạn dữ liệu demo/giao dịch.
Tin bị admin ẩn không thể tự bật lại; người bán cần sửa và gửi duyệt lại.
Lịch sử duyệt/từ chối/ẩn ghi lại quản trị viên và thời điểm. Nội dung tin chưa công khai chỉ chủ tin,
admin và người có giao dịch/hội thoại trước đó mới xem được, bảo toàn lịch sử liên quan.
Giá và tên trong đơn luôn giữ snapshot cũ. Duyệt tin đang có đơn không giải phóng trạng thái đặt trước.
Hủy đơn không tự mở bán lại một tin đã bị quản trị viên ẩn.

### Trung tâm hỗ trợ F25 S43 S44 A12 AD15

Vào **Cá nhân → Trung tâm hỗ trợ** để xem câu hỏi thường gặp, gửi yêu cầu và theo dõi phản hồi.
Khách xem được FAQ; gửi yêu cầu cần đăng nhập, không bắt buộc xác minh sinh viên.
Yêu cầu có tiêu đề, nhóm vấn đề, nội dung và tùy chọn một ảnh JPG/PNG/WEBP tối đa 5 MB.
Ảnh hỗ trợ được lưu riêng trong `backend/data/support_uploads`, chỉ người gửi và admin tải được qua API xác thực.

Admin vào **Quản trị hệ thống → Hỗ trợ**, lọc theo trạng thái và mở yêu cầu để trả lời.
Trạng thái gồm Chờ xử lý, Đang xử lý, Đã giải quyết. Admin cần gửi nội dung phản hồi khi đổi trạng thái.
Sinh viên có thể bổ sung thông tin; yêu cầu đã giải quyết có thể được người gửi mở lại khi vẫn còn vấn đề.
Lịch sử trao đổi được giữ trong SQLite, có tên người trả lời và thời điểm; danh sách tải thêm 20 mục/lần.
Admin nhận thông báo khi có yêu cầu/bổ sung; sinh viên nhận thông báo khi admin phản hồi.
Từ hộp thông báo có thể mở đúng yêu cầu hỗ trợ. Không tạo dữ liệu hỗ trợ giả trên tài khoản đang dùng.
Chức năng này chưa thay thế quy trình tranh chấp đơn hàng riêng có bằng chứng và kết quả phân xử.

### Quản lý danh mục A05 AD08

Admin vào **Cá nhân → Quản trị hệ thống → Danh mục** để thêm, đổi tên, ngừng sử dụng hoặc sử dụng lại.
Tên cần 2–60 ký tự, không trùng tên danh mục khác và không được dùng tên Tất cả dành cho bộ lọc.
Đổi tên cập nhật các tin liên quan trong cùng giao dịch cơ sở dữ liệu; không đổi ảnh, giá, trạng thái duyệt hay lịch sử đơn.
Danh mục đã có tin không được xóa; có thể ngừng sử dụng để chặn đăng mới và yêu cầu chọn danh mục khác khi sửa tin.
Danh mục ngừng sử dụng không xuất hiện ở bộ lọc nhanh hay danh sách chọn khi đăng mới; tin cũ vẫn xem và giao dịch được.
Danh mục chưa có tin có thể xóa. Hệ thống giữ ít nhất một danh mục hoạt động.
Danh mục phía Flutter và web lấy từ API, cập nhật khi làm mới và qua kết nối thời gian thực của tài khoản đang đăng nhập.
Năm danh mục ban đầu được khởi tạo một lần, không tự thêm lại danh mục mà admin đã xóa ở các lần khởi động sau.

## Chạy web + API (không cần Flutter)

### Dữ liệu và hình ảnh mẫu

Đã bổ sung 18 tin mẫu thuộc đủ 5 danh mục và 24 ảnh JPEG khác nhau lưu cục bộ,
đồng thời thay ảnh chữ SVG của 6 tin mẫu ban đầu. Tổng cộng 24 tin nếu chưa tạo hoặc ẩn thêm tin.
Mô tả đánh dấu dữ liệu demo; ảnh minh họa từ Unsplash, danh sách nguồn trong `backend/DEMO_IMAGES.md`.

Để nạp lại trên máy khác, trong `backend` chạy `npm run seed:demo`.
Lệnh chạy lại không tạo trùng và không đặt lại trạng thái tin/đơn hàng.
Nếu thiếu ảnh, chạy `node download-demo-photos.js` trước khi nạp dữ liệu.
Mỗi tin mẫu dùng một ảnh riêng. Lệnh nạp kiểm tra mã nguồn ảnh và nội dung tệp để ngăn ảnh trùng;
cập nhật ảnh mẫu không thay đổi trạng thái kiểm duyệt, đơn hàng hoặc ảnh do người dùng tải lên.
API gắn phiên bản theo nội dung ảnh để tránh trình duyệt tái sử dụng ảnh cũ. Bản web dọn bộ nhớ đệm
Flutter cũ khi khởi động, giữ nguyên thông tin đăng nhập và dùng dữ liệu trực tiếp từ API.
Nếu đang mở ứng dụng lâu, tải lại trang rồi bấm nút Làm mới sản phẩm ở thanh trên.

Cần Node.js 22+. Trong thư mục `backend`:

```bash
npm install
npm start
```

Mở http://127.0.0.1:3000

### Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
|--------|--------|----------|
| Sinh viên (An) | `an@student.edu.vn` | `Student123!` |
| Sinh viên (Bình) | `binh@student.edu.vn` | `Student123!` |
| Quản trị | `admin@chosinhvien.vn` | `Admin123!` |

Tài khoản `linh@gmail.com` / `Student123!` **chưa xác minh** — dùng để thử duyệt SV trong admin.

Luồng thử: đăng nhập An → đăng tin có ảnh; đăng xuất → đăng nhập Bình → mua / nhắn tin; đăng nhập lại An để xác nhận đơn; đăng nhập admin để quản trị.

> Demo chưa gắn SMTP: mã xác minh trả về ngay trên API/giao diện. Production nên gửi email.

## Chạy Flutter

Cài Flutter SDK, rồi trong `cho_sinh_vien_flutter`:

```bash
flutter pub get
flutter run -d chrome --dart-define=API_BASE=http://127.0.0.1:3000
```

Android emulator:

```bash
flutter run --dart-define=API_BASE=http://10.0.2.2:3000
```

Backend phải đang chạy. Trên Android cần HTTP thường: thêm `android:usesCleartextTraffic="true"` vào `AndroidManifest.xml` nếu hệ thống chặn.

Tạo APK: `flutter build apk --release --dart-define=API_BASE=https://ten-mien-cua-ban`

## Cấu trúc

```
backend/            API, SQLite, Socket.io, giao diện web
  public/           Web client
  uploads/          Ảnh sản phẩm
  data/market.db    CSDL (tạo khi chạy lần đầu)
cho_sinh_vien_flutter/   Ứng dụng Flutter cùng API
```

Không có bản Capacitor; web là SPA tĩnh do server Express phục vụ.
