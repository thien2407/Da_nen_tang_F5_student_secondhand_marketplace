# 2.2. Checklist — Chợ Sinh Viên

Rà soát đặc tả ngày 12/12/2026. Dấu chọn xác nhận nội dung đã có trong tài liệu.
Kết quả chạy thử ứng dụng phải được ghi riêng. Xem [đặc tả](../spec.md).

## Nội dung

- [x] CHK001 — Phân biệt công nghệ đã chọn và hành vi cần nghiệm thu.
- [x] CHK002 — Nêu vai trò và lợi ích của người mua, người bán và quản trị viên.
- [x] CHK003 — Phân biệt tin đăng, bản nháp, hội thoại và báo cáo.
- [x] CHK004 — Có hành trình, yêu cầu, tiêu chí nghiệm thu và giả định.

## Tính đầy đủ

- [x] CHK005 — Xác định thao tác nào bị chặn khi tài khoản bị hạn chế và điều kiện khôi phục.
- [x] CHK006 — Có ca kiểm thử cho từng quyền bị hạn chế theo FR-018a, gồm hết hạn và khôi phục sớm.
- [x] CHK007 — Có ngưỡng đo hiệu năng, AI và đồng bộ trong SC-004–006.
- [x] CHK008 — Kết quả nghiệm thu quan sát được mà không phụ thuộc cách viết mã.
- [x] CHK009 — Cả 9 hành trình có tình huống nghiệm thu.
- [x] CHK010 — Có kịch bản mất mạng, lỗi gửi, dữ liệu cũ và từ chối quyền.
- [x] CHK011 — Phạm vi có quản trị và loại trừ đặt hàng, thanh toán trực tuyến.
- [x] CHK012 — Nêu phụ thuộc, giả định và yêu cầu xác nhận nền tảng.

## Khả năng lập kế hoạch

- [x] CHK013 — Có 32 yêu cầu chức năng, gồm FR-001–026 và FR-004a, FR-008a, FR-009a, FR-009b, FR-018a, FR-025a.
- [x] CHK014 — Đã đối chiếu FE01–FE27 với các hành trình và yêu cầu bổ sung.
- [x] CHK015 — SC-001–024 và SC-016a bao gồm AI, giao dịch trực tiếp, kiểm duyệt và luồng tài khoản.
- [x] CHK016 — Kiến trúc và quy tắc gửi ảnh khớp Constitution 2.4.0.

## Trước khi chốt kế hoạch

CL-08, bảng 2.7, FR-018a và SC-017 xác định quyền, điều kiện khôi phục và ca kiểm thử.
Cần xác nhận với giảng viên việc thay Flutter bằng React Native. Đây là điều kiện
đối chiếu với đề cương, tách khỏi kết quả rà soát tài liệu.
