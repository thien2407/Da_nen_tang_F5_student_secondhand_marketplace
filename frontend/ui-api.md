# Đối chiếu FE · UI-08

Đọc mã nguồn và hợp đồng, không phải kết quả E2E. Đăng nhập trước khi ghi. K chỉ mở cho ADMIN. Back giữ bộ lọc ở màn danh sách còn gắn.

|Mã|Luồng kiểm tra|Nhu cầu|
|---|---|---|
| FE01 |Home → Detail| Là khách, tôi muốn xem chợ trước khi đăng ký để biết có món phù hợp hay không. |
| FE02 |Account → xác minh| Là sinh viên mới, tôi muốn đăng ký và xác minh email để bắt đầu sử dụng tài khoản. |
| FE03 |Account → phiên| Là sinh viên, tôi muốn đăng nhập và đăng xuất để bảo vệ tài khoản khi dùng chung máy. |
| FE04 |Account → khôi phục| Là người quên mật khẩu, tôi muốn nhận hướng dẫn khôi phục để truy cập lại. |
| FE05 |Account → Profile| Là sinh viên, tôi muốn cập nhật hồ sơ để người khác nhận biết tôi khi liên hệ. |
| FE06 |Account → mật khẩu| Là sinh viên, tôi muốn đổi mật khẩu để bảo vệ tài khoản. |
| FE07 |Account → tùy chọn| Là sinh viên, tôi muốn quản lý giao diện, trợ giúp và yêu cầu xóa tài khoản để kiểm soát dữ liệu cá nhân. |
| FE08 |Home → danh mục| Là người mua, tôi muốn duyệt theo danh mục để thu hẹp danh sách đồ cũ. |
| FE09 |Home → tìm kiếm| Là người mua, tôi muốn tìm theo từ khóa và lọc kết quả để chọn món phù hợp ngân sách. |
| FE10 |Detail| Là người mua, tôi muốn xem ảnh và thông tin món đồ để đánh giá trước khi liên hệ. |
| FE11 |Seller| Là người mua, tôi muốn xem hồ sơ người bán để biết mình đang liên hệ với ai. |
| FE12 |Favorites| Là người mua, tôi muốn lưu và bỏ yêu thích để so sánh các món. |
| FE13 |Favorites → Đã xem| Là người mua, tôi muốn mở lại những món đã xem khi mất mạng. |
| FE14 |Detail → Chat| Là người mua, tôi muốn nhắn người bán từ tin đăng để hỏi về đúng món đồ. |
| FE15 |Detail → C05| Là người mua, tôi muốn báo cáo tin đáng ngờ để quản trị viên xem xét. |
| FE16 |Sell| Là người bán, tôi muốn tạo tin có ảnh, tên, giá, mô tả, danh mục và tình trạng để giới thiệu món đồ. |
| FE17 |Sell → gợi ý| Là người bán, tôi muốn nhận gợi ý danh mục từ ảnh và sửa nếu AI đoán sai. |
| FE18 |Sell → xem trước| Là người bán, tôi muốn xem trước để sửa sai trước khi công bố tin. |
| FE19 |Sell → quản lý| Là người bán, tôi muốn xem tin theo trạng thái để biết món nào còn bán. |
| FE20 |Sell → sửa| Là người bán, tôi muốn sửa thông tin hoặc đánh dấu đã bán để tránh nhận thêm yêu cầu mua. |
| FE21 |Sell → ẩn/xóa| Là người bán, tôi muốn ẩn tạm hoặc xóa tin để kiểm soát nội dung công khai. |
| FE22 |Chat| Là người giao dịch, tôi muốn mở lại hội thoại và đính kèm ảnh để trao đổi tình trạng món đồ. |
| FE23 |Notices| Là sinh viên, tôi muốn lọc thông báo chưa đọc để không bỏ sót cập nhật. |
| FE24 |K02 → K03| Là quản trị viên, tôi muốn tra cứu, hạn chế và khôi phục tài khoản để xử lý vi phạm đúng mức. |
| FE25 |K04 → K05, K08| Là quản trị viên, tôi muốn kiểm tra sản phẩm và danh mục để phát hiện tin phân loại sai. |
| FE26 |K06 → K07| Là quản trị viên, tôi muốn xem báo cáo và đối chiếu đúng sản phẩm trước khi xử lý. |
| FE27 |K11| Là quản trị viên, tôi muốn xem nhật ký để truy lại hoạt động quản trị. |
| FE28 |AI → tư vấn| Là người mua, tôi muốn hỏi trợ lý bằng tiếng Việt để tìm món phù hợp ngân sách. |
| FE29 |AI → so sánh| Là người mua, tôi muốn so sánh theo nhu cầu để quyết định nên liên hệ ai. |
| FE30 |Sell → AI| Là người bán, tôi muốn soạn tiêu đề và mô tả từ ảnh nhanh hơn. |

## REST · 72 operation

|Operation|Điểm đối chiếu trong src|
|---|---|
|POST /ai/search|features/ai/data/api.ts|
|POST /ai/advice|features/ai/data/api.ts|
|POST /ai/compare|features/ai/data/api.ts|
|POST /ai/describe|features/ai/data/api.ts|
|GET /ai/usage|features/ai/data/api.ts|
|POST /auth/register|features/auth/presentation/Account.tsx|
|POST /auth/verify-email|features/auth/presentation/Account.tsx|
|POST /auth/resend-verification|features/auth/presentation/Account.tsx|
|POST /auth/login|features/auth/presentation/Account.tsx|
|POST /auth/logout|features/auth/presentation/Account.tsx|
|POST /auth/refresh|features/auth/data/session.ts|
|POST /auth/forgot-password|features/auth/presentation/Account.tsx|
|POST /auth/reset-password|features/auth/presentation/Account.tsx|
|POST /auth/restore-account|features/auth/presentation/Account.tsx|
|GET /listings|app/navigation/Marketplace.tsx + features/catalog|
|POST /listings|features/listings/presentation/Sell.tsx|
|GET /listings/{id}|app/navigation/Marketplace.tsx + features/catalog|
|PATCH /listings/{id}|features/listings/presentation/Sell.tsx|
|DELETE /listings/{id}|features/listings/presentation/Sell.tsx|
|PATCH /listings/{id}/status|features/listings/presentation/Sell.tsx|
|GET /me/listings|features/listings/presentation/Sell.tsx|
|GET /me/listings/{id}|Thiếu gọi riêng · Sell lấy danh sách của tôi|
|GET /categories|app/navigation/Marketplace.tsx + features/catalog|
|GET /areas|app/navigation/Marketplace.tsx + features/catalog|
|POST /media/images|core/api/photo.ts|
|DELETE /media/images/{id}|Thiếu gọi riêng · bỏ ảnh khỏi form chưa xóa tài nguyên|
|GET /media/images/{id}|app/navigation/Communication.tsx|
|GET /me|features/auth/presentation/Account.tsx|
|PATCH /me|features/auth/presentation/Account.tsx|
|PUT /me/avatar|features/auth/presentation/Avatar.tsx|
|DELETE /me/avatar|features/auth/presentation/Account.tsx|
|PUT /me/password|features/auth/presentation/Account.tsx|
|POST /me/deletion|features/auth/presentation/Account.tsx|
|GET /users/{id}|app/navigation/Marketplace.tsx + features/catalog|
|GET /users/{id}/listings|app/navigation/Marketplace.tsx + features/catalog|
|GET /schools|features/auth/presentation/Account.tsx|
|GET /conversations|features/chat/data/api.ts|
|POST /conversations|features/chat/data/api.ts|
|GET /conversations/{id}/messages|features/chat/data/api.ts|
|POST /conversations/{id}/messages|features/chat/data/api.ts|
|PATCH /conversations/{id}/read|features/chat/data/api.ts|
|PATCH /conversations/{id}/hide|features/chat/data/api.ts|
|GET /favorites|features/favorites/data/api.ts + app/navigation/Communication.tsx|
|PUT /listings/{id}/favorite|features/favorites/data/api.ts + app/navigation/Communication.tsx|
|GET /favorites/changes|features/favorites/data/api.ts + app/navigation/Communication.tsx|
|GET /notifications|features/notifications/data/api.ts|
|GET /notifications/unread-count|features/notifications/data/api.ts|
|PATCH /notifications/{id}/read|features/notifications/data/api.ts|
|PATCH /notifications/read-all|features/notifications/data/api.ts|
|POST /devices|features/notifications/data/api.ts|
|DELETE /devices/{id}|features/notifications/data/api.ts|
|GET /admin/dashboard|features/moderation/data/api.ts|
|GET /admin/users|features/moderation/data/api.ts|
|GET /admin/users/{id}|features/moderation/data/api.ts|
|POST /admin/users/{id}/restrictions|features/moderation/data/api.ts|
|DELETE /admin/users/{id}/restrictions/current|features/moderation/data/api.ts|
|PATCH /admin/users/{id}/status|features/moderation/data/api.ts|
|GET /admin/listings|features/moderation/data/api.ts|
|GET /admin/listings/{id}|features/moderation/data/api.ts|
|POST /admin/listings/{id}/moderation|features/moderation/data/api.ts|
|GET /admin/reports|features/moderation/data/api.ts|
|GET /admin/reports/{id}|features/moderation/data/api.ts|
|PATCH /admin/reports/{id}/review|features/moderation/data/api.ts|
|PATCH /admin/reports/{id}/resolution|features/moderation/data/api.ts|
|GET /admin/categories|features/moderation/data/api.ts|
|POST /admin/categories|features/moderation/data/api.ts|
|PATCH /admin/categories/{id}|features/moderation/data/api.ts|
|DELETE /admin/categories/{id}|features/moderation/data/api.ts|
|GET /admin/audit-logs|features/moderation/data/api.ts|
|GET /admin/audit-logs/{id}|features/moderation/data/api.ts|
|POST /reports|features/moderation/data/api.ts|
|GET /me/reports/{id}|features/moderation/data/api.ts|

## Phần chưa khớp và cách kiểm tra

- GET /me/listings/{id} · BE có trả chi tiết thuộc chủ tin. Sell hiện dựa trên /me/listings. Kiểm tra mở từ thông báo khi tin ngoài trang đầu hoặc vừa đổi trạng thái. Đề xuất dùng truy vấn chi tiết cho đường dẫn trực tiếp, giữ kiểm tra chủ sở hữu và phiên bản.
- DELETE /media/images/{id} · BE chỉ cho xóa ảnh của người gọi khi không còn liên kết. Gỡ ảnh khỏi bản soạn chưa gọi API này. Cần xác định vòng đời ảnh đã upload nhưng bỏ dở trước khi quyết định dọn, tránh xóa ảnh dùng chung hoặc còn trong nháp.
- GET /favorites chỉ có id, tiêu đề, giá cho tin đang bán. Web tận dụng cache công khai và đọc chi tiết khi thiếu ảnh. Kiểm tra số lượt GET khi danh sách dài. K04 dùng giá, chủ tin và trạng thái. Ảnh nằm ở K05 do kiểu Listing quản trị không có photoIds.
- Nguồn đối chiếu backend/src/modules/listings/service.ts và media.ts, backend/src/modules/favorites/service.ts. Không thay đổi API. 70 dòng được gắn điểm đối chiếu theo module, chưa chạy độc lập từng endpoint.
