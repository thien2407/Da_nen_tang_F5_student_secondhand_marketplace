# Dữ liệu Chợ Sinh Viên

Thiết kế logic đích. Giữ mã cũ qua bảng ánh xạ khi nhập dữ liệu. Mốc thời gian do máy chủ ghi theo UTC.

```mermaid
erDiagram
  School ||--o{ Account : affiliates
  Area ||--o{ Listing : locates
  Account ||--o{ MediaAsset : owns
  MediaAsset o|--o{ Account : avatar
  MediaAsset ||--o{ Photo : image
  MediaAsset o|--o{ Message : attachment
  MediaAsset o|--o{ Report : evidence
  Account ||--o{ Session : owns
  Account ||--o{ AccountVerification : requests
  Account ||--o{ PushDevice : registers
  Session ||--o{ PushDevice : links
  Account ||--o{ Draft : drafts
  Account ||--o{ Listing : sells
  Category ||--o{ Listing : groups
  Listing ||--|{ Photo : includes
  Account ||--o{ Favorite : saves
  Listing ||--o{ Favorite : target
  Listing ||--o{ Chat : topic
  Account ||--o{ Chat : buyer
  Chat ||--o{ Message : contains
  Chat ||--|{ Membership : participants
  Account ||--o{ Membership : joins
  Account ||--o{ Report : files
  Listing ||--o{ Report : receives
  Account ||--o{ Notification : receives
  Account ||--o{ Restriction : subject
  Account ||--o{ Audit : performs
```

| Bảng | Trường và ràng buộc |
|---|---|
| Account, Session | id, email duy nhất, passwordHash, verifiedAt, publicName, schoolId, avatarAssetId, role, status, deleteAt. Session có accountId, refreshHash, expiresAt, revokedAt. Thiết bị nhận push gắn với phiên còn hiệu lực. DISABLED là trạng thái vô hiệu hóa riêng do Admin quyết định. Không cho dùng phiên thường hoặc đăng nhập khi bị vô hiệu hóa. Admin ghi lý do, thông báo quyết định và lưu K11 khi vô hiệu hóa hoặc kích hoạt lại. Kích hoạt lại không xóa hạn chế còn hiệu lực và không khôi phục tài khoản chờ xóa. |
| AccountVerification | id UUID, accountId FK, purpose, tokenHash, expiresAt, usedAt và revokedAt tùy chọn, createdAt. AccountVerification dùng chung cho EMAIL_VERIFICATION (24 giờ) và PASSWORD_RESET (15 phút). Mỗi liên kết dùng một lần. Gửi lại chỉ thu hồi yêu cầu cũ cùng tài khoản và mục đích. |
| PushDevice | id UUID, accountId FK, sessionId FK, installationId, expoPushToken, platform (ANDROID hoặc IOS), enabled, lastSeenAt, revokedAt tùy chọn, createdAt, updatedAt. PushDevice là bảng riêng. Một tài khoản có thể nhận push trên nhiều thiết bị. Khi đăng xuất chỉ hủy liên kết phiên tương ứng. Khi đổi tài khoản trên cùng thiết bị, không chuyển thông báo của phiên trước sang phiên mới. |
| Restriction, Audit | accountId, violationType, severity, reason, endsAt, restoredAt. Audit lưu actorId, action, targetId, reason, createdAt và thay đổi trước/sau đã lọc dữ liệu riêng. |
| Category, Listing | categoryId, sellerId, title, description, priceVnd nguyên ≥ 0, condition, areaId, status, previousStatus, version, createdAt. Danh mục có tên, trạng thái. Lọc trường qua Account. |
| Photo | listingId, assetId, position duy nhất trong tin, isCover. Khi đăng phải có đúng một bìa và 1–5 ảnh theo BR-02. |
| Favorite, Operation | Khóa (accountId, listingId), present, version, revision, deletedAt. Operation duy nhất theo (accountId, operationId), lưu kết quả và thứ tự xác nhận. F02-13 dùng deviceId gồm 32 ký tự hex của bản cài SQLite và sequence tăng theo từng tài khoản khi lấy thao tác đầu hàng đợi. Thử lại cùng operationId giữ số cũ. Thay operationId sau xử lý xung đột nhận số mới. Revision do máy chủ cấp độc lập. Web trực tuyến và client cũ bỏ cả hai trường, dùng session và revision như trước. |
| Chat, Membership | API dùng conversationId tương ứng Chat.id. Duy nhất (listingId, buyerId, sellerId), buyerId khác sellerId. Mỗi bên có hiddenAt và lastReadMessageId riêng. |
| Message | chatId, senderId, clientMessageId, text hoặc assetId, createdAt. Chống gửi trùng theo người gửi và clientMessageId. |
| Report | reporterId, listingId, reason thuộc R01–R07, description tùy chọn tối đa 500 ký tự, evidenceId tùy chọn, status, decisionReason, reviewerId. Mỗi người chỉ có một báo cáo mở trên một tin của người khác. |
| Notification | recipientId, eventId, type, targetId, readAt. Duy nhất theo người nhận và sự kiện. |

## Chuyển trạng thái

- Đăng hợp lệ → ACTIVE. Chủ tin có thể chuyển sang HIDDEN hoặc SOLD rồi chủ động mở lại. Admin gỡ → REMOVED và chỉ Admin khôi phục về trạng thái trước. DELETED là xóa mềm, giữ lịch sử. Kiểm tra version và quyền trong cùng giao dịch.
- Chỉ tạo chat cho ACTIVE. Chat cũ gửi được ở ACTIVE, SOLD, HIDDEN. REMOVED và DELETED chỉ đọc. Restricted không gửi hoặc đăng, vẫn đọc và báo cáo được.
- Báo cáo PENDING → IN_REVIEW → RESOLVED hoặc REJECTED. Cần lý do, ghi Audit và thông báo riêng cho người gửi. Không lộ người báo cáo cho chủ tin.
- Xác nhận mật khẩu → PENDING_DELETE, thu hồi phiên, ẩn hồ sơ và tin, xóa nháp. Trước hạn 30 ngày được khôi phục, giữ hạn chế còn hiệu lực. Từ đúng hạn → DELETED. Xóa hồ sơ, ảnh, yêu thích, xóa hoặc ẩn danh tin, ẩn danh người gửi tin nhắn và báo cáo theo BR-09, giữ nhật ký.

## SQLite trên máy

Một tài khoản được lưu nhiều nháp SQLite, mỗi nháp có id riêng. Bảng drafts tách các cột id, account_id, title, description, price_vnd, category_id, condition, area, photo_paths, cover_index, created_at, updated_at và schema_version. photo_paths chứa JSON tối đa 5 đường dẫn bền theo thứ tự. cover_index phải trỏ tới ảnh có sẵn hoặc để trống. updated_at là lần lưu thành công gần nhất. Chỉ yêu cầu nhập đủ khi xác nhận đăng.

| Cột SQLite | Kiểu | Quy tắc |
|---|---|---|
| id, account_id | TEXT | UUID bắt buộc, truy vấn theo tài khoản và mã nháp |
| title, description, category_id, condition, area | TEXT | Cho phép trống khi soạn |
| price_vnd | INTEGER | Có thể trống khi soạn |
| photo_paths | TEXT | JSON tối đa 5 đường dẫn hoặc trống |
| cover_index | INTEGER | Chỉ số hợp lệ hoặc trống |
| created_at, updated_at | TEXT | Bắt buộc, UTC |
| schema_version | INTEGER | Bắt buộc |

Ánh xạ snake_case sang camelCase trong Domain, ví dụ Draft.accountId và Draft.updatedAt. Không tự đăng lại nháp khi có mạng.

Viewed(accountId, listingId, snapshot, seenAt), FavoriteCache(accountId, listingId, present, version, serverRevision, syncStatus, snapshot, updatedAt, deletedAt) và Outbox(accountId, sequence, operationId, listingId, present, createdAt, state, baseVersion, retryCount, nextRetryAt, lastError). Ghi thay đổi yêu thích và hàng đợi cùng giao dịch. Khi mở lại hoặc có mạng, gửi tuần tự từng tài khoản, giữ mã khi thử lại. Áp dụng theo thứ tự máy chủ xác nhận, đồng bộ cả dấu xóa. Nếu lỗi quyền thì dừng thao tác và báo lỗi. Không đưa nháp hay chat vào hàng tự gửi.


## Danh mục và lịch sử tìm kiếm

TK-01 — Category.name duy nhất. Category.status phân biệt đang hoạt động và đã vô hiệu hóa. Khi tắt vẫn giữ Listing.categoryId cũ. Chỉ cho gán danh mục đang hoạt động vào tin mới. Chặn xóa nếu từng sử dụng hoặc còn tham chiếu. Kiểm tra trong giao dịch và ghi Audit.

TK-02 — SearchHistory(accountId, query, searchedAt) lưu cục bộ. Đọc và xóa theo tài khoản hiện tại. Không đồng bộ lịch sử lên máy chủ. Giữ 20 từ khóa gần nhất mỗi tài khoản. Tin đã xem lưu 30 ngày từ lần xem cuối. Cache ảnh tối đa 200 MB, không dọn ảnh nháp hoặc hàng chờ.

## Quy ước liên kết và phiên bản

[Enum chuẩn](contracts/openapi.json) trong components.schemas.

School(id, name, shortName, city, active, createdAt, updatedAt) và Area(id, name, city, active, sortOrder) độc lập. Bộ lọc school đối chiếu Account.schoolId của người bán, area đối chiếu Listing.areaId.
MediaAsset(id, ownerId, purpose, providerAssetId, mimeType, sizeBytes, width, height, status, createdAt, deletedAt) dùng chung cho Account.avatarAssetId, Photo.assetId, Message.assetId và Report.evidenceId. Khi gắn ảnh phải kiểm tra chủ và mục đích.
RESTRICTED suy ra từ Restriction, DRAFT chỉ lưu cục bộ. Chat.id được trả dưới tên conversationId.

ProductCondition dùng chung cho D07 và B06. NEW = Mới, LIKE_NEW = Như mới, GOOD = Còn tốt, FAIR = Đã qua sử dụng, POOR = Cần sửa chữa. Kiểm tra lại nhãn trực tiếp trên Figma trước khi bàn giao.

Favorite.version thuộc từng cặp tài khoản và tin. Outbox.baseVersion gửi dưới tên version. Operation lưu operationId ổn định khi thử lại và sequence theo tài khoản trên thiết bị. Kiểm tra operationId trước version. Khi gặp 409, đọc lại và giải quyết xung đột trước khi ghi tiếp. Không cho phản hồi cũ ghi đè dữ liệu mới.
revision tăng theo tài khoản, gồm cả dấu xóa. GET /favorites/changes trả thay đổi theo revision. Chỉ cập nhật lastSyncedRevision bền vững sau khi áp dụng trọn trang vào SQLite. Khi phiên hết hạn, tạm dừng đến lúc chính tài khoản đó đăng nhập lại.

FR-018 • DISABLED khóa đăng nhập, phiên cũ và mọi thao tác tài khoản, kể cả chat. Ẩn toàn bộ tin của người bán khỏi truy cập công khai mà không đổi trạng thái tin. Chỉ Admin được kích hoạt lại. Chỉ công khai tin ACTIVE khi chủ tin ACTIVE và vẫn áp dụng các hạn chế còn hiệu lực. Không kích hoạt lại PENDING_DELETE hoặc DELETED theo luồng này.

## F07-AI · D09 · Dự kiến migration 017, chưa áp dụng

| Trường | Ràng buộc | Task |
|---|---|---|
| AiDailyUsage.accountId | UUID bắt buộc, FK Account.id, thuộc tài khoản đang xác thực | T061.08–10 |
| AiDailyUsage.usageDate | DATE bắt buộc, ngày Asia/Ho_Chi_Minh. PK ghép với accountId | T061.08–10 |
| AiDailyUsage.requestCount | INTEGER bắt buộc, mặc định 0, từ 0 đến 20 | T061.08–10 |
| AiDailyUsage.providerCallCount | INTEGER bắt buộc, mặc định 0, không âm, theo từng lần gọi thật | T061.08, T061.11 |
| AiDailyUsage.updatedAt | TIMESTAMPTZ bắt buộc, thời gian máy chủ mỗi lần cập nhật | T061.08–11 |

Dùng một bảng. Khóa giao dịch theo ngày cho trần chung, sau đó khóa dòng tài khoản, kiểm tra tổng providerCallCount trong ngày và tăng có điều kiện. Không giữ transaction khi chờ mạng. Tính lượt khi đã dành chỗ gửi, không hoàn khi provider lỗi. Lần gọi thứ hai kiểm tra lại trần. Chặn nếu chưa cấu hình trần an toàn. RLS chỉ cho dịch vụ quota truy cập tối thiểu. Người dùng chỉ đọc tổng của chính mình qua API. Không lưu ảnh, prompt, nội dung chat hoặc kết quả. Thử migration và rollback riêng trước khi xin duyệt Staging.

DTO tạm AiSearchIntent, AiConsultRequest, AiRecommendation, AiCompareRequest, AiComparison, AiDescription, AiUsage và AiError lấy giới hạn, enum, kiểu và trường bắt buộc từ [components](contracts/shared/components.json). Không tạo bảng hội thoại. AiUsage.resetAt trả UTC theo lần đổi ngày tiếp theo.
