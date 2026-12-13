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

Resend cần tên miền gửi đã xác minh, MAIL_FROM và RESEND_API_KEY riêng. Dùng hộp thư thử kiểm tra /account/verify và /account/reset. Không ghi token trong log hay ảnh chụp.

## Render
Sau khi duyệt SHA, nhập render.yaml cho staging, nhập bí mật trong dashboard và chạy deploy thủ công đúng commit. Kiểm tra tiến trình lắng nghe PORT và log khởi động. Chưa thực hiện deploy chỉ bằng việc thêm blueprint.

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

## T074.05 · Đối soát staging 13/12/2026

T074.03–04 đã thiết lập PostgreSQL 17.12 và áp dụng đủ 5 migration trên vku-marketplace-staging. SHA-256 của cả 5 khớp với repo. Prisma status và diff đều đạt. Có 19 bảng ứng dụng bật RLS, 19 policy, 12 trigger, 30 khóa ngoại, 13 CHECK và 52 index tính cả khóa chính và bảng lịch sử.

H06 dùng login vku_app với NOINHERIT, quyền SET sang vku_runtime trong transaction, không có quyền quản lý role hoặc bỏ qua RLS. Đã thu hồi TRUNCATE, REFERENCES, TRIGGER và MAINTAIN của anon và authenticated trên 20 bảng và trong quyền mặc định của postgres cho bảng mới ở public. Đối soát lại cho thấy 0 quyền trực tiếp trên bảng cho hai vai trò này.

Từ backend trên máy TV1, chạy `node --env-file=.env scripts/db-check.cjs --runtime` để kiểm tra TLS, SET LOCAL ROLE và RLS. Kiểm tra đạt với login ứng dụng và từ chối login migration. Chạy `node --env-file=.env.migration node_modules/prisma/build/index.js migrate status` cho lịch sử. Cần bỏ DATABASE_URL đã export ở shell trước khi dùng --env-file. Chỉ dùng .env.migration cho tác vụ quản trị, không đưa lên Render hoặc Git.

Trong một transaction quản trị, tạm cấp SET cho postgres, tạo ba tài khoản và thông báo giả, kiểm tra email trùng bị chặn. Dưới vku_runtime, mỗi USER (người mua, người bán) và ADMIN chỉ đọc được tài khoản và thông báo của mình, khách thấy 0 dòng. Đã kiểm tra lại người mua sau khi đổi phiên. Rollback trả quyền SET của postgres về false. Tổng số dòng của 19 bảng ứng dụng trước và sau bằng 0.

Chặn triển khai Express cho đến khi kiểm thử quyền nghiệp vụ. Ví dụ auth/service.ts và auth/expiry.ts truy vấn Account trực tiếp ngoài withActor nên login hiện tại sẽ bị từ chối. Cần thiết kế quyền theo thao tác và kiểm thử đăng nhập, ghi dữ liệu và tác vụ nền trước khi deploy. Chưa nghiệm thu API đầu cuối.
