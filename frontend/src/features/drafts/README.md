# Vòng đời nháp · T053.04

Hợp đồng cho T054–057. Dùng domain/DraftRepository.ts và data/draftSchema.ts. Đây là yêu cầu đối với adapter, chưa nghiệm thu lưu trên máy.

| Sự kiện | Cách xử lý | Kiểm tra |
|---|---|---|
| Mở biểu mẫu mới | Cấp UUID mới, gắn tài khoản từ phiên. Chấp nhận thiếu trường và chưa có ảnh. | Hai nháp của cùng tài khoản không ghi đè nhau. |
| Nhập, đổi thứ tự, thay bìa | Sao chép ảnh mới vào vùng lưu bền trước khi ghi. Theo thứ tự thay đổi, ghi transaction và updated_at UTC khi thành công. | Chỉ hiện Đã lưu sau commit. Giữ nguyên created_at. |
| Ghi lỗi, đầy bộ nhớ | Giữ bản thành công gần nhất và dữ liệu nhập trong UI. Chỉ dọn tệp mới chưa được tham chiếu. | Hiện lỗi và cho thử lại. Không báo lưu thành công. |
| Đưa ứng dụng vào nền | Hoàn tất phần ghi cục bộ đang chờ. Không gửi qua mạng. | Đóng và mở lại 5 lần sau khi báo lưu. |
| Mở lại | Lọc account_id và id, kiểm tra schema_version, thứ tự ảnh, đường dẫn và chỉ số bìa. | Không tự xóa bản lạ hoặc mất tệp. Báo để người dùng chọn lại ảnh. |
| Đổi tài khoản | Hủy đăng ký UI cũ, cô lập truy vấn và ảnh theo tài khoản. | Không để phản hồi ghi cũ cập nhật phiên mới. |
| Bỏ nháp | Chờ xác nhận, xóa đúng khóa ghép rồi dọn ảnh không còn dùng. | Hủy phải giữ đủ nội dung. |
| Đăng tin | Kiểm tra đủ dữ liệu khi xác nhận. Chỉ dọn nháp tương ứng sau biên nhận máy chủ, giữ nháp khi mất phản hồi. | Mạng phục hồi không tự đăng. Retry chủ động dùng cùng khóa. |
| Xóa tài khoản | Sau xác nhận thành công của máy chủ, xóa nháp và tệp của tài khoản đó ngay. | Hủy hoặc sai mật khẩu giữ nguyên. Khôi phục tài khoản không khôi phục nháp. |

Dữ liệu SQLite dùng snake_case và chuyển thành camelCase ở biên adapter. Không lưu token hay URL ảnh tạm vào photo_paths. Từ frontend chạy node --test tests/drafts.test.cjs để kiểm tra hợp đồng. SC-007 và SC-018 còn cần thiết bị thật.
