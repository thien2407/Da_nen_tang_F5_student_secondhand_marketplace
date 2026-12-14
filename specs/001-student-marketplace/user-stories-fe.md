# User Stories theo giao diện Chợ Sinh Viên

[Ghi chú triển khai FE theo từng màn hình](../../frontend/FIGMA_REVIEW.md#vị-trí-cần-bổ-sung-theo-27-user-stories)

Bản rà soát ngày 12/12/2026 dựa trên [điều hướng](../../docs/design/navigation.json),
[màn hình](../../docs/design/screens.json) và [ghi chú review](../../frontend/FIGMA_REVIEW.md).
Mã FE dùng riêng cho giao diện, không thay đổi số US trong [đặc tả](spec.md).
P1 là luồng chính, P2 là phần bổ sung cho trải nghiệm và bản bảo vệ, P3 là quản trị
bắt buộc trong bản giao. Đây là thứ tự review đề xuất. AI vẫn bắt buộc trong Chuyên đề 3.

Mở web với `/?screen=2172` để xem ví dụ chi tiết sản phẩm. Thay 2172 bằng mã màn
trong bảng. Dùng `/?demo=0` để kiểm tra luồng tài khoản từ đầu. Mặc định demo vào
trang chủ. Các mã màn hình là điểm bắt đầu kiểm tra.

CL-01 và CL-02 áp dụng cho toàn bộ giao diện và dịch vụ. Theo CL-10, nghiệm thu chính trên Android, kiểm tra iOS khi đủ điều kiện và ghi nhận riêng các luồng trực tuyến trên web. Các tiêu chí bên dưới mô tả kết quả cần đạt. Chỉ chuyển màn hình demo chưa đủ để xác nhận nghiệp vụ.

## Khách và sinh viên

| Mã | Ưu tiên | User Story | Màn hình và tiêu chí nghiệm thu | Đối chiếu |
|---|---|---|---|---|
| FE01 | P1 | Là khách, tôi muốn xem chợ trước khi đăng ký để biết có món phù hợp hay không. | 75 → 1683. Chọn tiếp tục với tư cách khách mở trang chủ, chọn một món mở chi tiết. Khách thấy tin công khai. Khi lưu, đăng, nhắn hoặc báo cáo, phải đăng nhập trước khi ghi. | CL-06 · FR-022 · SC-014 |
| FE02 | P1 | Là sinh viên mới, tôi muốn đăng ký và xác minh email để bắt đầu sử dụng tài khoản. | 89 → 121 → 150. Gửi đăng ký mở hướng dẫn xác minh, chọn mở email đi tới màn tương ứng. Chấp nhận email thông thường. Liên kết hết hạn không xác nhận tài khoản và có thể yêu cầu gửi lại. Không cần email trường. Web hai tab (F16.03, chờ nghiệm thu) — Tab đăng ký giữ email và trạng thái chờ sau khi tải lại. Người dùng xác nhận từ liên kết ở tab mới mà không nhập lại email hay sao chép mã. Khi quay lại, tab đăng ký tự cập nhật đúng yêu cầu theo SC-015. | CL-06 · FR-001, FR-023 · SC-015 |
| FE03 | P1 | Là sinh viên, tôi muốn đăng nhập và đăng xuất để bảo vệ tài khoản khi dùng chung máy. | 75 → 1683. Từ 28460, hủy giữ phiên hiện tại, xác nhận quay về đăng nhập. Khi đổi tài khoản, không hiện nháp hoặc hội thoại của người trước. Tài khoản chờ xóa chỉ được xác thực để khôi phục trước hạn. | CL-06, CL-15 · FR-001, FR-026 · SC-024 |
| FE04 | P2 | Là người quên mật khẩu, tôi muốn nhận hướng dẫn khôi phục để truy cập lại. | 75 → 107 → 121. Có thể gửi yêu cầu hoặc quay lại đăng nhập. Liên kết hết hạn không đổi mật khẩu. Cho phép gửi lại yêu cầu. Web giữ email và bước chờ sau F5 tối đa 15 phút trong cùng tab, cho đổi email. Xem F16.03 về cách mở lại liên kết. | CL-06 · FR-023 · SC-015 |
| FE05 | P2 | Là sinh viên, tôi muốn cập nhật hồ sơ để người khác nhận biết tôi khi liên hệ. | 26480 → 26996 → 27167. Mở đúng thông tin cá nhân, chỉnh sửa và quay lại không bị kẹt. Chọn trường trong hồ sơ, lưu và mở lại thấy đúng trường. Không tự suy ra khu vực giao dịch hay cấp huy hiệu sinh viên. | CL-06, CL-11 · FR-001, FR-004a · SC-002, SC-020 |
| FE06 | P2 | Là sinh viên, tôi muốn đổi mật khẩu để bảo vệ tài khoản. | 27525. Trong luồng gốc, xác nhận đổi mật khẩu đưa về đăng nhập. Sau khi đổi thành công, mật khẩu cũ không đăng nhập được. | CL-06 · FR-023 · SC-015 |
| FE07 | P2 | Là sinh viên, tôi muốn quản lý giao diện, trợ giúp và yêu cầu xóa tài khoản để kiểm soát dữ liệu cá nhân. | 27879 → 28073. Mở được lựa chọn giao diện. Từ cá nhân mở hỗ trợ 28229 rồi quay lại. Tại 28500, hiển thị thời hạn 30 ngày và cảnh báo mất nháp. Hủy hoặc nhập sai mật khẩu giữ nguyên dữ liệu. Xác nhận xóa vô hiệu hóa phiên và hiển thị hạn khôi phục. | CL-10, CL-15 · FR-010, FR-026 · SC-006, SC-024 |

## Người mua

| Mã | Ưu tiên | User Story | Màn hình và tiêu chí nghiệm thu | Đối chiếu |
|---|---|---|---|---|
| FE08 | P1 | Là người mua, tôi muốn duyệt theo danh mục để thu hẹp danh sách đồ cũ. | 1683 → 1734 → 1757. Chọn danh mục mở nhóm sản phẩm tương ứng. Chỉ hiển thị tin ACTIVE. Danh mục mới dùng được khi lọc và đăng thủ công. | CL-05, CL-12 · FR-004, FR-020 · SC-003, SC-013 |
| FE09 | P1 | Là người mua, tôi muốn tìm theo từ khóa và lọc kết quả để chọn món phù hợp ngân sách. | 1790 → 1805. Thay bộ lọc cập nhật kết quả. Khi trống, chọn tìm kiếm lại trở về 1790. Kết hợp trường với khu vực mà không cần GPS. Lịch sử tìm kiếm lưu trên máy theo tài khoản và cho phép xóa. Nhập câu tự nhiên, xem và sửa điều kiện AI hiểu. Chỉ trả tin phù hợp. Khi AI lỗi, vẫn tìm thủ công được. | CL-03, CL-11 · FR-004a, FR-009b, FR-014 · SC-010, SC-020 |
| FE10 | P1 | Là người mua, tôi muốn xem ảnh và thông tin món đồ để đánh giá trước khi liên hệ. | 2172 → 2192. Mở FE28 để hỏi về tin hoặc thêm vào FE29. Chọn ảnh nhỏ đổi ảnh chính, đóng trình xem vẫn ở đúng sản phẩm. Hiện đúng ảnh bìa và thứ tự ảnh. Khi tin ngừng bán, ngăn tạo hội thoại mới từ màn hình cũ. | CL-09, CL-12 · FR-005, FR-015 · SC-008, SC-018 |
| FE11 | P1 | Là người mua, tôi muốn xem hồ sơ người bán để biết mình đang liên hệ với ai. | 2172 → 2209. Hồ sơ trùng người đăng, quay lại đúng món đang xem. Chỉ hiển thị thông tin công khai. Hồ sơ chờ xóa không còn truy cập công khai được. | CL-06, CL-15 · FR-024, FR-026 · SC-016, SC-024 |
| FE12 | P1 | Là người mua, tôi muốn lưu và bỏ yêu thích để so sánh các món. | 9734. Món đã lưu xuất hiện một lần, bỏ lưu thì biến mất khỏi danh sách. Tài khoản bị hạn chế vẫn lưu được. Khi mất mạng, hiển thị trạng thái chờ. Sau kết nối lại, gửi đúng thứ tự và không tạo bản trùng. | CL-02, CL-08 · FR-006, FR-007, FR-016 · SC-004, SC-009 |
| FE13 | P2 | Là người mua, tôi muốn mở lại những món đã xem khi mất mạng. | 27746 là lịch sử. Trong chế độ ngoại tuyến, 29463 → 29690 mở đúng tin đã lưu và cho biết đang xem dữ liệu cũ. Trên di động, mở lại khi tắt mạng vẫn đọc được tin đã lưu. Khi đồng bộ lỗi cho thử lại. Ghi riêng khả năng ngoại tuyến của web. | CL-01, CL-10 · FR-006, FR-007 · SC-004, SC-019 |
| FE14 | P1 | Là người mua, tôi muốn nhắn người bán từ tin đăng để hỏi về đúng món đồ. | 2172 → 11567. Tên người bán và sản phẩm trong cuộc trò chuyện phải khớp với tin gốc. Cùng người mua, người bán và tin phải mở lại đúng hội thoại. Tin khác tạo hội thoại riêng. Chặn tự nhắn. Chat không giữ chỗ hoặc tạo đơn. | CL-04, CL-13 · FR-008, FR-008a · SC-001, SC-022 |
| FE15 | P3 | Là người mua, tôi muốn báo cáo tin đáng ngờ để quản trị viên xem xét. | 2242. Chọn lý do, nhập mô tả tối đa 500 ký tự và có thể chọn minh chứng. Chọn Để sau không gửi báo cáo. Chọn một trong bảy lý do R01–R07. Ảnh minh chứng không bắt buộc. Chặn tự báo cáo và gửi trùng khi đang chờ hoặc đang xem xét. | CL-14 · FR-019 · SC-023 |

## Người bán

| Mã | Ưu tiên | User Story | Màn hình và tiêu chí nghiệm thu | Đối chiếu |
|---|---|---|---|---|
| FE16 | P1 | Là người bán, tôi muốn tạo tin có ảnh, tên, giá, mô tả, danh mục và tình trạng để giới thiệu món đồ. | 2927. Mở chọn ảnh 3717, danh mục 4174 và tình trạng 4821. Đóng bảng chọn giữ thông tin đã nhập. Chọn khu vực giao dịch và 1–5 ảnh JPEG, PNG hoặc WebP, tối đa 5 MB mỗi ảnh trước khi nén. Cho đổi bìa, sửa thứ tự và mở lại nháp ngoại tuyến. Ảnh lỗi không làm mất dữ liệu. | CL-09, CL-11 · FR-002, FR-012, FR-013 · SC-007, SC-018 |
| FE17 | P2 | Là người bán, tôi muốn nhận gợi ý danh mục từ ảnh và sửa nếu AI đoán sai. | 4020 → 4122. Dùng gợi ý hoặc chọn khác tại 4174. Hủy nhận diện trở về biểu mẫu. Mặc định dùng ảnh bìa. Phân loại trên máy khi mất mạng. Mở FE30. Chỉ gửi ảnh phân tích và gợi ý mô tả trực tuyến khi được đồng ý. Từ chối vẫn nhập tay được. | CL-03, CL-09 · FR-009, FR-009a · SC-005, SC-011 |
| FE18 | P1 | Là người bán, tôi muốn xem trước để sửa sai trước khi công bố tin. | 4913. Chỉnh sửa trở về biểu mẫu. Đăng bán mở bước xác nhận 5502. Sau thành công có thể mở quản lý tin 13720. Tin hợp lệ chuyển sang ACTIVE sau khi đăng thành công, không chờ duyệt. Chặn tài khoản bị hạn chế. Thử lại không tạo bản sao. | CL-08, CL-12 · FR-003, FR-016, FR-018a · SC-009, SC-021 |
| FE19 | P1 | Là người bán, tôi muốn xem tin theo trạng thái để biết món nào còn bán. | 13720, 13958, 14196, 14434. Các thẻ lần lượt hiển thị tất cả, đang bán, đã bán và đã ẩn. Phân biệt DRAFT, ACTIVE, SOLD, HIDDEN, REMOVED và DELETED theo quy tắc vòng đời. Chỉ ACTIVE xuất hiện công khai. Không yêu cầu sáu thẻ riêng. | CL-12 · FR-003 · SC-021 |
| FE20 | P1 | Là người bán, tôi muốn sửa thông tin hoặc đánh dấu đã bán để tránh nhận thêm yêu cầu mua. | 16117 và 16771. Xác nhận tác động đúng tin. Tin đã bán chuyển sang nhóm đã bán. Chỉ chủ tin chủ động mở bán lại SOLD. Lưu từ màn hình cũ không tự khôi phục tin. | CL-04, CL-12 · FR-003, FR-015 · SC-008, SC-021 |
| FE21 | P2 | Là người bán, tôi muốn ẩn tạm hoặc xóa tin để kiểm soát nội dung công khai. | 16801 và 16918. Hủy không làm thay đổi tin. Xác nhận ẩn giữ tin trong nhóm đã ẩn, xóa loại tin khỏi danh sách. Chủ tin được mở lại HIDDEN. Chỉ Admin khôi phục REMOVED. Xóa mềm DELETED giữ lịch sử chat và báo cáo, chủ tin không thể hoàn tác. | CL-12 · FR-003, FR-018 · SC-021 |

## Người mua và người bán

| Mã | Ưu tiên | User Story | Màn hình và tiêu chí nghiệm thu | Đối chiếu |
|---|---|---|---|---|
| FE22 | P1 | Là người giao dịch, tôi muốn mở lại hội thoại và đính kèm ảnh để trao đổi tình trạng món đồ. | 11196 → 11567 → 12260. Hủy chọn ảnh quay về đúng hội thoại. Tùy chọn hội thoại mở 12607. Tin nhắn và ảnh đến không cần tải lại. Chat cũ tiếp tục với ACTIVE, SOLD, HIDDEN. REMOVED, DELETED hoặc người gửi Restricted chỉ đọc. Ẩn phía mình không xóa lịch sử bên kia. | CL-07, CL-08, CL-13 · FR-008, FR-025, FR-025a · SC-016a, SC-022 |
| FE23 | P2 | Là sinh viên, tôi muốn lọc thông báo chưa đọc để không bỏ sót cập nhật. | 17915 → 18101 → 18852. Mở đúng nội dung vừa chọn, chuyển về Tất cả hiển thị danh sách đầy đủ. Kiểm tra số chưa đọc, thông báo tin nhắn, kiểm duyệt và kết quả báo cáo trong ứng dụng. Kiểm tra Expo Push khi cấp quyền và thông báo trong ứng dụng khi từ chối. | CL-07, CL-14 · FR-024, FR-025a · SC-016a, SC-023 |

## Quản trị viên

| Mã | Ưu tiên | User Story | Màn hình và tiêu chí nghiệm thu | Đối chiếu |
|---|---|---|---|---|
| FE24 | P3 | Là quản trị viên, tôi muốn tra cứu, hạn chế và khôi phục tài khoản để xử lý vi phạm đúng mức. | 30596 → 31008 → 31334. Chọn một người mở đúng hồ sơ quản trị. Tại 34611, Admin chọn thời hạn theo loại và mức độ vi phạm, ghi lý do và thời điểm kết thúc. Không mặc định 7 ngày. Kiểm tra quyền khi đang hạn chế, hết hạn và khôi phục sớm. | CL-05, CL-08 · FR-017, FR-018a · SC-012, SC-017 |
| FE25 | P3 | Là quản trị viên, tôi muốn kiểm tra sản phẩm và danh mục để phát hiện tin phân loại sai. | 31878 → 32343. Chi tiết khớp tin đã chọn. Có thể mở quản lý danh mục 33641. Gỡ tin phải ghi lý do và thông báo chủ tin. Admin không sửa giá hoặc đánh dấu đã bán thay chủ tin. K08 cho tắt, bật lại và chỉ xóa danh mục chưa sử dụng. Danh mục mới chỉ được AI gợi ý khi có ánh xạ. | CL-05, CL-12 · FR-018, FR-020 · SC-013, SC-021 |
| FE26 | P3 | Là quản trị viên, tôi muốn xem báo cáo và đối chiếu đúng sản phẩm trước khi xử lý. | 32807 → 33229. Báo cáo P14 phải mở P14. Bắt đầu xem xét phải phản hồi. PENDING chuyển sang IN_REVIEW rồi RESOLVED hoặc REJECTED. Cả hai kết quả đều cần lý do. Thông báo đúng người gửi và bảo mật danh tính trước chủ tin. | CL-05, CL-14 · FR-019 · SC-023 |
| FE27 | P3 | Là quản trị viên, tôi muốn xem nhật ký để truy lại hoạt động quản trị. | 34200. Mở được danh sách hoạt động và quay về tổng quan. K11 chỉ đọc. Đối chiếu người thực hiện, đối tượng, thời gian và hành động. Với hạn chế, lưu lỗi, lý do, mức độ, thời hạn và thời điểm khôi phục. | CL-05, CL-08, CL-14 · FR-018a, FR-021 · SC-013, SC-017, SC-023 |

## Đối chiếu với đặc tả chính

- US01 tương ứng FE02–FE07. US02 tương ứng FE16 và FE18–FE21. US03 tương ứng FE08–FE11 và FE28–FE29.
- US04 tương ứng FE12–FE13 ở mức giao diện. US05 tương ứng FE14 và FE22. US06 tương ứng FE17 và FE30.
- US07 (FE16–FE18) về khôi phục bản nháp và US08 (FE10, FE14, FE20) về xung đột giữa hai thiết bị cần kiểm thử bổ sung.
  Không thể xác nhận lưu bền, đồng bộ, AI thật hay phân quyền từ chuyển màn hình mẫu.
- US09 gồm FE15 và FE24–FE27. FE23 nhận thông báo từ US05 và US09. FE01 cho khách truy cập US03.

## Ca cần kiểm tra lại

Ca hồi quy cho bản sinh mới theo Specification. Thử lại ở D11, mở Báo cáo từ K02, bắt đầu xem xét ở K07 và xác minh báo cáo P14 mở đúng P14. Chỉ kết luận sau khi chạy thử.

## F07-AI · Bổ sung vào US3 và US6

| Mã | Ưu tiên | User Story | Điều kiện nghiệm thu | Truy vết |
|---|---|---|---|---|
| FE28 | P1 | Là người mua, tôi muốn hỏi trợ lý bằng tiếng Việt để tìm món phù hợp ngân sách. | Hiện đang xử lý, thẻ tin thật có lý do và liên kết, hỏi tiếp, làm mới phiên. Không hiện tin đã bán. Giữ câu hỏi khi lỗi. | US3 · FR-009b/c/e/f · SC-010, SC-AI-01–05, 08–12 |
| FE29 | P2 | Là người mua, tôi muốn so sánh theo nhu cầu để quyết định nên liên hệ ai. | Thêm/bỏ 2–3 tin, xem bảng tiêu chí, nhận xét và thông tin thiếu, cập nhật trạng thái, mở đúng tin. | US3 · FR-009d/f · SC-AI-02–06 |
| FE30 | P2 | Là người bán, tôi muốn soạn tiêu đề và mô tả từ ảnh nhanh hơn. | Chọn ảnh, xác nhận, xem trước, chọn từng trường hoặc tất cả, sửa, hủy. Không ghi đè hay mất nháp khi lỗi. | US6 · FR-009a/f · SC-011, SC-AI-07/12 |
