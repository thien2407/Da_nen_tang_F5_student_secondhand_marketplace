# TV1 · Giai đoạn 7 và 8

Mốc so sánh 8f11dc9 trên codex/tv1-database. Giai đoạn TV1 tương ứng phần được giao trong phase 10 và 12 của task-matrix.json. Mỗi dòng có SHA chỉ xác nhận commit liên quan. Với việc bị chặn, SHA có thể chỉ chứa hướng dẫn kiểm tra hoặc công cụ chuẩn bị. Giữ nguyên phân công TV2, TV3 và HOLD của T058, T061.

| Nhóm | Chờ review | Bị chặn | Tổng |
|---|---:|---:|---:|
| Nhận diện offline | 12 | 3 | 15 |
| Kiểm thử, phát hành và hồ sơ | 44 | 33 | 77 |

## Xác minh local

- 24 test backend, 31 test Node frontend, 9 test React Native, 5 test cấu hình và 1 test biên chấm điểm dùng dữ liệu mô phỏng. TypeScript, ESLint, Prisma schema, Expo install --check và xuất bundle Android cùng web thành công. Chạy node --test scripts/test-gates.cjs sau khi cài frontend. Kiểm tra tĩnh workflow chỉ chứng minh thứ tự các bước và điều kiện khai báo.
- npm audit --omit=dev báo 22 cảnh báo mức trung bình, không có mức cao hoặc nghiêm trọng. Chưa ép nâng phiên bản dependency ngoài Expo SDK 58.
- API Express với Supertest trên PostgreSQL local 17.12, đã chạy migration và seed. Kiểm tra RLS khi đổi tài khoản, khách, tài khoản bị khóa, tranh chấp hai lần ghi và xác thực. Kết nối quản trị fixture có bypass và không dùng TLS. Không dùng kết quả này để nghiệm thu tài khoản vận hành Supabase.
- 31 cặp method/path trong các router đã khớp OpenAPI. Còn 36 thao tác chưa mount, chưa so toàn bộ schema payload. Bộ kiểm tra phân công xác nhận 589 dòng duy nhất, 74 điểm giao và 67 thao tác OpenAPI. [Hồi quy](regression.md).
- [30 ảnh kiểm thử](image-labeling.md) gồm 10 ảnh sách, 11 điện tử, 6 thời trang và 3 nội thất. Đã đối chiếu mã băm, chưa có lần đo Android thực tế. Test React Native dùng nhãn giả để kiểm tra đổi ảnh, danh mục bị gỡ và kết quả muộn.
- Kiểm tra cú pháp từng phần, git diff --cached --check trước commit và git show --check sau commit. Các bộ kiểm thử tích hợp chạy trên phiên bản tổng hợp. T074.17 chờ phê duyệt riêng, chưa deploy.

## Điều kiện còn thiếu

- T062.02–04 cần đo nhận diện offline trên thiết bị thật. T071.09 cần duyệt Figma. T072.10 chờ kiểm duyệt từ TV3. T073.02–03, 14–15 còn thiếu cold start, FPS, iOS và tổng hợp số đo thực tế.
- T074.03–05 đã đối soát DB staging. T074.06 đã thử Cloudinary thật từ backend cục bộ, xem [minh chứng](../deployment.md). T074.07, 11, 14–19 còn cần tài nguyên dịch vụ và nghiệm thu môi trường. TV2 cần ghép Socket.IO.
- T075.08, 11, 13–16 chờ Preview, bí mật ký và xác nhận phát hành. T076.01–03, 06–08, 18 chờ thiết bị, môi trường và tài khoản có thể đăng nhập. [Bàn giao](release.md).
- Báo cáo kỹ thuật đang ở dạng [Markdown](../academic/tv1-report.md). Chưa có video hoặc bản phát hành cuối.

## Render và Vercel · 13/12/2026

- T074.09 Render Oregon, tv1-database 796ef5b, 13/12/2026 09:50:43 GMT+7. Dashboard báo Deploy succeeded sau 55,4 giây với root backend/ và build cache đã xóa. API https://da-nen-tang-f5-student-secondhand.onrender.com.
- T074.10 Hai lượt GET /api/health đều trả HTTP 200 và data.status=ok đúng kỳ vọng. GET /api/v1/categories và /api/v1/listings đều trả 200, mỗi danh sách 0 mục. Access-Control-Allow-Origin khớp https://vku-market-web-staging.vercel.app.
- T074.12 Đã đặt EXPO_PUBLIC_API_ORIGIN trùng origin Render trong Vercel Preview. check-origin.cjs staging đạt với cấu hình Preview, nguồn http. Chờ kiểm tra giao diện trực tuyến.
- T074.13 Expo export web cục bộ với biến công khai từ Vercel Preview thành công, 655 module, có index.html. Chưa kiểm tra điều hướng và lỗi trên trình duyệt.
