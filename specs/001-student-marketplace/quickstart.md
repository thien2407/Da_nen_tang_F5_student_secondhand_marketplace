# Kiểm chứng kế hoạch

Các lệnh dưới đây dùng sau khi sinh mã và khai báo script tương ứng. Đây là quy trình dự kiến, chưa phải kết quả chạy thử.

Dùng Node.js và npm theo dự án, bản sao dữ liệu thử, hai máy và hai tài khoản người dùng cùng một Admin. Tách dữ liệu demo khỏi môi trường thật. Kiểm tra cấu hình backend/.env.example trước khi chạy. Từ thư mục gốc, dùng hai cửa sổ PowerShell.

```powershell
Set-Location backend
npm ci
npm test
npm start
```

```powershell
Set-Location frontend
npm ci
npm run typecheck
npm run lint
npm test
npm start
```

Đây là lệnh nền hiện tại. Kiểm tra GET /api/health trên địa chỉ server in ra. Các ca bên dưới cần bản tích hợp có PostgreSQL thử, Cloudinary, cấu hình push và bản dựng native chứa ML Kit. Ghi riêng các ca chưa triển khai.

| Ca | Thao tác và kết quả cần thấy |
|---|---|
| SC-001–003, 014–015 | Khách xem, đăng nhập, xác minh và đổi mật khẩu. A đăng, B tìm, lưu và chat 5 lượt. Lọc 30 tin không trùng. Không sửa chéo. |
| SC-004, 007–009 | Xem 10 tin, tắt mạng, thêm/bỏ/thêm yêu thích, lưu nháp, mở lại 3 chu kỳ. Hai máy thống nhất trong 60 giây. Mất phản hồi rồi gửi lại không tạo bản sao. |
| SC-005, 010–011, 018, 020 | Thử 30 ảnh offline thuộc ≥3 danh mục, đúng ≥24 và ≥27 có kết quả trong 3 giây. Thử 1/5/6 ảnh, lọc trường và khu vực. Thử SC-010, SC-011 và nhánh Gemini của SC-019, SC-020. |
| SC-006, 019 | Cuộn 100 tin có ảnh 30 giây trên máy 60 Hz, trung bình ≥58 fps. Thử sáng/tối, APK đã ký, website và iOS khi có điều kiện. |
| SC-012–013, 016, 016a, 017 | Thử 9 màn Admin, hạn chế theo lỗi, khôi phục và kiểm tra nhật ký. Gửi chữ và ảnh, số chưa đọc tăng 2. Thử cấp/từ chối push và đổi tài khoản. |
| SC-021–024 | Đổi trạng thái tin từ hai máy, đối chiếu BR-07, xử lý hai báo cáo, thử khôi phục trước và đúng hạn 30 ngày. |

Đối chiếu từng ca đầy đủ trong [spec.md](spec.md). Lưu mã FE, SC, commit, nền tảng, môi trường, thao tác, kỳ vọng, thực tế, minh chứng và lỗi còn mở.

## F07-AI · Sau khi được phép implement

1. Dùng provider giả và bộ tin SC-010 trước. Đặt AI_ENABLED=false để kiểm tra nhập tay và ML Kit, thử từ chối gửi ảnh. Không dùng dữ liệu người dùng thật.
2. Backend cần GEMINI_MODEL=gemini-3.1-flash-lite, GEMINI_API_KEY trong kho bí mật, AI_TIMEOUT_MS=15000, AI_DAILY_LIMIT=20 và AI_PROVIDER_DAILY_LIMIT theo hạn mức miễn phí đã xác minh. Thay khóa từng bị lộ trước kiểm thử thật. Không đưa khóa vào EXPO_PUBLIC_*.
3. Sau khi duyệt riêng migration quota, kiểm tra quyền, 20 lượt, lượt 21, reset ngày, hai yêu cầu đồng thời và giới hạn toàn dịch vụ. Chỉ bật AI_ENABLED=true khi đủ điều kiện. Tắt cờ để quay lại thao tác thủ công.
4. Chạy SC-010/011/019/020 và SC-AI-01–12. Lưu SHA, model, bộ mẫu, phiên bản, kết quả thật/mock và độ trễ vào docs/qa/US6.md. Thử lỗi, mất mạng, phiên cũ và từ chối gửi ảnh. Không lưu bí mật.
