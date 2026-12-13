# Đối chiếu tài liệu TV1 · 12/12/2026

Đọc cùng specs/001-student-marketplace. Đây là bản đồ đầu việc chính, không phải biên bản nghiệm thu. Cần đối chiếu lại với hệ thống thật trước phát hành. SC-005 của ML Kit chưa đo trên máy. SC-010 và SC-011 về Gemini đang IN_REVIEW.

## T071.01 · FE

Tra frame tại docs/FIGMA_HANDOFF.md. Bổ sung FR-011 cho FE16, FE18, FE20 và FE22. Khi mất kết nối, đảm bảo không báo đăng, sửa hoặc gửi thành công. Giữ lại dữ liệu để thử lại.

| Mã | Task đối chiếu |
|---|---|
| FE01 | T019, T032 |
| FE02 | T018, T019 |
| FE03 | T018, T020 |
| FE04 | T018, T019 |
| FE05 | T018, T019 |
| FE06 | T018, T019 |
| FE07 | T019, T021 |
| FE08 | T031, T032 |
| FE09 | T031, T032, T058 (IN_REVIEW) |
| FE10 | T031, T032 |
| FE11 | T031, T032 |
| FE12 | T036, T037, T038 |
| FE13 | T037, T038 |
| FE14 | T042, T043 |
| FE15 | T064, T065 |
| FE16 | T026, T027, T054 |
| FE17 | T059, T060, T061 (IN_REVIEW) |
| FE18 | T025, T028 |
| FE19 | T025, T026 |
| FE20 | T025, T026 |
| FE21 | T025, T026 |
| FE22 | T042, T043, T044 |
| FE23 | T045, T046 |
| FE24 | T065, T066 |
| FE25 | T065, T067 |
| FE26 | T064, T065 |
| FE27 | T065, T068 |
| FE28 | T058 (IN_REVIEW) |
| FE29 | T058 (IN_REVIEW) |
| FE30 | T061 (IN_REVIEW) |

[Minh chứng và các bước còn lại của F10](F10-web.md)

## T071.02 · FR

FR-009a và FR-009b thuộc Gemini đang hoãn. FR-009 vẫn yêu cầu ML Kit ngoại tuyến. FR-011 áp dụng cả sửa tin và gửi chat.

| Mã | Task đối chiếu |
|---|---|
| FR-001 | T018, T019, T020 |
| FR-002 | T025, T026, T027 |
| FR-003 | T025, T028 |
| FR-004 | T031, T032 |
| FR-004a | T031, T032, T058 (IN_REVIEW) |
| FR-005 | T031, T032 |
| FR-006 | T037, T038 |
| FR-007 | T036, T038, T039 |
| FR-008 | T042, T043 |
| FR-008a | T042, T047 |
| FR-009 | T059, T060 |
| FR-009a | T061 (IN_REVIEW) |
| FR-009b | T058 (IN_REVIEW) |
| FR-010 | T015, T073 |
| FR-011 | T028, T043, T047 |
| FR-012 | T054, T056 |
| FR-013 | T027, T054 |
| FR-014 | T032, T033 |
| FR-015 | T049, T051 |
| FR-016 | T038, T039 |
| FR-017 | T066, T070 |
| FR-018 | T065, T066 |
| FR-018a | T066, T070 |
| FR-019 | T064, T065 |
| FR-020 | T067, T070 |
| FR-021 | T068, T070 |
| FR-022 | T019, T031 |
| FR-023 | T018, T023 |
| FR-024 | T019, T031 |
| FR-025 | T042, T043 |
| FR-025a | T044, T045, T046 |
| FR-026 | T021, T023 |

## T071.03 · NFR

Kiểm tra riêng quyền, độ bền, hiệu năng, riêng tư, nhật ký và nền tảng. NFR-06 đề cập Gemini nhưng chưa áp dụng nhánh này trong đợt hiện tại.

| Mã | Task đối chiếu |
|---|---|
| NFR-01 | T013, T023, T047, T070 |
| NFR-02 | T038, T040, T054, T057 |
| NFR-03 | T062, T073 |
| NFR-04 | T058 (IN_REVIEW), T061 (IN_REVIEW), T068 |
| NFR-05 | T068, T070 |
| NFR-06 | T073, T074, T075, T076 |

## T071.04 · BR

Đối chiếu BR-07 bằng bảng quyền máy đọc được trong OpenAPI và tests/policy.test.cjs. BR-09 vẫn cần kiểm tra mốc 30 ngày với đồng hồ thử.

| Mã | Task đối chiếu |
|---|---|
| BR-01 | T019, T031 |
| BR-02 | T025, T027, T029 |
| BR-03 | T025, T042, T049 |
| BR-04 | T049, T067 |
| BR-05 | T036, T038, T057 |
| BR-06 | T060, T061 (IN_REVIEW) |
| BR-07 | T042, T047, T049 |
| BR-08 | T064, T070 |
| BR-09 | T021, T023 |

## T071.05 · SC

Bản đồ nghiệm thu. Chạy trên đúng nền tảng, có dữ liệu lưu thật. SC-020 vẫn thử lọc thủ công dù xếp hạng qua Gemini tạm hoãn.

| Mã | Task đối chiếu |
|---|---|
| SC-001 | T047, T073 |
| SC-002 | T023, T029, T040, T047 |
| SC-003 | T034 |
| SC-004 | T040 |
| SC-005 | T062 |
| SC-006 | T073 |
| SC-007 | T057 |
| SC-008 | T052 |
| SC-009 | T029, T040 |
| SC-010 | T058 (IN_REVIEW) |
| SC-011 | T061 (IN_REVIEW) |
| SC-012 | T070 |
| SC-013 | T070 |
| SC-014 | T023, T034 |
| SC-015 | T023 |
| SC-016 | T034, T047 |
| SC-016a | T047, T070 |
| SC-017 | T070 |
| SC-018 | T029, T057 |
| SC-019 | T075, T076 |
| SC-020 | T034, T058 (IN_REVIEW) |
| SC-021 | T029, T052 |
| SC-022 | T047, T052 |
| SC-023 | T070 |
| SC-024 | T023 |

## T071.06 · Constitution

Nguyên tắc XVI và XVII áp dụng cho mọi mã. Kiểm commit, SHA, PR, minh chứng và review trước khi đóng. T071 và T076 là điểm tổng hợp.

| Mã | Task đối chiếu |
|---|---|
| I | T001, T002 |
| II | T013, T066 |
| III | T013, T035, T041 |
| IV | T012, T014 |
| V | T073, T076 |
| VI | T014, T016 |
| VII | T059, T062 |
| VIII | T038, T040 |
| IX | T073 |
| X | T016, T075 |
| XI | T054, T057 |
| XII | T049, T052 |
| XIII | T027, T060 |
| XIV | T015, T073 |
| XV | T058 (IN_REVIEW), T061 (IN_REVIEW) |
| XVI | T071, T076 |
| XVII | T071, T072, T076 |

## T071.07 · PL

Với PL-25A, giữ phân loại cục bộ và hoãn Gemini. Các mã PL-26–29 còn phụ thuộc phê duyệt mở lại dịch vụ. PL-35A và PL-50A chi phối cả quy trình phát triển.

| Mã | Task đối chiếu |
|---|---|
| PL-01A | T003, T013 |
| PL-02A | T004 |
| PL-03A | T001 |
| PL-04A | T014 |
| PL-05A | T013 |
| PL-06A | T013 |
| PL-07A | T006, T011 |
| PL-08A | T003, T011 |
| PL-09A | T011 |
| PL-10A | T013, T025 |
| PL-11A | T015 |
| PL-12B | T004, T014 |
| PL-13A | T004, T014 |
| PL-14A | T004, T026 |
| PL-15A | T015 |
| PL-16A | T018, T020 |
| PL-17A | T004, T020 |
| PL-18B | T013, T049 |
| PL-19A | T042, T044 |
| PL-20B | T045 |
| PL-21B | T043 |
| PL-22B | T004, T038, T054 |
| PL-23B | T032, T037 |
| PL-24A | T027 |
| PL-25A | T059, T058 (IN_REVIEW) |
| PL-26A | T058 (IN_REVIEW), T061 (IN_REVIEW) |
| PL-27A | T058 (IN_REVIEW) |
| PL-28A | T058 (IN_REVIEW) |
| PL-29A | T058 (IN_REVIEW), T032 |
| PL-30B | T072 |
| PL-31A | T003, T004, T072 |
| PL-32A | T074 |
| PL-33A | T075 |
| PL-34A | T016, T075 |
| PL-35A | T071 |
| PL-36A | T018 |
| PL-37A | T074 |
| PL-38B | T005 |
| PL-39A | T014 |
| PL-40A | T013 |
| PL-41A | T013 |
| PL-42A | T013 |
| PL-43A | T011 |
| PL-44A | T003, T013 |
| PL-45B | T013 |
| PL-46A | T025, T036 |
| PL-47A | T041, T044 |
| PL-48A | T012 |
| PL-49A | T001, T013 |
| PL-50A | T071 |

## Đối chiếu bản Figma đã xuất với RootStackParams

| Mục trong docs/design/navigation.json | Đích | Route TV1 |
|---|---:|---|
| Trang chủ | 1683 | Home, /market |
| Đăng bán | 2927 | Sell, /sell |
| Cá nhân | 26480 | Account, /account |
| Tin nhắn | 11196 | Chờ TV2 |
| Yêu thích | 9734 | Chờ TV2 |

Dùng screens.json để so nhãn và trạng thái khi review. Đây là bản xuất cục bộ, chưa xác minh giao diện với phiên bản Figma trực tuyến.

Phần chưa nghiệm thu gồm chat và yêu thích của TV2, quản trị của TV3, đo FPS, ML Kit trên Android thật, staging, ký và cài APK. T058 và T061 đang IN_REVIEW. Production cần duyệt riêng.
