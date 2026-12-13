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

- [x] CHK013 — Có 36 yêu cầu chức năng, gồm FR-001–026 và FR-004a, FR-008a, FR-009a–f, FR-018a, FR-025a.
- [x] CHK014 — Đã đối chiếu FE01–FE30 với các hành trình và yêu cầu bổ sung.
- [x] CHK015 — SC-001–024, SC-016a và SC-AI-01–12 bao gồm AI, giao dịch trực tiếp, kiểm duyệt và luồng tài khoản.
- [x] CHK016 — Kiến trúc và quy tắc gửi ảnh khớp Constitution 2.6.0.

## Trước khi chốt kế hoạch

CL-08, bảng 2.7, FR-018a và SC-017 xác định quyền, điều kiện khôi phục và ca kiểm thử.
Cần xác nhận với giảng viên việc thay Flutter bằng React Native. Đây là điều kiện
đối chiếu với đề cương, tách khỏi kết quả rà soát tài liệu.

## F07-AI · 13/12/2026 · Nghiệm thu còn mở

- [ ] **SC-AI-01** Ít nhất 27/30 câu tiếng Việt cho đúng bộ lọc chuẩn. · T061.41
- [ ] **SC-AI-02** 100% ID trả về tồn tại và mở đúng chi tiết tại thời điểm kiểm tra. · T061.19, T061.42
- [ ] **SC-AI-03** 100% đề xuất ACTIVE, cả khi tin bị ẩn giữa hai lần đọc. · T061.19, T061.42
- [ ] **SC-AI-04** 100% giá khớp lần đọc cuối. · T061.19, T061.42
- [ ] **SC-AI-05** Không có thông số tự tạo trong bộ thử, ghi rõ thông tin thiếu. · T061.40, T061.42
- [ ] **SC-AI-06** 10/10 ca so sánh đúng với dữ liệu chuẩn. · T061.42
- [ ] **SC-AI-07** Từ chối gửi ảnh tạo 0 yêu cầu tới Gemini. · T061.43
- [ ] **SC-AI-08** Timeout và hết lượt luôn có đường tiếp tục thủ công. · T061.44
- [ ] **SC-AI-09** Không còn ngữ cảnh tài khoản cũ sau mọi ca đổi phiên. · T061.39
- [ ] **SC-AI-10** Không có khóa provider trong bundle, log hoặc phản hồi. · T061.40
- [ ] **SC-AI-11** P95 ≤15 giây với backend đã khởi động, ghi riêng lỗi và cold start. · T061.47
- [ ] **SC-AI-12** 100% luồng thủ công bắt buộc vẫn dùng được khi tắt AI. · T061.44, T061.46

Ghi riêng kết quả giả lập và thật. Chỉ đóng khi đủ SHA, môi trường, kết quả và người review. SC-010 và SC-020 → T061.41–42, SC-011 → T061.43, SC-019 → T061.46.

## UI-00 · Kiểm tra khi thay đổi giao diện

- [ ] Giữ nghiệp vụ, dữ liệu, API, bảo mật và phân quyền cho cả trường hợp lỗi.
- [ ] Đối chiếu demo 8c03a1e và frame Figma. Ghi lý do, hình ảnh và cách quay lại cho phần bổ sung.
- [ ] Kiểm tra sáng/tối, trạng thái, điều hướng và khả năng tiếp cận. Ghi riêng kết quả Web, Android và iOS.
