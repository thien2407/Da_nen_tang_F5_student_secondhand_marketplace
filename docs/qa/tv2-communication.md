# TV2 · Minh chứng Spec Kit và bàn giao PR #13

Đối chiếu đủ 125 mã trong [member-2.md](../../specs/001-student-marketplace/assignments/member-2.md) và [phụ thuộc trực tiếp](../../specs/001-student-marketplace/assignments/integration.md). Nhánh TV2 bổ sung mã, adapter và kiểm thử cô lập cho yêu thích ngoại tuyến, chat, thông báo và vòng đời phiên. Các mã có triển khai hoặc kiểm thử TV2 bên dưới vẫn cần nghiệm thu theo tiêu chí của từng mã. `task-matrix.json` và các trang Spec Kit dùng chung do TV1 cập nhật khi đóng việc.

## T076.17 · Kiểm tra tích hợp F04

Mã ứng dụng ef0bb28. Lượt local ngày 13/12/2026 dùng Node test và Jest với testTimeout 20000 ms. Tổng toàn frontend đạt 77/77 Node và 57/57 Jest. Số này bao gồm cả các module ngoài TV2.

| Mã | Ca kiểm thử | Kỳ vọng | Thực tế | Môi trường | Minh chứng | Trạng thái |
|---|---|---|---|---|---|---|
| T040 | Hàng đợi yêu thích | Retry giữ thứ tự | Bộ test qua | Local | [Favorites](../../frontend/tests/favoritesTv2.test.cjs) | PASS local |
| T047 | Chat và vòng đời phiên | Đúng theo assertion của adapter | Bộ test qua | Local | [Chat](../../frontend/tests/chatTv2.test.cjs), [phiên](../../frontend/tests/tv2Lifecycle.test.cjs) | PASS local |
| T045–046 | Thông báo | Đúng theo assertion của adapter | Bộ test qua | Local | [Thông báo](../../frontend/tests/notificationsTv2.test.cjs) | PASS local |
| T076.04–05 | Hai máy thật | Đồng bộ, chat và push đúng tài khoản | Chưa chạy | APK và Staging | Chờ ghi phiên bản, SHA, ảnh đã che dữ liệu và kết quả từng ca | BLOCKED |

## Kết quả chạy tại máy phát triển

| Kiểm thử | Đầu vào | Kỳ vọng và kết quả thực tế |
| --- | --- | --- |
| T036 và T072.06 | Hai người dùng, mất phản hồi, gửi lại đúng operationId, cursor từ tài khoản khác, tin không khả dụng | Biên nhận cũ được trả trước kiểm tra version. Delta giữ cửa sổ revision giữa hai trang. Cursor được cách ly. Snapshot của người khác và hàng đợi được giữ. |
| T037, T038, T039, T040 và T072.11 | Màn offline với snapshot mẫu, đổi tài khoản và timer giả | Đọc và tìm được snapshot, thao tác hiện chờ, chuyển sang đã đồng bộ khi mở mạng. Lượt cũ bị hủy khi chuyển tài khoản. |
| T043, T047.02, T047.04 và T072.08 | Tin chữ, ảnh JPEG/PNG/WebP, ảnh quá cỡ, hủy ảnh, lỗi gửi rồi thử lại | Hủy ảnh giữ bản soạn. Gửi lại dùng đúng clientMessageId. Cùng ID đã ghi trả biên nhận cũ, không phát sự kiện lần nữa. Ca API từ chối asset không thuộc người gửi hoặc gửi đồng thời chữ và ảnh. |
| T045.12, T045.13, T045.15 và T072.09 | Hai mục thông báo có trạng thái đọc khác nhau, cùng màn, rồi hủy phiên | Bộ lọc và dấu đọc bám đúng mục. Điều hướng báo cáo dùng đúng đích và bị chặn sau khi hủy phiên. |
| T044, T045 và T046 | Transport giả, tín hiệu TV3 rút gọn, phiên cũ/mới, thiết bị thứ hai, biên nhận token lỗi | Chỉ tài khoản được nhận mới nhận payload sau commit. Reconnect gọi tải bù. Token cũ không vô hiệu hóa token thay thế. Thiết bị khác giữ liên kết. |

```powershell
node specs/001-student-marketplace/assignments/check.cjs TV2
node specs/001-student-marketplace/contracts/build.cjs --validate
Set-Location backend
npm test
npm run lint
Set-Location ../frontend
$env:EXPO_NO_TELEMETRY='1'
npm run typecheck
npm run lint
node --test tests/*.test.cjs
npm run test:native -- --testMatch '**/*.native.test.js' --testTimeout=20000 --detectOpenHandles
```

Kết quả máy phát triển. Backend **35 đạt, 21 bỏ qua**, frontend **51 ca Node và 47 ca Jest Expo đạt**. Kiểm tra kiểu, lint hai ứng dụng, kiểm tra phân công và hợp đồng nguồn đều đạt. Thời hạn 20 giây cho Jest Expo khi bật kiểm tra open handle trên máy Windows. SQLite được kiểm tra trên Node với lớp mô phỏng API Expo, HTTP bằng Supertest và kho giả, client bằng Node và Jest Expo. Bằng chứng này chưa bao gồm DB staging, ứng dụng cài trên thiết bị hoặc push thực.

## Rà soát kiến trúc PR #13

Kiểm tra `node scripts/check-architecture.cjs` đã đạt trên 115 tệp nguồn và 5 ca kiểm tra quy tắc. Chat lưu thông báo qua service công khai của module notifications trong cùng giao dịch gửi tin. Controller thông báo chỉ gắn route từ service, gồm route thiết bị khi bootstrap cấp `DeviceIntegration`.

TV1 cần duyệt và ghép `contracts/openapi.json`, chạy kiểm tra hợp đồng mặc định và bộ test hợp đồng. Sau khi nối bootstrap, quyền DB và các adapter dùng chung theo bảng bên dưới, chạy nghiệm thu trên staging và thiết bị trước khi duyệt merge.

## Đầu vào bàn giao

| Nhóm | Đầu ra cần có |
| --- | --- |
| A và O | TV1 duyệt hợp đồng nguồn rồi ghép `contracts/openapi.json`, đăng ký TV2 trong backend bootstrap và điều hướng frontend. Cấp bản dựng có đường từ tin đăng đến chat, yêu thích và thông báo. |
| B | TV1 T008.01–02, T013.05. Xác nhận migration, auth, role ghi Favorite/Operation và trigger tăng Account.favoriteRevision trong cùng giao dịch. |
| F | TV1 T014.05–06. Gắn `favoritesSchema` vào kết nối SQLite chung, truyền thông báo mạng và resume vào `ConnectedFavorites`, cấp adapter ghi/đọc/xóa file ảnh theo tài khoản. |
| C | TV1 T031.11. Cấp snapshot chi tiết và tín hiệu tin không còn khả dụng. Truyền vào kho xem và `onListingUnavailable`. Cấp đích điều hướng khi mở từ thông báo. |
| H và I | TV1 T009.01–03, T013.05, T013.09, T049.02. Xác nhận quyền đọc tin không công khai trong hội thoại và quyền tạo hai Membership. Cấp adapter chọn một ảnh, nén, upload và tải ảnh gắn với quyền của thành viên. |
| N | TV1 T010.03–04. Bàn giao vai trò ghi Notification trong giao dịch chat để tạo bản ghi cho người nhận và đọc mốc người kia dùng tính số chưa đọc. Cấp role chuyên dụng, kiểm tra phiên và bằng chứng sở hữu cài đặt cho `DeviceIntegration`, đồng thời kiểm tra không thu hồi liên kết của thiết bị khác. |
| R | TV1 cấp Socket.IO và Expo Push ở điểm khởi tạo. Gắn verifier access token/phiên vào `accountConnections`, publisher vào `chatRouter`, và transport vào `bindCommunicationQueries`. Dịch vụ push cần cấu hình ký, lookup thiết bị theo phiên đang hoạt động và theo dõi ticket/receipt. |
| S | TV1 T020.01–04. Cấp account/session và AbortSignal đổi phiên cho các màn, adapter REST, push và realtime. Đảm bảo thu hồi phía máy chủ đến mọi kết nối đang giữ phiên. |
| V | TV3 xác nhận phương thức nhận tín hiệu moderation sau commit. TV1 cấp đường đọc committed Notification theo người nhận và eventId để nối `moderationNoticeBridge`; dùng một đường phát nhằm tránh phát lặp. |
| E | TV1 cung cấp DB tích hợp, build staging và tài khoản/thiết bị thử. TV2 chạy lại ca hai máy, đóng/mở app, foreground/background, từ chối push, đo cache và kiểm tra sáng/tối, vùng an toàn, bàn phím và Android. |

## Minh chứng theo nhóm mã

| Mã minh chứng | Kết quả |
| --- | --- |
| **HĐ** | Soạn hợp đồng nguồn và kiểm tra schema. TV1 duyệt và ghép OpenAPI chung. |
| **Y1** | Màn yêu thích nối store và HTTP qua props; ca Jest Expo mở snapshot khi offline, tìm theo tiêu đề, xếp thao tác và chuyển từ chờ sang đã nhận xác nhận khi nối mạng. Ca component cũ kiểm tra nút thử lại đúng mã và kho SQLite kiểm tra thêm/bỏ. |
| **Y2** | Bộ điều phối có nguồn trạng thái mạng và resume qua adapter, hủy phiên cũ, đặt lịch retry, làm mới query sau khi pull hoặc áp dụng biên nhận. Kho SQLite giữ ID/thứ tự, backoff, xung đột và dữ liệu theo tài khoản. Thử bằng đồng hồ giả, kết nối giả và Node SQLite. |
| **Y3** | Có chỉ mục ảnh qua adapter và dọn ảnh ít dùng nhất theo giới hạn 200 MiB, giữ ảnh được ghim. Có callback gỡ snapshot tin không khả dụng và test SQLite xóa đúng tài khoản, giữ thao tác đang chờ. Còn cần adapter file và nguồn tình trạng tin từ TV1. |
| **Y4** | Router yêu thích kiểm tra actor, idempotency trước version, 409, tombstone và cửa sổ phân trang revision. Supertest với kho giả kiểm tra một cursor không dùng được cho hai tài khoản, cùng giới hạn trên qua các trang, thêm/bỏ và phát lại. |
| **C1** | Màn chat nối danh sách, thread, tải thêm, quyền gửi, đánh dấu đọc, gửi lại thủ công, ẩn và giữ bản soạn trong phiên. Ca Jest Expo dùng API giả kiểm tra hủy ảnh, quay lại, gửi lỗi, giữ clientMessageId khi retry và ẩn; ca component cũ kiểm tra chat chỉ đọc. Adapter chọn/nén/tải ảnh thật cần TV1. |
| **C2** | Router có tạo hoặc dùng lại thread, danh sách, phân trang, mốc đọc và bộ đếm. Supertest kho giả kiểm tra lịch sử đúng thành viên, gửi chữ/ảnh, một nội dung duy nhất, từ chối ảnh ngoài quyền, chống trùng, ẩn một phía. Ca tạo đồng thời và keyset cùng timestamp còn cần DB và fixture tích hợp. |
| **R1** | Có transport theo tài khoản và phiên qua verifier, đọc bù ba nguồn REST sau reconnect, loại trùng theo tên và mã sự kiện, bỏ listener khi hủy phiên. Ca transport giả xác nhận tài khoản ngoài luồng và phiên đã ngắt không nhận sự kiện. |
| **R2** | Ghi Notification cùng giao dịch gửi Message khi bootstrap cấp publisher. Sau commit phát sự kiện tin nhắn, số chưa đọc tuyệt đối và thông báo cho đúng đối tượng. Bridge đọc bản ghi đã commit để thêm metadata tín hiệu TV3. Test kho/transport giả xác nhận replay chỉ phát một lần và định tuyến đúng người. |
| **N1** | Nối inbox và lọc qua hook. Ca Jest Expo chọn đúng dòng, đánh dấu đọc bằng đúng ID, mở đích đúng phiên. REST chạy bằng Supertest với kho giả để kiểm tra phạm vi người nhận và đọc lặp. |
| **N2** | Có service và router đăng ký/thu hồi khi được cấp quyền xác minh cài đặt. Ca adapter giả đối chiếu hai phiên, hai thiết bị, token thay đổi và ngăn thu hồi bằng biên nhận cũ. Push chỉ chứa ID thông báo và định danh phiên, client kiểm tra trước khi lấy dữ liệu và điều hướng. |
| **Q1** | Có unit test, ca kho giả và component trên máy phát triển. Xem bảng minh chứng ngay trên bảng subtask. |
| **Q2** | Sơ đồ, ca kiểm thử và đầu vào còn thiếu đã được ghi trong tệp này để TV1 đối chiếu vào tài liệu release chung. |
| **Q3** | Có thể dùng các màn TV2 và fixture hiện tại để thử giao diện. Chưa có ca thiết bị xác nhận tiêu chí này. |

Sơ đồ cho T076.16 nằm ở [Đồng bộ yêu thích ngoại tuyến](tv2-offline-sync.md). Tệp này ghi minh chứng T076.17 để TV1 đưa vào tài liệu release chung.

## Theo dõi 125 subtask

### Hoàn thành soạn hợp đồng · 8

| Subtask | Yêu cầu | Minh chứng hoặc việc còn chờ | Đầu vào |
| --- | --- | --- | --- |
| `T035.01` | Hợp đồng yêu thích | **HĐ** | O |
| `T035.02` | Hợp đồng đồng bộ | **HĐ** | O |
| `T035.03` | Hợp đồng xử lý xung đột | **HĐ** | O |
| `T041.01` | POST /conversations nhận listingId, trả conversationId của hội thoại mới hoặc đã có. GET và POST /conversations/{id}/messages dùng id này. Đánh dấu đọc và ẩn một phía qua PATCH /conversations/{id}/read và /hide. Áp dụng BR-07. Trong dữ liệu nội bộ, conversationId tương ứng Chat.id. | **HĐ** | O |
| `T041.02` | Hợp đồng tin nhắn | **HĐ** | O |
| `T041.03` | Hợp đồng sự kiện Socket.IO | **HĐ** | O |
| `T041.04` | Hợp đồng thông báo | **HĐ** | O |
| `T041.05` | Hợp đồng thiết bị push | **HĐ** | O |

### Có triển khai hoặc kiểm thử TV2 · 98

| Subtask | Yêu cầu | Minh chứng hoặc việc còn chờ | Đầu vào |
| --- | --- | --- | --- |
| `T037.01` | Nối danh sách yêu thích | **Y1** | A, F, S |
| `T037.02` | Nối thêm và bỏ yêu thích | **Y1** | A, F, S |
| `T037.03` | Cập nhật lạc quan kèm trạng thái chờ | **Y1** | A, F |
| `T037.04` | Nối danh sách đã xem | **Y1** | A, F, S |
| `T037.05` | Đọc chi tiết từ cache và tìm cục bộ | **Y1** | A, F, C |
| `T037.06` | Hiển thị chờ đồng bộ | **Y1** | A |
| `T037.07` | Hiển thị lỗi và thử lại | **Y1** | A |
| `T038.06` | Tạo operationId và thứ tự | **Y2** | F · `T014.05` |
| `T038.11` | Thử lại với khoảng chờ tăng dần | **Y2** | F · `T014.05` |
| `T038.12` | Xử lý xung đột version | **Y2** | F · `T014.05` |
| `T038.13` | Tách theo tài khoản | **Y2** | F, S · `T014.05` |
| `T043.01` | Nối danh sách chat | **C1** | A, H |
| `T043.02` | Nối chi tiết chat | **C1** | A, H |
| `T043.03` | Soạn và gửi chữ | **C1** | A, H |
| `T043.04` | Chọn một ảnh, kiểm tra 5 MB trước nén, xem trước, hủy hoặc nén và gửi | **C1** | A, H, I |
| `T043.05` | Hiển thị trạng thái gửi | **C1** | A |
| `T043.06` | Giữ nội dung đang soạn | **C1** | A |
| `T043.07` | Gửi lại thủ công | **C1** | A |
| `T043.08` | Xử lý chat chỉ đọc | **C1** | A, H |
| `T043.09` | Ẩn hội thoại | **C1** | A, H |
| `T043.10` | Hiển thị số chưa đọc | **C1** | A, H |
| `T045.12` | Nối danh sách thông báo | **N1** | A, N · `T010.03`, `T010.04` |
| `T045.13` | Nối bộ lọc | **N1** | A, N · `T010.03`, `T010.04` |
| `T072.06` | Unit test yêu thích và đồng bộ | **Q1** | — |
| `T072.08` | Unit test chat | **Q1** | — |
| `T072.09` | Unit test thông báo | **Q1** | — |
| `T072.11` | Kiểm thử thành phần FE | **Q1** | — |
| `T036.01` | Lấy danh sách yêu thích | **Y4** | B · `T008.01`, `T008.02`, `T013.05` |
| `T036.02` | PUT present=true để thêm | **Y4** | B · `T008.01`, `T008.02`, `T013.05` |
| `T036.03` | PUT present=false để bỏ | **Y4** | B · `T008.01`, `T008.02`, `T013.05` |
| `T036.04` | Lấy thay đổi theo revision | **Y4** | B · `T008.01`, `T008.02`, `T013.05` |
| `T036.05` | Chống trùng operationId | **Y4** | B · `T008.01`, `T008.02`, `T013.05` |
| `T036.06` | So version và trả xung đột | **Y4** | B · `T008.01`, `T008.02`, `T013.05` |
| `T036.07` | Lưu dấu xóa | **Y4** | B · `T008.01`, `T008.02`, `T013.05` |
| `T036.08` | Kiểm tra chủ danh sách | **Y4** | B · `T008.01`, `T008.02`, `T013.05` |
| `T038.01` | Tạo bảng Viewed trong SQLite | **Y2** | F · `T014.05` |
| `T038.02` | Tạo FavoriteCache theo data-model.md, lưu version và serverRevision | **Y2** | F · `T014.05` |
| `T038.03` | Tạo Outbox theo data-model.md với Outbox.listingId, Outbox.present, Outbox.createdAt, baseVersion, retryCount, nextRetryAt và lastError | **Y2** | F · `T014.05` |
| `T038.04` | Lưu bản sao tin đã xem | **Y2** | F, C · `T014.05` |
| `T038.05` | Cache ảnh cần thiết | **Y3** | F · `T014.05` |
| `T038.07` | Ghi dữ liệu và hàng đợi cùng giao dịch | **Y2** | F · `T014.05` |
| `T038.14` | Dọn tin đã xem sau 30 ngày kể từ lần xem cuối, cache ảnh tối đa 200 MB, dọn ảnh ít dùng trước. Giữ yêu thích, ảnh nháp và hàng chờ | **Y3** | F · `T014.05` |
| `T042.01` | Tạo hoặc dùng lại hội thoại | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.02` | Lấy danh sách hội thoại | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.03` | Lấy lịch sử | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.04` | Phân trang tin nhắn | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.05` | Gửi văn bản | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.07` | Kiểm tra thành viên | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.09` | Chống trùng tin nhắn | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.10` | Đánh dấu đã đọc | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.11` | Đếm chưa đọc | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.12` | Ẩn hội thoại một phía | **C2** | H · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T044.03` | Quản lý kết nối theo tài khoản và hội thoại | **R1** | R, S |
| `T044.09` | Loại sự kiện trùng | **R1** | R |
| `T045.01` | Tạo dịch vụ lưu thông báo | **R2** | N, R, V · `T010.03`, `T010.04` |
| `T045.02` | GET /notifications/unread-count và lấy danh sách | **N1** | N · `T010.03`, `T010.04` |
| `T045.03` | Lọc chưa đọc | **N1** | N · `T010.03`, `T010.04` |
| `T045.04` | Đánh dấu đã đọc | **N1** | N · `T010.03`, `T010.04` |
| `T045.05` | Đánh dấu tất cả đã đọc | **N1** | N · `T010.03`, `T010.04` |
| `T045.06` | Đăng ký nhiều PushDevice theo tài khoản và phiên đã cấp quyền | **N2** | N, S · `T010.03`, `T010.04` |
| `T045.07` | Hủy liên kết thiết bị | **N2** | N, S · `T010.03`, `T010.04` |
| `T076.16` | Sơ đồ đồng bộ offline | **Q2** | — |
| `T076.17` | Minh chứng kiểm thử | **Q2** | — |
| `T038.08` | Theo dõi mạng qua T014.06 | **Y2** | F · `T014.05`, `T014.06` |
| `T038.09` | Đồng bộ khi có mạng | **Y2** | F, B · `T014.05` |
| `T038.10` | Tiếp tục khi mở lại | **Y2** | F, S · `T014.05` |
| `T039.01` | Kết nối kho cục bộ và kho từ xa | **Y2** | F, B |
| `T039.02` | Đồng bộ SQLite với TanStack Query | **Y2** | F |
| `T039.03` | Áp dụng xác nhận máy chủ | **Y2** | F, B |
| `T039.04` | Xử lý tin đã xóa hoặc bị gỡ | **Y3** | F, B, C |
| `T040.01` | Thử đọc offline | **Y1** | F, C, E |
| `T040.02` | Thêm và bỏ offline | **Y1** | F, E |
| `T040.04` | Mất phản hồi sau khi đã ghi | **Y2** | B, F, E |
| `T040.06` | Chuyển tài khoản | **Y2** | F, S, E |
| `T040.07` | Xung đột và thử lại | **Y2** | B, F, E |
| `T042.06` | Gửi từng ảnh qua T013.09 cho thành viên hội thoại. JPEG, PNG, WebP, tối đa 5 MB trước nén | **C2** | H, I · `T013.09`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T042.08` | Áp dụng chính sách T049.02 khi gửi | **C2** | H · `T013.09`, `T049.02`, `T009.01`, `T009.02`, `T009.03`, `T013.05` |
| `T044.02` | Xác thực kết nối | **R1** | R, S |
| `T044.04` | Phát tin nhắn mới | **R2** | H, R |
| `T044.05` | Phát thay đổi số chưa đọc | **R2** | H, R |
| `T044.06` | Phát thông báo do T045 tạo | **R2** | N, R, V |
| `T044.08` | Kết nối lại và tải bù | **R1** | H, R, S |
| `T044.10` | Ngắt kết nối khi đăng xuất | **R1** | R, S |
| `T045.08` | Tích hợp Expo Push | **N2** | N, R, E · `T010.03`, `T010.04` |
| `T045.09` | Xử lý thiết bị không còn nhận push | **N2** | N, R, E · `T010.03`, `T010.04` |
| `T045.10` | Xin quyền thông báo | **N2** | N, R, E · `T010.03`, `T010.04` |
| `T045.11` | Đăng ký Expo Push Token | **N2** | N, R, S, E · `T010.03`, `T010.04` |
| `T045.14` | Xử lý sự kiện nhận | **N2** | N, R, E · `T010.03`, `T010.04` |
| `T045.15` | Mở đúng màn đích theo phiên | **N1** | A, C, N, S · `T010.03`, `T010.04` |
| `T046.01` | Tích hợp REST và Socket.IO | **R1** | C, H, R, S · `T020.01`, `T020.02`, `T020.03`, `T020.04`, `T031.11` |
| `T046.02` | Đồng bộ chat với thông báo | **R2** | C, H, N, R, S · `T020.01`, `T020.02`, `T020.03`, `T020.04`, `T031.11` |
| `T046.03` | Đối soát số chưa đọc | **R1** | H, N, R, S · `T020.01`, `T020.02`, `T020.03`, `T020.04`, `T031.11` |
| `T047.01` | Chat hai tài khoản | **C2** | H, E |
| `T047.02` | Thử một ảnh hợp lệ, nhiều ảnh, quá 5 MB, hủy và truy cập ngoài hội thoại | **C2** | H, I, E |
| `T047.04` | Tin nhắn trùng | **C2** | H, R, E |
| `T047.05` | Quyền truy cập chat | **C2** | H, I, E |
| `T047.06` | Ẩn hội thoại | **C2** | H, E |
| `T047.07` | Thông báo trong ứng dụng | **N1** | N, R, E |

### Chờ build, tích hợp hoặc thiết bị · 19

| Subtask | Yêu cầu | Minh chứng hoặc việc còn chờ | Đầu vào |
| --- | --- | --- | --- |
| `T044.01` | Khởi tạo Socket.IO server | PR mới có schema sự kiện. Khởi tạo server cần điểm gắn vào HTTP server và dependency. | R |
| `T044.07` | Khởi tạo socket client | Chưa có socket client. Cần endpoint, dependency và client theo phiên trong bootstrap. | R, S |
| `T040.03` | Đóng và mở lại | Ca Node hiện không thay thế đóng tiến trình và mở app thật. Cần bootstrap vòng đời và thiết bị. | F, E |
| `T040.05` | Đồng bộ hai thiết bị | Chưa có chạy hai máy chống xung đột và nhận tombstone. Cần API tích hợp và hai thiết bị. | B, F, E |
| `T046.04` | Kiểm tra khi ứng dụng chạy nền và đang mở | Thiếu chạy app foreground/background. Cần transport, push và app tích hợp trên thiết bị. | R, S, E · `T020.01`, `T020.02`, `T020.03`, `T020.04`, `T031.11` |
| `T047.03` | Kết nối lại | Chưa có ca tái kết nối realtime trên app. | R, E |
| `T047.08` | Thông báo đẩy | Chưa có bằng chứng push trên thiết bị. | N, R, E |
| `T047.09` | Từ chối quyền thông báo | Chưa có bằng chứng hành vi OS khi từ chối quyền. | N, R, E |
| `T047.10` | Đăng xuất và đổi tài khoản trên một máy, máy thứ hai vẫn nhận đúng thông báo | Chưa chạy đổi tài khoản một máy và thiết bị thứ hai vẫn nhận đúng push. | N, R, S, E |
| `T072.14` | Tích hợp realtime | Chưa có regression realtime tích hợp. | R, E |
| `T072.15` | Tích hợp offline | Có unit SQLite và mạng giả. Chưa có regression offline xuyên UI/API trên build app. | B, F, E |
| `T073.05` | Đo cache và thời gian tải ảnh | Chưa có số đo cache và tải ảnh. Cần cache ảnh, adapter và thiết bị. | F, I, E |
| `T073.07` | Đo dung lượng SQLite và cache | Chưa đo dung lượng DB/cache theo tải thật. | F, E |
| `T073.08` | Kiểm tra sáng và tối | **Q3** | A, E |
| `T073.09` | Vùng an toàn | **Q3** | A, E |
| `T073.10` | Bàn phím và vùng chạm | **Q3** | A, E |
| `T073.11` | Nhiều kích thước Android | Chưa chạy các kích thước Android, cần build và danh sách thiết bị mục tiêu. | A, E |
| `T076.04` | Yêu thích và offline | Có minh chứng cô lập, chưa có release evidence cho yêu thích và offline qua app. | B, F, E |
| `T076.05` | Chat và thông báo | Có minh chứng cô lập, chưa có release evidence cho chat, thông báo và push. | H, N, R, E |
