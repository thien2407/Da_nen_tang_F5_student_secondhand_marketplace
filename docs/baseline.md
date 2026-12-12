# Phạm vi triển khai TV1 · 12/12/2026

Mốc main caf083d. [27 hành trình](../specs/001-student-marketplace/user-stories-fe.md) đối chiếu [Flow](https://docs.google.com/document/d/1Yj0fhcE_B2HKsXUCQvzAOSA6VqTwwTQ5JKdigfr1K2E/edit?tab=t.mls4xryy0abk). ID số là frame tham chiếu của bản cũ. Cột Flow là nhóm sửa liên quan, không phải route của ứng dụng mới. FE07 dùng Flow 05 cho xóa tài khoản và tiêu chí trực tiếp cho giao diện, trợ giúp. Nhánh Gemini ở 08–09 hoãn, giữ tìm thủ công và gợi ý danh mục ML Kit.

| FE | Ưu tiên | Frame đầu vào | Flow | Đối chiếu |
|---|---|---|---|---|
| FE01 | P1 | 75 → 1683 | 13 | CL-06 · FR-022 · SC-014 |
| FE02 | P1 | 89 → 121 → 150 | 13 | CL-06 · FR-001, FR-023 · SC-015 |
| FE03 | P1 | 75 → 1683 | 05, 13 | CL-06, CL-15 · FR-001, FR-026 · SC-024 |
| FE04 | P2 | 75 → 107 → 121 | 13 | CL-06 · FR-023 · SC-015 |
| FE05 | P2 | 26480 → 26996 → 27167 | 10 | CL-06, CL-11 · FR-001, FR-004a · SC-002, SC-020 |
| FE06 | P2 | 27525 | 05 | CL-06 · FR-023 · SC-015 |
| FE07 | P2 | 27879 → 28073 | 05 | CL-10, CL-15 · FR-010, FR-026 · SC-006, SC-024 |
| FE08 | P1 | 1683 → 1734 → 1757 | 10, 13 | CL-05, CL-12 · FR-004, FR-020 · SC-003, SC-013 |
| FE09 | P1 | 1790 → 1805 | 08, 10 | CL-03, CL-11 · FR-004a, FR-009b, FR-014 · SC-010, SC-020 |
| FE10 | P1 | 2172 → 2192 | 13 | CL-09, CL-12 · FR-005, FR-015 · SC-008, SC-018 |
| FE11 | P1 | 2172 → 2209 | 03, 13 | CL-06, CL-15 · FR-024, FR-026 · SC-016, SC-024 |
| FE12 | P1 | 9734 | 12 | CL-02, CL-08 · FR-006, FR-007, FR-016 · SC-004, SC-009 |
| FE13 | P2 | 27746 là lịch sử | 12 | CL-01, CL-10 · FR-006, FR-007 · SC-004, SC-019 |
| FE14 | P1 | 2172 → 11567 | 03, 07 | CL-04, CL-13 · FR-008, FR-008a · SC-001, SC-022 |
| FE15 | P3 | 2242 | 06 | CL-14 · FR-019 · SC-023 |
| FE16 | P1 | 2927 | 01, 10 | CL-09, CL-11 · FR-002, FR-012, FR-013 · SC-007, SC-018 |
| FE17 | P2 | 4020 → 4122 | 09 | CL-03, CL-09 · FR-009, FR-009a · SC-005, SC-011 |
| FE18 | P1 | 4913 | 01, 14 | CL-08, CL-12 · FR-003, FR-016, FR-018a · SC-009, SC-021 |
| FE19 | P1 | 13720, 13958, 14196, 14434 | 07 | CL-12 · FR-003 · SC-021 |
| FE20 | P1 | 16117 và 16771 | 07 | CL-04, CL-12 · FR-003, FR-015 · SC-008, SC-021 |
| FE21 | P2 | 16801 và 16918 | 07 | CL-12 · FR-003, FR-018 · SC-021 |
| FE22 | P1 | 11196 → 11567 → 12260 | 03, 04 | CL-07, CL-08, CL-13 · FR-008, FR-025, FR-025a · SC-016a, SC-022 |
| FE23 | P2 | 17915 → 18101 → 18852 | 11 | CL-07, CL-14 · FR-024, FR-025a · SC-016a, SC-023 |
| FE24 | P3 | 30596 → 31008 → 31334 | 02, 05, 15 | CL-05, CL-08 · FR-017, FR-018a · SC-012, SC-017 |
| FE25 | P3 | 31878 → 32343 | 07, 16 | CL-05, CL-12 · FR-018, FR-020 · SC-013, SC-021 |
| FE26 | P3 | 32807 → 33229 | 06, 15, 16 | CL-05, CL-14 · FR-019 · SC-023 |
| FE27 | P3 | 34200 | 02, 06, 07 | CL-05, CL-08, CL-14 · FR-018a, FR-021 · SC-013, SC-017, SC-023 |


## Danh mục /api/v1

[Hợp đồng](../specs/001-student-marketplace/contracts/README.md) có 67 thao tác HTTP trong 9 nhóm. 13 draft và 54 catalog đều phải được duyệt trước khi code. GET /api/health là kiểm tra tiến trình ngoài danh mục. Socket.IO có hợp đồng riêng.

| Nhóm | Method | Path | operationId | Mức | Task |
|---|---|---|---|---|---|
| Authentication | POST | /auth/register | post_auth_register | catalog | T018.01 |
| Authentication | POST | /auth/verify-email | post_auth_verify_email | catalog | T018.02 |
| Authentication | POST | /auth/resend-verification | post_auth_resend_verification | catalog | T018.03 |
| Authentication | POST | /auth/login | post_auth_login | catalog | T018.04 |
| Authentication | POST | /auth/logout | post_auth_logout | catalog | T018.05 |
| Authentication | POST | /auth/refresh | post_auth_refresh | draft | T018.06 |
| Authentication | POST | /auth/forgot-password | post_auth_forgot_password | catalog | T018.07 |
| Authentication | POST | /auth/reset-password | post_auth_reset_password | catalog | T018.08 |
| Authentication | POST | /auth/restore-account | post_auth_restore_account | catalog | T021.02 |
| User & Profile | GET | /me | get_me | catalog | T018.10 |
| User & Profile | PATCH | /me | patch_me | catalog | T018.11 |
| User & Profile | PUT | /me/avatar | put_me_avatar | catalog | T018.12 |
| User & Profile | DELETE | /me/avatar | delete_me_avatar | catalog | T018.12 |
| User & Profile | PUT | /me/password | put_me_password | catalog | T018.09 |
| User & Profile | POST | /me/deletion | post_me_deletion | draft | T021.01 |
| User & Profile | GET | /users/{id} | get_users_id | catalog | T031.12 |
| User & Profile | GET | /users/{id}/listings | get_users_id_listings | catalog | T031.13 |
| User & Profile | GET | /schools | get_schools | catalog | T018.10 |
| Product & Listing | GET | /listings | get_listings | draft | T031.01 |
| Product & Listing | POST | /listings | post_listings | draft | T025.01 |
| Product & Listing | GET | /listings/{id} | get_listings_id | catalog | T031.11 |
| Product & Listing | PATCH | /listings/{id} | patch_listings_id | catalog | T025.02 |
| Product & Listing | DELETE | /listings/{id} | delete_listings_id | catalog | T025.04 |
| Product & Listing | PATCH | /listings/{id}/status | patch_listings_id_status | draft | T025.05, T025.06, T025.07, T025.08 |
| Product & Listing | GET | /me/listings | get_me_listings | catalog | T025.03 |
| Product & Listing | GET | /me/listings/{id} | get_me_listings_id | catalog | T025.03 |
| Product & Listing | GET | /categories | get_categories | catalog | T031.02 |
| Product & Listing | GET | /areas | get_areas | catalog | T031.08 |
| Media | POST | /media/images | post_media_images | catalog | T013.09, T025.11 |
| Media | DELETE | /media/images/{id} | delete_media_images_id | catalog | T013.09 |
| Media | GET | /media/images/{id} | get_media_images_id | catalog | T013.09 |
| Favorite & Sync | GET | /favorites | get_favorites | catalog | T036.01 |
| Favorite & Sync | PUT | /listings/{id}/favorite | put_listings_id_favorite | draft | T036.02, T036.03 |
| Favorite & Sync | GET | /favorites/changes | get_favorites_changes | catalog | T036.04 |
| Chat | GET | /conversations | get_conversations | catalog | T042.02 |
| Chat | POST | /conversations | post_conversations | draft | T042.01 |
| Chat | GET | /conversations/{id}/messages | get_conversations_id_messages | draft | T042.03 |
| Chat | POST | /conversations/{id}/messages | post_conversations_id_messages | draft | T042.05, T042.06 |
| Chat | PATCH | /conversations/{id}/read | patch_conversations_id_read | catalog | T042.10 |
| Chat | PATCH | /conversations/{id}/hide | patch_conversations_id_hide | catalog | T042.12 |
| Notification | GET | /notifications | get_notifications | draft | T045.02 |
| Notification | GET | /notifications/unread-count | get_notifications_unread_count | catalog | T045.02 |
| Notification | PATCH | /notifications/{id}/read | patch_notifications_id_read | catalog | T045.04 |
| Notification | PATCH | /notifications/read-all | patch_notifications_read_all | catalog | T045.05 |
| Notification | POST | /devices | post_devices | draft | T045.06 |
| Notification | DELETE | /devices/{id} | delete_devices_id | catalog | T045.07 |
| Report | POST | /reports | post_reports | draft | T064.02 |
| Report | GET | /me/reports/{id} | get_me_reports_id | catalog | T064.16 |
| Admin | GET | /admin/dashboard | get_admin_dashboard | catalog | T066.04, T067.01 |
| Admin | GET | /admin/users | get_admin_users | catalog | T066.01 |
| Admin | GET | /admin/users/{id} | get_admin_users_id | catalog | T066.03 |
| Admin | POST | /admin/users/{id}/restrictions | post_admin_users_id_restrictions | draft | T066.05 |
| Admin | DELETE | /admin/users/{id}/restrictions/current | delete_admin_users_id_restrictions_current | catalog | T066.13 |
| Admin | PATCH | /admin/users/{id}/status | patch_admin_users_id_status | catalog | T066.05 |
| Admin | GET | /admin/listings | get_admin_listings | catalog | T067.02 |
| Admin | GET | /admin/listings/{id} | get_admin_listings_id | catalog | T067.04 |
| Admin | POST | /admin/listings/{id}/moderation | post_admin_listings_id_moderation | catalog | T067.05, T067.08 |
| Admin | GET | /admin/reports | get_admin_reports | catalog | T064.08 |
| Admin | GET | /admin/reports/{id} | get_admin_reports_id | catalog | T064.10 |
| Admin | PATCH | /admin/reports/{id}/review | patch_admin_reports_id_review | catalog | T064.11 |
| Admin | PATCH | /admin/reports/{id}/resolution | patch_admin_reports_id_resolution | catalog | T064.12, T064.13 |
| Admin | GET | /admin/categories | get_admin_categories | catalog | T067.12 |
| Admin | POST | /admin/categories | post_admin_categories | catalog | T067.13 |
| Admin | PATCH | /admin/categories/{id} | patch_admin_categories_id | catalog | T067.14 |
| Admin | DELETE | /admin/categories/{id} | delete_admin_categories_id | catalog | T067.16 |
| Admin | GET | /admin/audit-logs | get_admin_audit_logs | catalog | T068.06 |
| Admin | GET | /admin/audit-logs/{id} | get_admin_audit_logs_id | catalog | T068.08 |


## H04 · Giới hạn v1

Sinh mới theo [Specification](../specs/001-student-marketplace/spec.md) và [Plan](../specs/001-student-marketplace/plan.md). Chín hành trình gồm tài khoản, đăng và quản lý tin, tìm kiếm, yêu thích ngoại tuyến, chat và thông báo, ML Kit trên thiết bị, nháp, xử lý tin đổi trạng thái và kiểm duyệt. Dùng Expo Android để nghiệm thu chính, Expo Web cho phần trực tuyến, Express TypeScript phục vụ REST và sự kiện. Còn chờ giảng viên xác nhận React Native thay Flutter.

Loại Orders, Offers và Reviews khỏi v1. Không đặt hàng, giữ chỗ, thương lượng giá qua API riêng, đánh giá giao dịch hay thanh toán trong ứng dụng. Người mua và người bán trao đổi qua chat, tự giao nhận và thanh toán. T058 và T061 (Gemini) giữ HOLD. Bản prototype là nguồn đối chiếu thiết kế.

### Dữ liệu và minh chứng

Seed dùng tài khoản thử. Mock chỉ trong dev/test, phải ghi nhãn dữ liệu mẫu. Cache theo tài khoản hiển thị trạng thái đồng bộ. API lỗi không chuyển sang kho giả. Không coi ảnh demo, điều hướng tĩnh hoặc log mock là giao dịch thật. Cần kiểm tra quyền và trạng thái trên máy chủ trước khi nghiệm thu.


## Kiểm tra đầu vào T001.04

Windows PowerShell 7, Node 26.15.0, npm 11.21.3. Chạy docs/qa/check-bootstrap.ps1 trên nhánh codex/tv1-foundation trước khi thêm dependencies Phase 1. Kết quả đạt 589 mã duy nhất, 74 điểm bàn giao, 67 API khớp, 5 test mock, 2 test Express, 2 kiểm tra FE, lint và typecheck hai ứng dụng, build BE và export Web. Chưa kiểm tra nghiệp vụ, PostgreSQL, dịch vụ ngoài, APK, iOS hoặc hiệu năng thiết bị thật.
