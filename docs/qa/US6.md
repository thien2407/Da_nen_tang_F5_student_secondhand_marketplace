# US6 · Gemini và tìm kiếm US3

<a id="nghiem-thu-ai"></a>
## IN_REVIEW · Nghiệm thu sau khi tích hợp toàn dự án

Ngày 13/12/2026, TV1 đưa cả T058.01–12 và T061.01–48 vào IN_REVIEW. Các mốc bên dưới ghi kết quả tại thời điểm thử. Chưa đóng tiêu chí nghiệm thu.

Lần thử sơ bộ đạt 51 test backend và 3 test giao diện Jest. Chrome local chạy tìm, sửa lọc, tư vấn và so sánh hai món với provider giả lập. PostgreSQL riêng trả 19 thành công và 3 HTTP 429 trong 22 yêu cầu sau một lượt tư vấn, P95 thành công 337 ms. Web Staging /market, health và danh sách tin trả 200. Usage và search thiếu phiên trả 401 đúng dự kiến.

| Mốc | Phần cần nghiệm thu | Minh chứng cần ghi |
|---|---|---|
| F08 · T061.45 | Chủ tài khoản thay khóa ngoài Git, kiểm tra đúng SHA Render, model và trần miễn phí trước khi bật. Thử đăng nhập và gọi API thật. | SHA, môi trường, quota dự án, trạng thái Google và phản hồi khi tắt AI |
| F09–F10 · T061.46 | SC-019 trên Web và APK đã ký, iOS nếu có. Thử tìm, sửa lọc, tư vấn, so sánh, ảnh có hoặc không đồng ý, sửa mô tả, mất mạng, hết lượt, đổi phiên và thao tác thủ công. | Phiên bản, thiết bị, kết quả từng ca và lỗi tái hiện. Tách giả lập và thật |
| F10.F · SC-AI-01–09 | Chấm lại 30 câu gồm câu 24, kiểm ID, giá, tin bị ẩn, thông tin thiếu, đối chiếu 10 bộ so sánh, quyền ảnh và xóa ngữ cảnh. | Đối chiếu từng tiêu chí với Specification, ghi số ca đạt và sai lệch |
| F12 · T061.47 | SC-AI-10–12. Rà log và bundle, đo P95 nóng ≤15 giây, cold start, lỗi, số lượt từng nền tảng và khả năng tiếp tục khi AI lỗi. | Cỡ mẫu, thời gian client và server riêng. Không lưu khóa, ảnh hoặc nội dung phiên |
| F13 · T061.48 | Đối chiếu đủ 12 tiêu chí, SC-019, SC-020 và các luồng ML Kit độc lập. | Cập nhật ma trận bằng SHA và minh chứng cuối. Giữ mở ca chưa chạy |

## TV1 · kiểm tra local ngày 13/12/2026

Mốc kiểm tra `d651736` trên `tv1-gemini-ai`. Node 26.15.0, PostgreSQL 17 Alpine tách biệt, Chrome headless 412 × 870, Expo 58. Model dự kiến `gemini-3.1-flash-lite`. Chưa gọi Google, chưa đo quota Google, chưa deploy. T058.01–12 và T061.01–44 chuyển sang review local. T061.45 chờ điều kiện dịch vụ. T061.46–48 có minh chứng từng phần.

| Tiêu chí | Minh chứng và giới hạn |
|---|---|
| SC-AI-01 | 5 tên sản phẩm × 6 cách ghi giá, đúng 30/30 ca chuẩn hóa giá. Đây chỉ kiểm tra lớp chuẩn hóa VND. Chưa có điểm 27/30 cho toàn bộ bộ lọc Gemini. |
| SC-AI-02 | Chrome nhận tin qua Express và PostgreSQL. Test thẻ gọi mở chi tiết. Chưa xác nhận toàn bộ ID trên thiết bị. |
| SC-AI-03 | Test loại tin bị ẩn ở lần đọc cuối, truy vấn yêu cầu tin và người bán ACTIVE. |
| SC-AI-04 | 10 ca so sánh lấy giá tại lần đọc cuối. |
| SC-AI-05 | Từ chối ID ngoài danh sách, giá và thông số chèn thêm. Hiển thị cảnh báo thiếu thông số. Cần rà ảnh và văn bản thật. |
| SC-AI-06 | 10/10 bộ so sánh với thứ tự giả lập, kiểm tra ánh xạ ID và giá. Chrome chọn 2 tin từ gợi ý. |
| SC-AI-07 | Từ chối tạo 0 request. Đổi ảnh, thiếu đồng ý, ảnh lỗi, nhiều ảnh bị chặn. Refresh 401 không gửi lại ảnh. |
| SC-AI-08 | Test deadline 15 giây bằng đồng hồ giả. PostgreSQL 17, sau một lượt tư vấn, 22 tìm kiếm đồng thời có 19 lần thành công và 3 lần HTTP 429. Trần 23 lần gọi giả lập trên hai tài khoản chặn cả lần gọi thứ hai. |
| SC-AI-09 | Giữ 6 cặp, reset, bỏ phản hồi khi đổi session. Cần xác nhận đổi phiên trên APK. |
| SC-AI-10 | Kiểm tra bundle JS Web và Hermes Android không tìm thấy khóa local, tên biến khóa hoặc SDK server. Test HTTP SDK giả lập loại email và không retry 429. Chưa kiểm tra log trên Staging. |
| SC-AI-11 | Lần cuối trên máy, tư vấn đầu tiên 156 ms, P95 của 19 tìm kiếm thành công đồng thời 320 ms. Chrome báo thời gian phía Express 67/59/52 ms cho search/advice/compare. Provider giả, không suy ra độ trễ thật hoặc cold start Render. |
| SC-AI-12 | Health vẫn 200 khi AI tắt. Kiểm thử catalog, đăng tin, chat, offline, session và ML Kit hiện có chạy local. Cần diễn tập thủ công trên thiết bị. |

## Chạy lại

- Kiểm tra assignments, contracts/build.cjs ở cả hai chế độ và 26 test hợp đồng. Kiểm tra 72 cặp route qua backend/scripts/check-routes.cjs.
- Backend chạy npm run db:generate, npm run lint, npm run typecheck, npm test và npm run test:schema. 103 test thường đạt, 21 test cần DB được chạy riêng bằng scripts/test-moderation.cjs với database CI. Test SDK bằng node scripts/test-ai-sdk.cjs.
- Chỉ dùng PostgreSQL local dùng một lần, tên marketplace_test, theo workflow CI. Đặt DATABASE_URL và TEST_DATABASE_URL cùng trỏ database này. Sau migrate và seed chạy node scripts/test-ai.cjs. Test full rollback trong prisma/test-rollback.sql chỉ chạy trên cluster dùng một lần. Migration 017 và phục hồi đã kiểm tra local.
- Frontend chạy npm run check:expo, npm run lint, npm run typecheck, npm test (80 Node và 61 Jest Expo), npm run build:web và Expo export Android. Bundle Android chưa phải APK.
- Chrome local dùng bản Web development có EXPO_PUBLIC_API_ORIGIN=http://127.0.0.1:31671 và EXPO_PUBLIC_DATA_SOURCE=http. Từ backend đã build, cài playwright-core trong thư mục tạm, đặt NODE_PATH đến node_modules của thư mục đó và chạy node scripts/test-ai-web.cjs. Cần Chrome, hai cổng loopback 31671–31672 và DB local ở trên. Script tạo phiên test, gọi auth/refresh, search, advice và compare.

## Điều kiện còn lại

1. Thay khóa cũ qua AI Studio, xác minh Free Tier, đặt trần theo dự án. Giữ AI tắt trong khi chuẩn bị. Chạy node --env-file=.env scripts/check-ai-ready.cjs từ backend để kiểm tra cấu hình. Script không xác thực khóa hay mức miễn phí với Google.
2. Review diff và CI của PR trước khi chuyển môi trường. Xác minh đúng Staging, lịch sử migration 001–016, quyền runtime, bản sao lưu và kế hoạch phục hồi. Không chạy test-rollback.sql trên Staging.
3. Kiểm tra trực tiếp Gemini, migration 017 và bản triển khai theo phạm vi được phép. Ghi riêng các lần gọi Google, lỗi, P95 nóng và cold start trên web và APK. Thử SC-010/011/019/020 và SC-AI-01–12. Nếu lỗi, tắt AI và giữ luồng thủ công. Không lưu khóa, ảnh hoặc nội dung phiên.

## AI-07 · Bổ sung sau lần chạy local với Google thật

Ngày 13/12/2026, mã 4d6db8b, gemini-3.1-flash-lite. Một câu kiểm tra kết nối và 30 câu trong scripts/grade-ai-search.cjs. Dùng interpret và filters trực tiếp với danh mục tham chiếu giả lập VKU và khu vực X. Không đi qua Express, quota DB hoặc Staging.

- SC-AI-01 đạt 29/30 so với ngưỡng 27. Câu 24 “Tìm giáo trình giao dịch tại khu vực X” không khớp đầy đủ. Không lưu phản hồi thô nên chưa xác định trường sai.
- Không có lỗi API trong 30 câu. P95 phân tích và chuẩn hóa là 4.738 ms. Chưa kết luận SC-AI-11 cho toàn hệ thống.
- AI_ENABLED vẫn tắt. Cần thay khóa đã chia sẻ trước khi triển khai. Không tính đây là nghiệm thu Staging.

### Kiểm tra bổ sung với Gemini thật và danh sách giả lập

- Tư vấn 2 tin mẫu trong 2340 ms, so sánh 2 tin theo 4 tiêu chí trong 1043 ms. Ảnh minh họa tổng hợp được nhận diện là máy tính xách tay trong 1788 ms. Các phép thử gọi module trực tiếp, chưa qua Staging.
- Chạy lại câu 24 tái hiện từ khóa thừa “giao dịch”. Sau chuẩn hóa, lần thử riêng trả “giáo trình” và đúng ID khu vực X trong 1339 ms. Giữ nguyên điểm gốc 29/30. Bộ test AI backend đạt 51/51.

## T061.48 · Staging ngày 13/12/2026

Bản ứng dụng kiểm tra tại commit `170d3a8` trên PR nháp #15, CI đạt 4/4. Render xác nhận Live cho đúng commit triển khai thủ công. Vercel Preview `dpl_9DxfRCfenzaZ1evBkHT8EqQEPdHo` đã nhận tên miền https://vku-market-web-staging.vercel.app.

- Supabase có 17/17 migration sau khi áp dụng 017. Đã kiểm tra giải mã và danh mục bản sao lưu schema public trước 017, chưa phục hồi thử. Kết nối dùng TLS. Khi chuyển sang vku_runtime như backend, RLS bật, không có quyền ghi trực tiếp vào AiDailyUsage, được gọi vku_ai_reserve và hàm từ chối phiên thiếu actor.
- Web trả HTTP 200 tại /, /market và /account/verify. Bundle tham chiếu đúng Render và tạo đường dẫn /ai/ theo tác vụ. Đây là kiểm tra phân phối tệp, chưa xác nhận thao tác người dùng.
- Render trả 200 tại /api/health. Với Origin của Web Staging, cả GET usage và POST search, advice, compare, describe dưới /api/v1/ai/ trả 204 cho OPTIONS và 401 UNAUTHORIZED kèm Cache-Control no-store khi thiếu phiên. Cả hai phản hồi của từng route đều trả đúng origin. Không dùng ảnh hay dữ liệu tài khoản.
- Xác thực chạy trước kiểm tra cấu hình AI. HTTP 401 không chứng minh Gemini hoạt động. Khi triển khai, Render chưa đặt AI_ENABLED hoặc khóa Gemini. Chưa kiểm thử phiên đăng nhập với Google trên Staging, chưa có P95 hoặc cold start thật cho SC-AI-11. Chưa kiểm thử SC-019 trên APK đã ký và iOS. Giữ mở T061.45–48.

## T061.46 · APK Preview ngày 13/12/2026

[Expo Build fadcad3d](https://expo.dev/accounts/trongnd1695/projects/cho-sinh-vien/builds/fadcad3d-6a11-426a-855e-639dc34f4368) hoàn tất với profile preview, phân phối nội bộ. Nguồn là git archive của thư mục frontend tại 3c121dc, trùng mã ứng dụng 170d3a8. Không dùng bản Development cũ. EAS tạo keystore từ xa. Chưa cấu hình Firebase push.

- Tệp 137026401 byte, SHA-256 `e9d47ceeefc0db164034bc60000b2e43e38ffab2bd061109e98e9d0c80ee886c`. Đã so khớp bản tải với bản sao, kiểm tra CRC toàn bộ và xác minh chữ ký v2 bằng apksigner, exit 0.
- aapt xác nhận vn.edu.vku.chosinhvien 1.0.0 (1), minSdk 24, targetSdk 36, MainActivity, arm64-v8a, armeabi-v7a, x86 và x86_64. Bundle Hermes chứa địa chỉ Render Staging và đường dẫn /ai/. Không thấy các chuỗi đánh dấu khóa Gemini, DATABASE_URL, RESEND_API_KEY hoặc CLOUDINARY_URL trong bundle.
- SC-019 còn mở. Chưa kiểm thử cài đặt, đăng nhập, tìm kiếm, tư vấn, so sánh, duyệt ảnh, đổi phiên và fallback trên thiết bị. Chưa đo hiệu năng Android.

## T061.47 · Tổng hợp thời gian xử lý tại backend

Từ thư mục backend, sau npm run build, chạy node --test scripts/ai-metrics.test.cjs. Tách hai khoảng đo đã xác minh theo cùng bản triển khai. Dùng log Pino NDJSON nguyên dòng từ riêng đợt thử, không commit log. Trong PowerShell có thể chuyển từng luồng vào các lệnh sau.

```powershell
Get-Content $warmLog | node scripts/ai-metrics.cjs warm
Get-Content $coldLog | node scripts/ai-metrics.cjs cold
```

- Mỗi nền tảng có số phản hồi 2xx, P95 theo thứ hạng làm tròn lên, lỗi theo HTTP và số lần bắt đầu gọi provider kể cả khi thất bại. all-generation gộp bốn tác vụ, không cộng lại với từng dòng. usage được tách riêng. Không có mẫu thành công thì P95 là null.
- Chỉ đối chiếu ngưỡng SC-AI-11 với mẫu warm. Việc phân loại warm/cold thuộc người đo. Cần xác nhận cold qua sự kiện khởi động Render và ghi thêm thời gian phía client vì log Express bỏ qua thời gian đánh thức máy, mạng và yêu cầu bị ngắt trước finish. Đối chiếu số lượt với AI Studio, không suy ra chi phí từ log.
- Kiểm thử bộ tổng hợp bằng dữ liệu giả lập và một phản hồi 401 của Express qua Pino. Chưa có kết quả đo Gemini Staging.
