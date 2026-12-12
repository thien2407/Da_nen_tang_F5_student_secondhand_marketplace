# 5.17. Cross-team Dependencies

## Thứ tự bàn giao
TV1 cung cấp dữ liệu mẫu, xác thực, T013.09, T014.05–06 và chính sách T049.01–02. TV2 có thể chuẩn bị mock theo hợp đồng. TV3 có thể chuẩn bị kịch bản kiểm thử theo T063 trước khi tích hợp.

TV1 bàn giao T035 cho TV2. TV2 bàn giao kết quả đồng bộ, chat và thông báo trước khi kiểm thử phát hành.

TV1 hoàn thành T063 trước khi TV3 triển khai quản trị. TV3 chạy lại T070 với tài khoản, tin và chat đã tích hợp.

## Phụ thuộc trực tiếp khác người theo ma trận
TV1 cần TV2 bàn giao T072.06, T072.08, T072.09, T072.11, T072.14, T072.15, T073.05, T073.07, T073.08, T073.09, T073.10, T073.11 cho T074.17

TV2 cần TV1 bàn giao T035.01, T035.02, T035.03 cho T036.01, T036.02, T036.03, T036.04, T036.05, T036.06, T036.07, T036.08, T037.01, T037.02, T037.03, T037.04, T037.05, T037.06, T037.07

TV2 cần TV1 bàn giao T035.01, T035.02, T035.03, T014.05 cho T038.02, T038.03, T038.06, T038.07, T038.08, T038.09, T038.10, T038.11, T038.12, T038.13

TV2 cần TV1 bàn giao T038.01, T038.04, T038.05, T038.14 cho T039.01, T039.02, T039.03, T039.04

TV2 cần TV1 bàn giao T013.09 cho T042.01, T042.02, T042.03, T042.04, T042.05, T042.06, T042.07, T042.09, T042.10, T042.11, T042.12

TV2 cần TV1 bàn giao T013.09, T049.02 cho T042.08

TV3 cần TV1 bàn giao T063.01, T063.02, T063.03, T063.04, T063.05, T063.06, T063.07, T063.08, T063.09, T063.10 cho T064.01, T064.02, T064.03, T064.04, T064.05, T064.06, T064.07, T064.08, T064.09, T064.10, T064.11, T064.12, T064.13, T064.14, T064.15, T064.16, T064.17, T064.18, T065.01, T065.02, T065.03, T065.04, T065.05, T065.06, T065.07, T065.08, T065.09, T065.10, T065.11, T065.12, T065.13, T065.14, T065.15, T065.16, T065.17, T065.18, T065.19, T065.20, T065.21, T065.22, T065.23, T065.24, T065.25, T065.26, T066.01, T066.02, T066.03, T066.04, T066.05, T066.06, T066.07, T066.08, T066.09, T066.10, T066.11, T066.12, T066.13, T066.14, T066.15, T066.16, T066.17, T066.18, T067.01, T067.02, T067.03, T067.04, T067.05, T067.06, T067.07, T067.08, T067.09, T067.10, T067.11, T067.12, T067.13, T067.14, T067.15, T067.16, T067.17, T067.18, T068.01, T068.02, T068.03, T068.04, T068.05, T068.06, T068.07, T068.08, T068.09, T068.10

# 5.19. Integration Strategy

Giữ chín đợt ở 6.5. Đợt ghi trên từng dòng là mốc phối hợp. Không cần chờ đến đợt tích hợp mới chuẩn bị mock hoặc ca kiểm thử.

1. TV1 chuẩn bị Phase 1–2, thống nhất hợp đồng, dữ liệu mẫu và phân quyền.

2. TV2 tích hợp yêu thích và chat sau các đầu vào ở 5.17. TV1 tích hợp nháp và ML Kit.

3. TV3 đối chiếu quyền và trạng thái khi quản trị tác động đến tin, tìm kiếm, chat.

4. Cả nhóm kiểm thử trên cùng bản dựng. TV2 nộp log offline và realtime, TV3 nộp kết quả quản trị, TV1 tổng hợp và quyết định phát hành. T074.17 cần phê duyệt riêng.
