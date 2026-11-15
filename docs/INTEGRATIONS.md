# Figma Supabase AI và Offline Sync

## Figma

Tệp trong nhóm Võ Ngọc Thiện:
https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl

Prototype người mua:
https://www.figma.com/proto/3B2rAfrRxgiydTzeYTVBwl?node-id=4-2401&starting-point-node-id=4%3A2401

Đã tạo 16 màn hình editable, 37 liên kết ON_CLICK, 4 flow starting points: người mua, người bán và AI, quản trị, offline. Đây là prototype với dữ liệu minh họa; trạng thái giao dịch và kết nối được mô phỏng trong Figma. Không thay thế kiểm thử phần mềm. Nguồn tạo: design/prototype.js.

## Supabase PostgreSQL

Backend hỗ trợ SQLite mặc định và PostgreSQL/Supabase qua `pg`. Không chỉ sao lưu bản sao: khi chọn driver `supabase`, toàn bộ truy vấn nghiệp vụ chạy trên PostgreSQL qua cùng kết nối transaction. Tài khoản vẫn dùng JWT và phân quyền Express hiện có; chưa chuyển sang Supabase Auth. Ảnh vẫn lưu trên backend, chưa chuyển Storage.

Đã tạo project `cho-sinh-vien`, mã `oddkiyrekmfnnjxcxdhe`, tại Singapore trong `thien2407's Org`:
https://supabase.com/dashboard/project/oddkiyrekmfnnjxcxdhe

Đã áp dụng 13 bảng, bật RLS, tạo tài khoản server `csv_backend` sau khi người dùng cho phép và nạp 24 tin mẫu. Tài khoản server chỉ có quyền dữ liệu, không tạo database, không tạo role và không bypass RLS. Policy `server_access` chỉ áp dụng cho role này; phân quyền người mua/người bán/admin do API kiểm tra. Mật khẩu và JWT secret đã lưu riêng trong backend/.env bị Git bỏ qua, không đưa vào Flutter hoặc báo cáo.

```env
MARKET_DB_DRIVER=supabase
SUPABASE_DB_URL=connection-string-from-dashboard
JWT_SECRET=a-random-secret-at-least-32-characters-long
SEED_DEMO=false
MARKET_DB_INITIALIZE=false
AI_PROVIDER=local
```

`SEED_DEMO=true` chỉ dành cho project học tập mới, có tài khoản mẫu và mật khẩu công khai trong README. Tắt khi đưa cho người dùng thật. Backend không tự seed tài khoản trong cloud nếu không bật rõ ràng.

Trên máy đã cấu hình, chạy `npm install` rồi `npm start` trong backend. Schema đã được áp dụng qua migrations trên Supabase; tài khoản backend không có quyền sửa cấu trúc bảng. Đối với project mới khác, quản trị phải áp dụng `backend/supabase/schema.sql` và cấp quyền server trước. Không dùng publishable key để truy cập trực tiếp các bảng nghiệp vụ. Có chứng chỉ CA công khai trong `backend/certs/supabase-ca.crt`; kết nối xác thực cả chuỗi chứng chỉ và hostname, không tắt TLS verification.

Để chuyển dữ liệu SQLite sẵn có sang project trống: sao lưu data/market.db, tắt backend, cấu hình SUPABASE_DB_URL và chạy `npm run migrate:supabase`. Công cụ từ chối nếu bất kỳ bảng đích nào có dữ liệu, khóa các bảng và sao chép trong một transaction. Không chạy seed trước khi import. Ảnh uploads và ảnh hỗ trợ cần giữ trên backend hoặc sao chép riêng nếu đổi máy chủ. Không đưa dữ liệu cá nhân lên cloud nếu chưa xác định phạm vi được phép.

Tương thích PostgreSQL được kiểm tra bằng PGlite. Đã kiểm chứng thêm kết nối Supabase thật với TLS, đọc 24 tin, đăng nhập tài khoản mẫu và gọi AI gợi ý ra danh mục Điện tử. Security advisor sau khi tạo quyền server không còn cảnh báo. Chưa đo tải hoặc độ trễ production.

Lớp postgres.js giữ giao diện đồng bộ để bảo toàn nghiệp vụ SQLite cũ, I/O thực hiện trong worker riêng. Lệnh chờ vẫn chặn vòng lặp server trong thời gian truy vấn: phù hợp đồ án ít người dùng, cần chuyển repository sang async trước khi mở rộng. BEGIN IMMEDIATE dùng khóa bảng listings cho các transaction MVP; có unique index chặn hai đơn hoạt động trên cùng một tin. Không tuyên bố khả năng chịu tải production.

## AI

AI mặc định là **Multinomial Naive Bayes** được huấn luyện từ 50 đoạn văn đã gán nhãn, gợi ý danh mục theo **tên và mô tả**, không nhận diện ảnh. Tokenization chuẩn hóa tiếng Việt. Có 15 ví dụ đánh giá riêng và cơ chế từ chối khi thiếu từ vựng/điểm thấp. Bộ dữ liệu nhỏ, do người phát triển biên soạn, không đại diện người dùng thực tế. Điểm mô hình không phải xác suất chính xác đã được hiệu chuẩn.

Trên web và Flutter: Đăng bán, nhập tên/mô tả, chọn **AI gợi ý danh mục từ nội dung**, rồi tự chọn một gợi ý. Chỉ đề xuất danh mục đang hoạt động. Nếu đổi tên hoặc thêm danh mục mới, cần cập nhật dataset/huấn luyện lại; mô hình không tự hiểu nhãn mới. Không có khóa API hoặc gửi nội dung ra dịch vụ bên ngoài trong chế độ local.

Để đáp ứng nhánh LLM của học phần, đã có adapter OpenAI Chat Completions:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=server-only-key
OPENAI_MODEL=model-supporting-json-object-response
```

Chọn model có JSON mode trong tài khoản API. Giao diện hỏi đồng ý trước khi gửi tên và mô tả tới dịch vụ ngoài; không gửi ảnh, giấy tờ hoặc nội dung chat. Có timeout, kiểm tra danh mục trả về và giới hạn 10 lượt/phút/tài khoản trong chế độ LLM. Cấu hình này có thể phát sinh phí theo tài khoản nhà cung cấp. Adapter đã kiểm thử bằng phản hồi giả lập, **chưa gọi LLM thật** khi không có khóa. Mô hình ML local chạy thật không thay thế yêu cầu LLM/ML Kit cụ thể nếu rubric bắt buộc một công nghệ nhất định.

## Offline Sync

Flutter dùng OfflineRepository và SharedPreferences để lưu snapshot JSON nhỏ và outbox. Web dùng localStorage cùng service worker lưu shell. Khi đã mở dữ liệu một lần, có thể đọc lại danh mục, danh sách, chi tiết đã lưu và yêu thích khi lỗi mạng. Có nhãn dữ liệu cũ, số thay đổi chờ gửi và nút đồng bộ. Snapshot giới hạn 80 truy vấn/tài khoản, chưa tải ảnh để dùng offline.

Chỉ **yêu thích** hỗ trợ ghi khi offline trong phiên bản này. Không có offline draft đăng tin, gửi chat, nhận hàng hoặc tạo đơn. Các thao tác giao dịch vẫn cần máy chủ xác nhận. Đừng trình bày tính năng dự kiến trong Report 3 như đã được triển khai toàn bộ.

Outbox lưu trạng thái mong muốn true/false và gộp thao tác cùng sản phẩm. API PUT /api/listings/:id/favorite đặt trạng thái thay vì đảo trạng thái, nên gửi lại khi mất phản hồi không nhân đôi tác động. Retry có backoff và jitter. Tự thử lại khi ứng dụng đang mở, khi Socket.io/browser có tín hiệu kết nối lại, hoặc bấm Đồng bộ. Không bảo đảm đồng bộ nền khi hệ điều hành đã đóng ứng dụng.

Cache/outbox cách ly theo tài khoản. Khi đăng xuất sẽ bỏ cache riêng và thay đổi chờ gửi của tài khoản đó. Worker giữ token cũ cho request đang chạy, không gửi hàng đợi tài khoản trước bằng token mới. Lỗi 401/403/404 không bị che bằng cache hoặc bị coi là thành công. Thay đổi bị từ chối vẫn nằm trong hàng đợi để người dùng xem lỗi hoặc chọn Bỏ thay đổi chờ gửi.

Service worker của web cần HTTPS hoặc localhost. Lần mở đầu vẫn cần mạng để lưu shell. Flutter web đang giữ cách dọn cache bootstrap của dự án cũ, nên kiểm thử dữ liệu offline khi ứng dụng đã mở; không khẳng định Flutter web khởi động lạnh hoàn toàn ngoại tuyến.

## Kiểm chứng

```powershell
# SQLite
npm test
# PostgreSQL nhúng, không cần khóa cloud
$env:MARKET_DB_DRIVER='pglite'
npm test
# Flutter
flutter analyze
flutter test --concurrency=1
flutter build web --release --dart-define=API_BASE=http://127.0.0.1:3000
```

Kịch bản demo: mở tin khi có mạng, ngắt mạng, mở lại tin đã lưu, lưu yêu thích, đóng mở lại ứng dụng, kết nối lại, bấm Đồng bộ và kiểm tra danh sách yêu thích ở phiên khác. Thử riêng đăng xuất/đổi tài khoản để chắc chắn dữ liệu riêng không lẫn nhau. API hết quyền phải báo lỗi thay vì trả dữ liệu cache.

Nguồn kỹ thuật: https://supabase.com/docs/guides/database/connecting-to-postgres ; https://node-postgres.com/features/queries ; https://developers.openai.com/api/reference/resources/chat ; https://docs.flutter.dev/app-architecture/design-patterns/offline-first.
