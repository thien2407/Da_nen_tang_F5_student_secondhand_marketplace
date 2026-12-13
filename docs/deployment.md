# Triển khai Chợ Sinh Viên

## Staging
Tạo tài nguyên riêng. Dùng node scripts/deploy-check.cjs staging với cấu hình server trong môi trường bảo mật. Không đưa giá trị thật vào commit. APP_ORIGIN phải trùng chính xác origin web HTTPS, không kèm dấu gạch chéo cuối. JWT_SECRET ngẫu nhiên tối thiểu 32 ký tự. SEED_DEMO=false.

## Production
Tách DB, tài khoản gửi thư, Cloudinary, JWT và miền web khỏi staging. Chạy node scripts/deploy-check.cjs production chỉ kiểm tra định dạng. Không tạo tài nguyên hay deploy bằng lệnh này. T074.17 cần phê duyệt riêng sau khi có minh chứng staging.

## Supabase PostgreSQL
Tạo project đúng vùng. Dùng kết nối TLS direct hoặc session pooler phù hợp Prisma. Tách tài khoản migration khỏi runtime. Xác nhận DBA cấp quyền tạo role vku_runtime theo migration và runtime có thể SET LOCAL ROLE. Kiểm tra bằng npm run db:check -- --runtime với user ứng dụng. Không sử dụng service role hoặc tài khoản bỏ qua RLS cho server.

Trước khi chuyển lưu lượng, sao lưu và thử phục hồi trên bản sao. Từ backend dùng DATABASE_URL của migration staging, chạy npm ci, npm run db:generate, npm run db:status, rà SQL pending rồi npm run db:deploy. Không dùng migrate dev hoặc reset trên staging.

Đối soát npm run db:status sau migration, kiểm tra các migration không có finished_at hoặc bị rollback trong _prisma_migrations. So số lượng Account, Listing, Photo trước và sau theo kế hoạch dữ liệu. Chạy kiểm tra runtime TLS/RLS. Dừng nếu có chênh lệch bất ngờ.

Cloudinary dùng CLOUDINARY_URL chỉ trên server. Tách cloud theo môi trường, tắt upload không ký, thử ảnh authenticated qua API, kiểm tra xóa ảnh và đối chiếu dung lượng.

### T074.06 · Cloudinary Staging · 13/12/2026

TV1 chạy Node với backend/.env trên máy phát triển, dùng mediaService kết nối Cloudinary thật. Đã kiểm tra một biến CLOUDINARY_URL cho staging và xác nhận Git bỏ qua tệp. Chưa kiểm tra tuyến HTTP trên Render hoặc cấu hình Production.

```text
Run 1   PNG 1x1 authenticated | signed read 200 | bytes match | destroy OK
        Kiểm tra sau xóa đọc sai trường mã lỗi của SDK.
Run 2   PNG 1x1 authenticated | signed read 200 | bytes match | destroy OK
        Admin API resource -> error.http_code 404
        marketplace/AVATAR/ -> 0 authenticated images
        unsigned presets -> 0 | storage reported -> 0 bytes
```

Resend cần tên miền gửi đã xác minh, MAIL_FROM và RESEND_API_KEY riêng. Dùng hộp thư thử kiểm tra /account/verify và /account/reset. Không ghi token trong log hay ảnh chụp.

### T074.07 · Thử gửi Resend ngày 13/12/2026

TV1 chạy emailService từ backend cục bộ ở chế độ staging với SDK Resend thật và địa chỉ gửi mặc định onboarding@resend.dev. Hai thư có nhãn thử nghiệm và dùng liên kết minh họa trên miền .invalid. Đã đối chiếu hai ID gửi riêng với hai thư theo tiêu đề, người nhận và thời điểm trong Gmail VKU của chủ tài khoản.

```text
08:28:54 ICT  EMAIL_VERIFICATION  /account/verify  24h   accepted  INBOX
08:28:54 ICT  PASSWORD_RESET      /account/reset   15min accepted  INBOX
```

Chỉ xác nhận chuyển thư và nội dung thời hạn. T074.07 còn chờ tên miền gửi đã xác minh, APP_ORIGIN HTTPS của web staging và kiểm thử liên kết thật qua ứng dụng.

## Render
Kiểm tra T074.08 ngày 13/12/2026 trên Windows với bản backend sạch từ 6a5de28, Node 24.24.0. npm ci, Prisma generate và TypeScript build đạt. GET /api/health trả 200 với PORT thử và cấu hình giả lập. Chưa chạy trên Render.

T074.08 chỉ chuẩn bị. Đăng nhập Render, chọn workspace và kiểm tra quyền đọc repo thien2407/Da_nen_tang_F5_student_secondhand_marketplace. Dừng trước khi áp dụng Blueprint. T074.09 mới tạo và triển khai dịch vụ. Kiểm tra SHA trên GitHub trùng bản đã duyệt, kể cả migration 006 và 007. Không dùng bản cũ trên remote.

Mặc định EXPO_PUSH_ENABLED=false. Chỉ bật true trên dịch vụ sau khi xác nhận migration push_outbox, cấu hình Firebase, quyền gửi và thiết bị thử. Thay đổi blueprint không tự xác nhận cấu hình dashboard.

1. Kiểm tra render.yaml tại gốc repo. Dịch vụ vku-market-staging dùng Free, Oregon, Node 24, root backend, tự động triển khai tắt. Lần tạo dịch vụ vẫn có thể khởi chạy ứng dụng.
2. Render tự sinh JWT_SECRET lần đầu. Đặt APP_ORIGIN bằng origin HTTPS frontend staging thực tế, không dùng URL API. Nhập riêng CLOUDINARY_URL, MAIL_FROM và RESEND_API_KEY trong dashboard. Không nhập cả tệp .env.
3. Dùng DATABASE_URL của vku_app. Đưa chứng chỉ CA vào Secret Files với tên prod-ca-2021.crt. Trong URL cho Render thay riêng giá trị sslcert bằng %2Fetc%2Fsecrets%2Fprod-ca-2021.crt, giữ sslmode=require và sslaccept=strict. Không dùng đường dẫn Windows hoặc tài khoản migration. Kiểm tra chứng chỉ có mặt trước khi nghiệm thu kết nối.
4. Khi triển khai, kiểm tra PORT và log khởi động, chạy node scripts/db-check.cjs --runtime từ backend trong môi trường đích nếu có quyền chạy lệnh. Health không kiểm tra TLS hoặc RLS.

Chạy node scripts/health.cjs <origin> từ gốc. Health chỉ xác nhận process. Sau khi TV2 gắn Socket.IO, thử hai tài khoản hợp lệ, xác minh người ngoài không nhận sự kiện và reconnect không nhân đôi tin. Hiện server chưa gắn Socket.IO.

## Vercel Preview
Chọn root frontend và Node 24. Đặt EXPO_PUBLIC_APP_ENV=staging, EXPO_PUBLIC_DATA_SOURCE=http, EXPO_PUBLIC_API_ORIGIN bằng origin Render. Chỉ tạo Preview. Dùng domain staging cố định và cùng site với API cho cookie. Cập nhật APP_ORIGIN phía Render, xác nhận CORS và cookie với phiên mới.

Mở trực tiếp /market, /sell, /account/verify, /account/reset, /users/<id>, /listings/<id>. Reload từng trang và kiểm tra JS, font, ảnh không bị trả về index.html. Link sai hoặc hết hạn phải có thông báo an toàn.

Tạo tin trên Android Preview, tìm cùng id trên web bằng tài khoản khác, sửa giá rồi làm mới. Kiểm tra khi chủ tin ẩn hoặc xóa. Không dùng dữ liệu thật.

## Quay lui
Trước phát hành lưu SHA, artifact, backup, cấu hình theo phiên bản. Trên staging thử chuyển Render và Vercel về cặp bản trước tương thích schema, xác minh health, phiên đăng nhập, tin đăng. Nếu schema không tương thích, dừng ghi và thực hiện migration sửa tiến hoặc phục hồi bản sao đã duyệt. Không tự động rollback DB.

Theo dõi log qua requestId, tỷ lệ 5xx, p95, kết nối DB, bộ nhớ Render, quota Cloudinary và lỗi Resend. Khi lỗi liên tục sau phát hành, dừng rollout và báo người quản lý. Không lưu header Authorization, ảnh riêng, mật khẩu hoặc token.

## Biên bản
Ghi môi trường, SHA, URL, thời gian, người thực hiện, kết quả health, RLS, web, Android, socket, rollback và log đã che thông tin riêng. Tham khảo [báo cáo nghiệm thu](qa/release.md).

## F06.09-H04 · Kế hoạch đổi nhánh Render sau khi tích hợp

Giữ nguyên cấu hình Render trong F06.09. Bản Staging được xác minh gần nhất là commit thủ công `170d3a8` trên service `da-nen-tang-f5-student-secondhand.onrender.com`. Nhánh cấu hình tại lần kiểm tra là `tv1-database`. Việc đẩy commit lên PR #15 không đổi nhánh này.

Chỉ sau khi PR #15 được merge, CI của SHA trên main đạt và có duyệt triển khai riêng, TV1 mới chuyển nhánh sang `main`. Kiểm tra đúng service, thư mục `backend/`, Auto-Deploy đang tắt và lưu SHA đang chạy để có thể quay lui. Xác minh SHA được triển khai, health, CORS, danh sách tin và Socket.IO trước khi cập nhật minh chứng.

## Mốc đối soát F06.08 · 13/12/2026

Supabase Staging khớp checksum 17/17 migration, 22/22 bảng ứng dụng bật RLS. PostgreSQL 17.12 dùng TLS và vai trò ứng dụng không bypass RLS. GET /api/health và /api/v1/listings trả 200 với đúng origin. Vercel Preview `dpl_9DxfRCfenzaZ1evBkHT8EqQEPdHo` đã nhận tên miền https://vku-market-web-staging.vercel.app. Xem [minh chứng Staging](qa/US6.md). Các số liệu bên dưới thuộc các lần thử trước đó.

## T074.05 · Đối soát staging ban đầu ngày 13/12/2026

T074.03–04 đã thiết lập PostgreSQL 17.12 và áp dụng đủ 5 migration trên vku-marketplace-staging. SHA-256 của cả 5 khớp với repo. Prisma status và diff đều đạt. Có 19 bảng ứng dụng bật RLS, 19 policy, 12 trigger, 30 khóa ngoại, 13 CHECK và 52 index tính cả khóa chính và bảng lịch sử.

H06 dùng login vku_app với NOINHERIT, quyền SET sang vku_runtime trong transaction, không có quyền quản lý role hoặc bỏ qua RLS. Đã thu hồi TRUNCATE, REFERENCES, TRIGGER và MAINTAIN của anon và authenticated trên 20 bảng và trong quyền mặc định của postgres cho bảng mới ở public. Đối soát lại cho thấy 0 quyền trực tiếp trên bảng cho hai vai trò này.

Từ backend trên máy TV1, chạy `node --env-file=.env scripts/db-check.cjs --runtime` để kiểm tra TLS, SET LOCAL ROLE và RLS. Kiểm tra đạt với login ứng dụng và từ chối login migration. Chạy `node --env-file=.env.migration node_modules/prisma/build/index.js migrate status` cho lịch sử. Cần bỏ DATABASE_URL đã export ở shell trước khi dùng --env-file. Chỉ dùng .env.migration cho tác vụ quản trị, không đưa lên Render hoặc Git.

Trong một transaction quản trị, tạm cấp SET cho postgres, tạo ba tài khoản và thông báo giả, kiểm tra email trùng bị chặn. Dưới vku_runtime, mỗi USER (người mua, người bán) và ADMIN chỉ đọc được tài khoản và thông báo của mình, khách thấy 0 dòng. Đã kiểm tra lại người mua sau khi đổi phiên. Rollback trả quyền SET của postgres về false. Tổng số dòng của 19 bảng ứng dụng trước và sau bằng 0.

Tại thời điểm T074.05, quyền nghiệp vụ Express còn thiếu. Xem cập nhật H06.1 bên dưới. Ví dụ auth/service.ts và auth/expiry.ts truy vấn Account trực tiếp ngoài withActor nên login hiện tại sẽ bị từ chối. Cần thiết kế quyền theo thao tác và kiểm thử đăng nhập, ghi dữ liệu và tác vụ nền trước khi deploy. Chưa nghiệm thu API đầu cuối.

## H06.1 · Quyền dịch vụ Express trên staging

Migration 006 tạo bốn role NOLOGIN. Migration 007 cấp thêm quyền đọc id và purpose của MediaAsset cho trigger kiểm tra avatar khi ẩn danh tài khoản. Giữ vku_runtime cho các thao tác theo người dùng. Mỗi truy vấn dịch vụ dùng SET LOCAL ROLE trong transaction riêng hoặc cùng transaction nghiệp vụ. Vai trò chỉ do mã server chọn.

| Role | Phạm vi |
| --- | --- |
| vku_auth | Xác thực, phiên, hồ sơ, trường, avatar và thu hồi thiết bị. Không được cập nhật role. |
| vku_catalog | Đọc dữ liệu công khai và danh mục đang hoạt động. |
| vku_media | Quản lý ảnh, kiểm tra tham chiếu qua ID. Express kiểm tra chủ sở hữu trước khi trả ảnh riêng tư. |
| vku_report | Tạo và đọc báo cáo của chính mình. |
| vku_moderation | Quản trị và xử lý hạn chế hết hạn. |
| vku_communication | Yêu thích, hội thoại và thông báo theo tài khoản. |
| vku_devices | Liên kết phiên, thiết bị và đối soát token. |
| vku_expiry | Ẩn danh tài khoản đến hạn và dọn dữ liệu liên quan đến tài khoản đã xóa. |

Trên PostgreSQL 17 sau khi deploy migration, DBA cấp membership cho login Express riêng của môi trường. Hai role H13 cần cấp sau migration 012 khi được duyệt, chưa áp dụng lên staging. Login phải có NOINHERIT và không được sở hữu bảng.

```sql
GRANT vku_runtime, vku_auth, vku_catalog, vku_media, vku_expiry, vku_report, vku_moderation, vku_communication, vku_devices
TO vku_app WITH INHERIT FALSE, SET TRUE;
```

Từ backend, chạy npm run build rồi node --env-file=.env scripts/db-check.cjs --runtime. Với staging trống, chạy node --env-file=.env scripts/service-smoke.cjs. Script kiểm tra quyền, chạy các truy vấn Prisma và router Express trên PostgreSQL thật rồi rollback toàn bộ fixture. Dùng Supertest trong tiến trình và giả lập gửi email. Không gọi Cloudinary hay Resend, chưa kiểm tra Render. Không chạy script này trên production.

Các role dịch vụ dùng chung một login server. Tách role giới hạn từng transaction, còn kiểm tra người dùng và quyền truy cập từng yêu cầu vẫn thuộc trách nhiệm của Express.

Kết quả staging ngày 13/12/2026 sau H06.1 gồm 7/7 checksum khớp, 52 policy, 19 bảng bật RLS và không có schema drift. Hai lượt smoke liên tiếp với vku_app đạt. Catalog, media và expiry bị từ chối đọc passwordHash. Auth bị từ chối đổi role. Express trả 403 khi chưa xác minh và 401 sau đăng xuất. Sau rollback, tổng số dòng trên 19 bảng ứng dụng bằng 0.

### T074.14 · Vercel Preview ngày 13/12/2026

Team vku-secondhand-marketplace, project vku-market-web-staging. Lần đầu dùng trang HTML trống theo yêu cầu của CLI cho Production của project staging. Ứng dụng từ git archive frontend tại 9419031 được deploy riêng với --environment preview. Vercel inspect xác nhận target preview và Ready. Không kết nối Git tự động.

- Deployment dpl_29q4VHKtu6PjGQZKErioCLR6eZFa. Alias https://vku-market-web-staging.vercel.app trỏ đến Preview. Kiểm tra lại alias khi cập nhật bản dựng để giữ đúng origin CORS.
- GET /, /market và /account/verify trả 200. Bundle trả 200 và chứa origin https://da-nen-tang-f5-student-secondhand.onrender.com.
- Client Axios và repository frontend chạy với HTTP thật, GET categories, listings và tìm sách đều trả 200 với 0 mục. OPTIONS trả 204 và đúng origin. Chrome tải /market, tìm sách và tải lại đều hiện trạng thái trống. Chưa kiểm thử phiên đăng nhập hay dữ liệu có sản phẩm.
