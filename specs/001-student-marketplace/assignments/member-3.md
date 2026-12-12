# TV3 · 128 subtask

[Hướng dẫn Codex](prompts/member-3.md) · [Phụ thuộc](integration.md) · [Quy ước](README.md)

## INDEPENDENT · 10

- T063.01 [DOC] Hợp đồng dashboard
- T063.02 [DOC] Quản lý tài khoản
- T063.03 [DOC] Hạn chế tài khoản
- T063.04 [DOC] Kiểm duyệt tin
- T063.05 [DOC] Báo cáo
- T063.06 [DOC] Minh chứng
- T063.07 [DOC] Quyết định xử lý
- T063.08 [DOC] Quản lý danh mục gồm TK-01
- T063.09 [DOC] Nhật ký
- T063.10 [DOC] Quyền và mã lỗi quản trị

## MOCK_READY · 26

- T065.01 [FE] C05 nối biểu mẫu
- T065.02 [FE] C05 tải ảnh minh chứng
- T065.03 [FE] C05 xử lý thành công, trùng và lỗi
- T065.04 [FE] K01 nối thống kê
- T065.05 [FE] K01 lọc thời gian
- T065.06 [FE] K02 danh sách tài khoản
- T065.07 [FE] K02 tìm kiếm và lọc
- T065.08 [FE] K03 chi tiết tài khoản
- T065.09 [FE] K02–K03 hạn chế
- T065.10 [FE] K02–K03 khôi phục quyền. K-O10 và K03b dùng riêng cho DISABLED và kích hoạt lại
- T065.11 [FE] K04 danh sách tin
- T065.12 [FE] K04 lọc tin
- T065.13 [FE] K05 chi tiết kiểm duyệt
- T065.14 [FE] K05 gỡ và khôi phục
- T065.15 [FE] K06 danh sách báo cáo
- T065.16 [FE] K06 lọc trạng thái
- T065.17 [FE] K07 chi tiết báo cáo
- T065.18 [FE] K07 xem minh chứng
- T065.19 [FE] K07 bắt đầu xem xét
- T065.20 [FE] K07 xử lý và bác bỏ
- T065.21 [FE] K07 xem trước thông báo
- T065.22 [FE] K08 danh sách và trạng thái danh mục
- T065.23 [FE] K08 tạo, sửa, vô hiệu hóa, kích hoạt lại và xóa danh mục chưa được sử dụng
- T065.24 [FE] K11 nhật ký
- T065.25 [FE] Xử lý thiếu quyền
- T065.26 [FE] Xử lý thay đổi từ Admin khác

## DEPENDENCY_REQUIRED · 51

- T064.01 [BE] Định nghĩa R01–R07
- T064.02 [BE] Tạo báo cáo
- T064.03 [BE] Kiểm tra quyền gửi
- T064.04 [BE] Chặn tự báo cáo
- T064.05 [BE] Chặn báo cáo trùng đang mở
- T064.06 [BE] Theo data-model.md, Report.reason thuộc R01–R07, Report.description tùy chọn tối đa 500 ký tự, Report.evidenceId tùy chọn
- T064.08 [BE] Danh sách báo cáo
- T064.09 [BE] Lọc và phân trang
- T064.10 [BE] Chi tiết báo cáo
- T064.11 [BE] Bắt đầu xem xét
- T064.12 [BE] Xác nhận xử lý
- T064.13 [BE] Bác bỏ
- T064.14 [BE] Yêu cầu lý do trước khi kết thúc
- T064.15 [BE] Giữ kín người báo cáo
- T066.01 [BE] Danh sách tài khoản
- T066.02 [BE] Tìm và lọc
- T066.03 [BE] Chi tiết tài khoản
- T066.04 [BE] Thống kê tài khoản và tổng hợp GET /admin/dashboard với T067.01
- T066.05 [BE] Hạn chế tài khoản theo CL-08. Tách thao tác vô hiệu hóa và kích hoạt lại theo FR-018. DISABLED là trạng thái vô hiệu hóa riêng do Admin quyết định. Không cho dùng phiên thường hoặc đăng nhập khi bị vô hiệu hóa. Admin ghi lý do, thông báo quyết định và lưu K11 khi vô hiệu hóa hoặc kích hoạt lại. Kích hoạt lại không xóa hạn chế còn hiệu lực và không khôi phục tài khoản chờ xóa.
- T066.06 [BE] Kiểm tra loại lỗi
- T066.07 [BE] Kiểm tra mức độ
- T066.08 [BE] Kiểm tra lý do
- T066.09 [BE] Kiểm tra hạn kết thúc
- T066.13 [BE] Khôi phục sớm
- T066.14 [BE] Xử lý hết hạn
- T066.15 [BE] Kiểm tra tài khoản chờ xóa
- T067.01 [BE] Thống kê sản phẩm cho GET /admin/dashboard
- T067.02 [BE] Danh sách quản trị
- T067.03 [BE] Lọc trạng thái
- T067.04 [BE] Chi tiết kiểm duyệt
- T067.05 [BE] Gỡ tin
- T067.06 [BE] Yêu cầu lý do gỡ
- T067.07 [BE] Lưu trạng thái trước khi gỡ
- T067.08 [BE] Khôi phục tin
- T067.09 [BE] Chặn chủ tin tự khôi phục REMOVED
- T067.12 [BE] Danh sách danh mục quản trị
- T067.13 [BE] Tạo danh mục
- T067.14 [BE] Sửa, vô hiệu hóa và kích hoạt lại danh mục
- T067.15 [BE] Theo data-model.md, chặn trùng Category.name
- T067.16 [BE] Theo data-model.md, kiểm tra Category.status và lịch sử sử dụng. Chỉ xóa danh mục chưa dùng, chặn nếu có sản phẩm tham chiếu
- T067.17 [BE] Cập nhật lựa chọn đăng tin, giữ liên kết tin cũ
- T068.01 [BE] Xây dựng Audit Log Service
- T068.02 [BE] Ghi Admin thực hiện
- T068.03 [BE] Ghi hành động và đối tượng
- T068.04 [BE] Ghi thời điểm và lý do
- T068.05 [BE] Lưu thay đổi trước và sau đã lọc
- T068.06 [BE] Danh sách nhật ký
- T068.07 [BE] Lọc theo hành động và thời gian
- T068.08 [BE] Chi tiết nhật ký
- T068.09 [BE] Chỉ cho đọc nhật ký
- T068.10 [BE] Loại dữ liệu nhạy cảm

## INTEGRATION · 41

- T064.07 [BE] Tải ảnh minh chứng
- T064.16 [BE] GET /me/reports/{id} và thông báo kết quả cho người gửi
- T064.17 [BE] Thông báo riêng cho chủ tin
- T064.18 [BE] Lưu quyết định, nhật ký và thông báo trong cùng giao dịch
- T066.10 [BE] Áp dụng ngay với phiên đang mở
- T066.11 [BE] Chặn đăng bán
- T066.12 [BE] Chặn gửi chữ và ảnh
- T066.16 [BE] Thông báo hạn chế và khôi phục
- T066.17 [BE] Ghi nhật ký đổi quyền
- T066.18 [BE] Phát thay đổi trạng thái tài khoản
- T067.10 [BE] Đồng bộ với Chat
- T067.11 [BE] Đồng bộ với tìm kiếm và yêu thích
- T067.18 [BE] Ghi nhật ký sản phẩm và danh mục
- T069.01 [FE] Tích hợp API dashboard
- T069.02 [FE] API quản lý tài khoản
- T069.03 [FE] API kiểm duyệt tin
- T069.04 [FE] API báo cáo
- T069.05 [FE] API danh mục và các thao tác TK-01
- T069.06 [FE] API nhật ký
- T069.07 [FE] Làm mới cache sau quản trị
- T069.08 [FE] Phiên Admin hết hạn
- T069.09 [FE] Truy cập trực tiếp qua route
- T069.10 [FE] Lỗi và thử lại
- T070.01 [QA] Quyền trên 9 màn Admin
- T070.02 [QA] Báo cáo hợp lệ
- T070.03 [QA] Báo cáo trùng
- T070.04 [QA] Tự báo cáo
- T070.05 [QA] Nhiều người báo cáo một tin
- T070.06 [QA] Có và không có ảnh
- T070.07 [QA] Xử lý và bác bỏ
- T070.08 [QA] Thiếu lý do
- T070.09 [QA] Giữ kín người báo cáo
- T070.10 [QA] Hạn chế theo CL-08
- T070.11 [QA] Khôi phục sớm
- T070.12 [QA] Hết hạn tự động
- T070.13 [QA] Thử ẩn và hiện lại tin theo SC-017, DISABLED, phiên cũ, đăng nhập lại, kích hoạt có hạn chế còn hiệu lực, Pending Delete và nhật ký
- T070.14 [QA] Gỡ và khôi phục tin
- T070.15 [QA] Tạo, sửa, tắt, bật lại, xóa danh mục chưa dùng và chặn xóa khi còn tham chiếu
- T070.16 [QA] Nhật ký chỉ đọc
- T070.17 [QA] Thông báo sau kiểm duyệt
- T070.18 [QA] Hai Admin xử lý đồng thời

