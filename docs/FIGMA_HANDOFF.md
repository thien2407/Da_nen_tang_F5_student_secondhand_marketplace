# Chợ Sinh Viên · Bàn giao chỉnh sửa Figma trước khi cập nhật FE

Ngày 12/12/2026 · [All Screens & Prototype](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=25-15) · [Yêu cầu](../specs/001-student-marketplace/spec.md) · [30 User Stories FE](../specs/001-student-marketplace/user-stories-fe.md)

Ưu tiên sửa những điểm sai quy tắc trước, sau đó bổ sung trạng thái và kiểm tra các đường chuyển màn. 135 frame được dẫn bên dưới gồm cả frame tham chiếu và đích chuyển màn. Không phải cả 135 frame đều cần sửa.

**Cách đọc** — Bấm mã màn để mở Figma. Mở từng danh sách chi tiết để tìm tọa độ trên canvas và lớp chữ. X, Y là góc trái trên của frame trên trang, y là khoảng cách từ đầu frame tới lớp, có thể vượt vùng nhìn thấy khi phải cuộn. Tọa độ làm tròn theo đơn vị Figma. Khi lớp thuộc instance, kiểm tra component gốc và các override trước khi sửa hàng loạt.

**Phạm vi kiểm tra** — Đã đọc cấu trúc, nội dung lớp chữ và các liên kết prototype liên quan. Chưa chạy tương tác trên thiết bị. “Bổ sung” là đề xuất cho luồng đã chốt, không khẳng định toàn bộ file thiếu thiết kế tương tự.

| Nhóm | Việc cần làm |
|---|---|
| 01–07 · Sửa | Giới hạn ảnh, hạn chế theo lỗi, chat, xóa tài khoản, báo cáo và trạng thái tin |
| 08–11 · Bổ sung | Tìm kiếm AI, đồng ý gửi ảnh, địa điểm, thông báo |
| 12–13 · Dùng lại | Kiểm tra biến thể hiện có trước khi vẽ thêm |
| 14–16 · Kiểm tra FE | Bốn liên kết Figma đã đúng. Kiểm tra phía FE sau khi chốt thiết kế |

## 01 · Hình ảnh khi đăng và sửa tin

**Sửa** · FE16 · FE20 · CL-09 · SC-018

[D01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2927) · [D02](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5393) · [D03](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3717) · [D03d](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3883) · [D02d](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5429) · [DEntry](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5544) · [G05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16117)

**Vị trí** — D01 • Hình ảnh sản phẩm (y 264 và 386), D02 • dòng giới hạn, D03 • bộ đếm đầu màn (y 116), G05 • mô tả dưới Quản lý ảnh (y 310).

**Bàn giao** — Thay 1–6 bằng 1–5 và bộ đếm n/5. Ở D03d vẽ đúng 5 ảnh, khóa Thêm ảnh tại 5/5. Hai thông báo “Đã đủ 6 ảnh” phải thành “Đã đủ 5 ảnh”. D03g cần phân biệt sai định dạng và vượt 5 MB trước nén. Giữ bộ chọn ảnh bìa và sắp xếp.

Phạm vi thay đổi gồm 25 frame nhóm D và 5 frame nhóm G. Không áp giới hạn ảnh sản phẩm cho minh chứng báo cáo hoặc ảnh trong chat.

<details><summary>Vị trí chi tiết · 30 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [D01 – Empty Form](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2927) | 284, 11692 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2945) · [0/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2950) |
| [D01a – Image Added](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2984) | 2100, 12616 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3002) · [4/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3010) |
| [D01b – AI Suggestion Available](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3047) | 738, 13540 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3065) · [4/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3073) |
| [D01c – AI Category Confirmed](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3111) | 3916, 13540 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3129) · [4/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3137) |
| [D01d – Manual Category Selected](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3174) | 1646, 14464 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3192) · [4/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3200) |
| [D01e – Form Filled](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3237) | 4370, 14464 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3255) · [4/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3263) |
| [D01f – Missing Required Fields](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3300) | 2100, 15388 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 380](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3323) · [0/6 ảnh · y 502](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3328) |
| [D01g – Invalid Price](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3362) | 4824, 15388 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3380) · [4/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3388) |
| [D01h – Image Error](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3425) | 1646, 16312 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3443) · [0/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3448) |
| [D01m – Cover Updated](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3487) | 738, 12616 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3505) · [4/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3513) |
| [D01n – Order Updated](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3550) | 5278, 12616 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3568) · [4/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3576) |
| [D01o – Photo Removed](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3613) | 3008, 13540 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 264](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3631) · [3/6 ảnh · y 386](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3639) |
| [D03 – Manage Images](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3717) | 3008, 11692 | [4/6 hình ảnh · y 116](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3728) |
| [D03a – Cover Changed](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3756) | 4370, 13540 | [4/6 hình ảnh · y 116](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3767) |
| [D03b – Images Reordered](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3800) | 2100, 14464 | [4/6 hình ảnh · y 116](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3811) |
| [D03c – Image Deleted](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3844) | 4824, 14464 | [3/6 hình ảnh · y 116](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3855) |
| [D03d – Maximum Images](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3883) | 2554, 15388 | [6/6 hình ảnh · y 116](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3894) |
| [D03e – No Images](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3933) | 5278, 15388 | [0/6 hình ảnh · y 116](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3944) |
| [D03f – Image Processing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3954) | 2100, 16312 | [2/6 hình ảnh · y 116](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3965) |
| [D03g – Invalid Image](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3987) | 1192, 12616 | [2/6 hình ảnh · y 116](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-3998) |
| [D01j – Restore Draft](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5233) | 5278, 11692 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 362](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5256) · [4/6 ảnh · y 484](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5264) |
| [D01k – Offline Draft](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5301) | 4824, 12616 | [Thêm từ 1 đến 6 ảnh để người mua xem rõ sản phẩm. · y 362](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5324) · [4/6 ảnh · y 484](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5332) |
| [D02 – Image Source](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5393) | 18288, 7084 | [Tối đa 6 ảnh cho mỗi sản phẩm. · y 84](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5400) |
| [D02d – Image Limit Reached](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5429) | 20008, 7084 | [Đã đủ 6 ảnh · y 16](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5431) |
| [DEntry – Prototype Flows](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5544) | 284, 12616 | [Đã đủ 6 ảnh · y 674](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5582) |
| [G05 – Edit Listing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16117) | 2100, 25372 | [Cần có 1–6 ảnh. Ảnh đầu tiên là ảnh bìa. · y 310](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16151) |
| [G05r – Edit Hidden Listing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16162) | 3884, 26296 | [Cần có 1–6 ảnh. Ảnh đầu tiên là ảnh bìa. · y 310](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16196) |
| [G05k – Validation Error](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16207) | 2944, 27220 | [Cần có 1–6 ảnh. Ảnh đầu tiên là ảnh bìa. · y 396](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16246) |
| [G05o – Save Failed](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17570) | 284, 29068 | [Cần có 1–6 ảnh. Ảnh đầu tiên là ảnh bìa. · y 396](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17609) |
| [G05q – Offline Editing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17620) | 2522, 29068 | [Cần có 1–6 ảnh. Ảnh đầu tiên là ảnh bìa. · y 396](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17659) |

</details>

## 02 · Hạn chế tài khoản theo lỗi

**Sửa** · FE24 · FE27 · CL-08 · SC-017

[K-O07](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34611) · [K-O08](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34623) · [K-O09](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34629) · [K02](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31008) · [K02a](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31089) · [K02b](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31138)

**Vị trí** — K-O07 • lý do mẫu (y 141), thời hạn (y 197). K-O08 • tóm tắt (y 53). K02/K03 • chip trạng thái, menu và nút hành động.

**Bàn giao** — Dùng “Hạn chế” thay “Tạm khóa”. Cho chọn loại lỗi, mức độ, nhập lý do và hạn kết thúc. Nút Tiếp tục chỉ bật khi hợp lệ. Màn xác nhận dùng đúng dữ liệu đã chọn. Thêm hạn kết thúc và khôi phục sớm ở hồ sơ, ghi căn cứ trong K11. Không đổi bộ lọc “7 ngày qua” của dashboard.

K-O10 vô hiệu hóa tài khoản và I12 xóa tài khoản là các luồng khác. Không dùng K-O10 để thay thế Restricted.

<details><summary>Vị trí chi tiết · 24 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [K-O07 – Suspend Account](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34611) | 20462, 14133 | [Tạm khóa tài khoản · y 40](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34615) · [Lý do mẫu · Vi phạm quy định cộng đồng · y 141](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34618) · [Thời hạn mẫu · 7 ngày · y 197](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34620) |
| [K-O08 – Confirm Suspension](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34623) | 20916, 14133 | [Xác nhận tạm khóa tài khoản? · y 16](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34625) · [Nguyễn Minh Anh · 7 ngày · Vi phạm quy định cộng đồng. · y 53](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34626) · Xác nhận tạm khóa · y 117 |
| [K-O09 – Restore Account](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34629) | 16926, 14683 | [Mở khóa tài khoản này? · y 16](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34631) · Xác nhận mở khóa · y 117 |
| [K02 – User Management](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31008) | 738, 43240 | [Tạm khóa · y 345](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31032) · [Tạm khóa · y 951](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31074) |
| [K02a – User Management / Kết quả tìm kiếm](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31089) | 738, 45088 | [Tạm khóa · y 345](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31113) · [Tạm khóa · y 585](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31131) |
| [K02b – User Management / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31138) | 3462, 46012 | [Tạm khóa · y 345](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31162) |
| [K02c – User Management / Tạm khóa](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31203) | 4824, 46936 | [Tạm khóa · y 133](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31213) · [Tạm khóa · y 345](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31227) · [Tạm khóa · y 463](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31237) |
| [K02d – User Management / Vô hiệu hóa](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31244) | 5278, 47860 | [Tạm khóa · y 345](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31268) |
| [K02r – User Management / Bị hạn chế](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31285) | 5278, 48784 | [Tạm khóa · y 345](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31309) · [Tạm khóa · y 463](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31319) |
| [K03 – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31334) | 1192, 43240 | Tạm khóa tài khoản · y 502 |
| [K03a – User Detail / Tạm khóa](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31386) | 1192, 45088 | [Mô phỏng: đã tạm khóa tài khoản · y 133](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31398) · [Tạm khóa · y 252](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31406) · Mở khóa tài khoản · y 584 |
| [K03c – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31469) | 5278, 46936 | Tạm khóa tài khoản · y 502 |
| [K03d – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31521) | 284, 48784 | Tạm khóa tài khoản · y 502 |
| [K03e – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31561) | 284, 49708 | Tạm khóa tài khoản · y 502 |
| [K03k – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31606) | 738, 44164 | Tạm khóa tài khoản · y 562 |
| [K03u2 – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31660) | 4824, 45088 | Tạm khóa tài khoản · y 420 |
| [K03u3 – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31687) | 2100, 46936 | Tạm khóa tài khoản · y 420 |
| [K03u4 – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31714) | 3008, 47860 | Tạm khóa tài khoản · y 420 |
| [K03u5 – User Detail / Tạm khóa](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31741) | 3462, 48784 | [Tạm khóa · y 192](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31759) · Mở khóa tài khoản · y 442 |
| [K03warning – User Detail / Hoạt động](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31824) | 3916, 44164 | Tạm khóa tài khoản · y 562 |
| [K03loading – Đang tạm khóa tài khoản → K03a](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34236) | 4824, 43240 | [Đang tạm khóa tài khoản · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34244) · [Đang tạm khóa tài khoản · y 133](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34248) |
| [K03restore – Đang mở khóa tài khoản → K03k](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34252) | 3916, 45088 | [Đang mở khóa tài khoản · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34260) · [Đang mở khóa tài khoản · y 133](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34264) |
| [K-O05 – User Options](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34592) | 19586, 14133 | Tạm khóa tài khoản · y 181 |
| [K11 – Audit Log](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34200) | 3916, 43240 | [Lịch sử thao tác · y 119](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34211) · [Dữ liệu mẫu · Nhật ký chỉ đọc. · y 165](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34212) · [Khôi phục tài khoản · y 212](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34216) |

</details>

## 03 · Quyền gửi trong hội thoại cũ

**Sửa** · FE14 · FE22 · CL-08, CL-13 · BR-07

[F02p](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12792) · [F02o](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12745) · [F02](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-11567) · [F02r](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12834)

**Vị trí** — F02p • dòng “Sản phẩm đã bị ẩn” (y 166) và thanh “Cuộc trò chuyện chỉ đọc” (y 767). F02o • thẻ Laptop nhưng lời thoại nói về bàn phím.

**Bàn giao** — Tách HIDDEN do chủ tin tự ẩn (vẫn gửi được trong chat cũ) khỏi REMOVED và DELETED (chỉ đọc). SOLD vẫn cho gửi. Restricted chỉ đọc, trình bày căn cứ và hạn kết thúc riêng với chặn cá nhân. Sửa lời thoại mẫu F02o cho khớp sản phẩm.

<details><summary>Vị trí chi tiết · 4 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [F02p – Product Unavailable](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12792) | 4370, 21428 | [Sản phẩm đã bị ẩn · y 166](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12814) · [Bạn có thể xem lại lịch sử cuộc trò chuyện. · y 260](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12819) · [Cuộc trò chuyện chỉ đọc · y 767](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12831) |
| [F02o – Product Sold](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12745) | 4370, 20504 | [Đã bán · y 178](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12771) · [Sản phẩm đã bán · y 228](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12775) · Mình ghé xem bàn phím vào chiều mai được không? · y 346 |
| [F02 – Chat Detail](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-11567) | 738, 20504 | [Đang bán · y 178](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-11593) · [Nhập tin nhắn… · y 767](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-11605) |
| [F02r – Conversation Blocked](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12834) | 3008, 22352 | [Đang bán · y 178](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12860) · [Cuộc trò chuyện chỉ đọc · y 767](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12878) |

</details>

## 04 · Ẩn hội thoại thay cho xóa

**Sửa** · FE22 · CL-13 · SC-022

[F05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12607) · [F-O09](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13639) · [F-O12](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13660) · [F01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-11196)

**Vị trí** — F05 • tùy chọn cuối y 678, hộp xác nhận và thông báo sau thao tác.

**Bàn giao** — Đổi thành “Ẩn cuộc trò chuyện”, “Chỉ ẩn khỏi danh sách của bạn”, nút “Ẩn” và “Đã ẩn cuộc trò chuyện”. Minh họa phía còn lại vẫn đọc được lịch sử.

<details><summary>Vị trí chi tiết · 4 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [F05 – Conversation Options](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12607) | 2100, 20504 | [Đang bán · y 270](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12634) · [Tắt thông báo · y 326](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12637) · [Báo cáo người dùng · y 514](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-12650) |
| [F-O09 – Confirm Delete](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13639) | 19586, 9992 | [Xóa cuộc trò chuyện? · y 26](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13642) · Xóa cuộc trò chuyện · y 112 |
| [F-O12 – Conversation Deleted](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13660) | 20852, 9992 | Đã xóa cuộc trò chuyện. · y 30 |
| [F01 – Messages List](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-11196) | 284, 20504 | Đang bán · y 196 · [Tai nghe Bluetooth · y 504](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-11241) · [Chiều mai gặp ở cổng VKU nha. · y 743](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-11262) |

</details>

## 05 · Xóa tài khoản và khôi phục trong 30 ngày

**Sửa** · FE07 · FE03 · CL-15 · BR-09

[I12](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28500) · [I12c](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28574) · [I12d](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28600) · [I-O20](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28626) · [I12g](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28647) · [I12h](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28664)

**Vị trí** — I12 • Dữ liệu bị ảnh hưởng và checkbox y 574. I-O20 • lời cảnh báo. I12g • mô tả y 160. A05 • sau khi xác thực tài khoản chờ xóa.

**Bàn giao** — Giữ I12c và I12d để nhập mật khẩu và báo lỗi. Nêu rõ mất nháp ngay, ngừng hiển thị tin và mốc khôi phục. I12g hiển thị ngày giờ hết hạn. Thêm trạng thái đăng nhập chờ xóa với nút Khôi phục và màn thành công. Chỉ dùng I12h khi đã hết hạn.

<details><summary>Vị trí chi tiết · 7 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [I12 – Delete Account Introduction](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28500) | 4792, 34428 | [Xóa tài khoản · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28508) · [Bạn muốn xóa tài khoản? · y 128](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28516) · [Tin đăng, yêu thích và lịch sử xem · y 298](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28521) |
| [I12c – Reauthentication](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28574) | 2068, 37200 | [Xác thực lại tài khoản · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28582) · [Xác thực trước khi gửi yêu cầu · y 128](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28590) · [Dùng dữ liệu mẫu để kiểm tra bước xác thực. · y 160](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28591) |
| [I12d – Invalid Reauthentication](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28600) | 1192, 38124 | [Xác thực lại tài khoản · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28608) · [Xác thực chưa thành công · y 128](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28616) · [Thông tin xác thực mẫu chưa hợp lệ. · y 160](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28617) |
| [I-O20 – Final Delete Confirmation](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28626) | 20398, 12417 | [Xác nhận xóa tài khoản? · y 28](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28629) · [Khi yêu cầu được thực hiện theo chính sách, bạn sẽ mất  · y 72](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28632) · Xóa tài khoản · y 130 |
| [I12g – Deletion Request Accepted](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28647) | 3462, 39048 | [Xóa tài khoản · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28653) · [Đã tiếp nhận yêu cầu · y 128](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28661) · [Tình huống mẫu trong Figma. Tài khoản sẽ được xử lý the · y 160](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28662) |
| [I12h – Account Deleted](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28664) | 5278, 39048 | [Xóa tài khoản · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28670) · [Tài khoản đã được xóa · y 128](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28678) · [Tình huống mẫu sau khi hệ thống xác nhận việc xóa đã ho · y 160](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-28679) |
| [A05_Login_Default](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-75) | 738, 2464 | Chưa có tài khoản? Đăng ký ngay · y 594 |

</details>

## 06 · Lý do và kết quả báo cáo

**Sửa** · FE15 · FE26 · CL-14 · BR-08

[C05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2242) · [C06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2300) · [K06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32807) · [K07](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33229) · [K07a](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33267) · [K07c](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33521)

**Vị trí** — C05 • bảy lựa chọn y 366–750. K06 • trạng thái kết quả. K07d–g • ô ghi chú xử lý và xem trước thông báo.

**Bàn giao** — Danh sách hiện có “Thông tin gây hiểu nhầm” nhưng thiếu “Giá không chính xác”. Đồng bộ R01–R07, giữ ảnh tùy chọn và giới hạn 500 ký tự. Phân biệt PENDING, IN_REVIEW, RESOLVED, REJECTED. Thêm lỗi thiếu lý do khi xử lý hoặc bác bỏ. Tách nội dung nội bộ khỏi thông báo công khai.

<details><summary>Vị trí chi tiết · 12 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [C05 – Report Product](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2242) | 1646, 7748 | Báo cáo sản phẩm · y 58 · [Bạn đã báo cáo sản phẩm này · y 1352](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2252) · [Báo cáo đang được xem xét. Bạn không cần gửi lại. · y 1384](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2253) |
| [C06 – Sold Product](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2300) | 2100, 7748 | Khu vực · y 938 · Trường học · y 982 |
| [K06 – Report Management](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32807) | 2554, 43240 | [Quản lý báo cáo · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32813) · [5 chờ xử lý · 3 đang xem xét · 8 đã xử lý · 2 không vi  · y 157](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32818) · Tìm mã báo cáo hoặc tên tin đăng · y 219 |
| [K07 – Report Detail / Chờ xử lý](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33229) | 3008, 43240 | [Chi tiết báo cáo · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33237) · [R001 · Tin đăng mẫu P14 · y 134](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33241) · [Thông tin sai lệch · 11/12/2026 · y 169](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33242) |
| [K07a – Report Detail / Đang xem xét](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33267) | 3008, 45088 | [Chi tiết báo cáo · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33275) · [R001 · Tin đăng mẫu P14 · y 134](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33279) · [Thông tin sai lệch · 11/12/2026 · y 169](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33280) |
| [K07c – Resolution Options](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33521) | 3008, 46936 | [Xử lý báo cáo · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33529) · [Chọn kết quả xử lý · y 119](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33532) · [R001 · Tin đăng mẫu P14 · y 165](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33533) |
| [K07d – Resolution Note / Không xác định vi phạm](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33561) | 3916, 47860 | [Ghi chú xử lý · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33569) · [R001 · Tin đăng mẫu P14 · y 165](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33573) · [Ghi chú nội bộ · y 211](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33575) |
| [K07e – Resolution Note / Gửi cảnh báo](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33581) | 4370, 48784 | Xem frame |
| [K07f – Resolution Note / Ẩn tin đăng](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33601) | 4370, 49708 | Xem frame |
| [K07g – Resolution Note / Gỡ bỏ tin đăng](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33621) | 4824, 44164 | [Ghi chú xử lý · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33629) · [R001 · Tin đăng mẫu P14 · y 165](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33633) · [Ghi chú nội bộ · y 211](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33635) |
| [K-O20 – Confirm Report Resolution](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34722) | 17380, 15233 | [Xác nhận kết quả xử lý? · y 16](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34724) · [Quyết định xử lý báo cáo mẫu. · y 53](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34725) · Xác nhận xử lý · y 97 |
| [K-O20d – Confirm Dismissal](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34847) | 20302, 16157 | [Xác nhận không xác định vi phạm? · y 16](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34849) · [Tin đăng giữ nguyên trạng thái hiển thị. Kết quả đánh g · y 82](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34850) · Xác nhận kết quả · y 146 |

</details>

## 07 · Trạng thái tin và quyền khôi phục

**Sửa** · FE19–21 · FE25 · CL-12 · SC-021

[G08d](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16831) · [G08r](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16861) · [G01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13720) · [G03](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-14196) · [G04](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-14434) · [K05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32343)

**Vị trí** — G08d và G08r • thẻ sản phẩm trước xác nhận đều đang ghi “Đang bán”. K05 • hai thao tác Ẩn và Gỡ.

**Bàn giao** — Trước khi xác nhận, G08d ghi “Đã ẩn”, G08r ghi “Đã bán”. Không cần vẽ lại nút đăng bán lại. Tách HIDDEN của người bán khỏi REMOVED của Admin. Nếu giữ hai nút kiểm duyệt, không gán hành động Admin thành HIDDEN. Thêm lý do và khóa tự khôi phục trên thẻ tin bị gỡ.

<details><summary>Vị trí chi tiết · 13 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [G08d – Restore Listing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16831) | 4760, 28144 | Đang bán · y 159 · [Tin sẽ xuất hiện công khai trở lại và người mua có thể  · y 193](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16855) |
| [G08r – Relist Sold Listing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16861) | 3884, 29068 | Đang bán · y 159 · [Xác nhận bạn vẫn còn sản phẩm để chuyển tin về trạng th · y 193](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16885) |
| [G01 – My Listings](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13720) | 284, 25372 | [Đang bán · y 192](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13743) · [Đã bán · y 192](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-13746) · Đang bán · y 321 |
| [G03 – Sold Listings](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-14196) | 1192, 25372 | [Đang bán · y 192](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-14219) · [Đã bán · y 192](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-14222) · Đang bán · y 321 |
| [G04 – Hidden Listings](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-14434) | 1646, 25372 | [Đang bán · y 192](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-14457) · [Đã bán · y 192](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-14460) · Đang bán · y 321 |
| [K05 – Product Moderation / Đang bán](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32343) | 2100, 43240 | [Đang bán · y 133](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32355) · [Lịch sử kiểm duyệt · y 767](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32375) |
| [K05b – Product Moderation / Bị Admin ẩn](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32422) | 4824, 46012 | Xem frame |
| [K05c – Product Moderation / Đã gỡ bỏ](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32456) | 738, 47860 | Xem frame |
| [K05owner – Product Moderation / Người bán đã ẩn](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32522) | 1192, 49708 | Xem frame |
| [K-O14 – Hide Product](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34672) | 19132, 14683 | [Tin đăng sẽ ngừng hiển thị công khai sau khi thao tác t · y 77](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34677) · [Lý do mẫu · Thông tin sai lệch · y 141](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34679) · Xác nhận ẩn tin · y 197 |
| [K-O15 – Remove Product](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34682) | 19586, 14683 | [Lý do mẫu · Nội dung không phù hợp · y 117](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34687) · Xác nhận gỡ bỏ · y 173 |
| [K-O16 – Restore Product](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34690) | 20008, 14683 | [Khôi phục quyền hiển thị? · y 16](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-34692) · Xác nhận khôi phục · y 117 |
| [G09 – Delete Listing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16918) | 3430, 25372 | Đang bán · y 159 · [Tin sẽ bị gỡ và không thể khôi phục trong danh sách quả · y 193](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16942) |

</details>

## 08 · Tìm kiếm và tư vấn AI

**Bổ sung** · FE09 · CL-03, CL-11 · SC-010, SC-020

[B04](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1790) · [B05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1805) · [B06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1860) · [B-O05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1941)

**Vị trí** — B04 • ô tìm kiếm y 134 và khu vực gợi ý. B05 • đầu danh sách kết quả. B06 • trường Khu vực y 1522 và Trường học y 1642 đã có.

**Bàn giao** — Thêm lối vào “Hỏi AI”, trạng thái chờ, thẻ tin có giá và lý do gợi ý, không tìm thấy và lỗi dịch vụ. Cho quay lại tìm thủ công mà giữ bộ lọc. Không tạo bộ lọc trường và khu vực thứ hai.

<details><summary>Vị trí chi tiết · 4 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [B04 – Search](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1790) | 1646, 5484 | Tìm kiếm sản phẩm… · y 134 · Gợi ý cho bạn · y 550 · Tai nghe · y 680 |
| [B05 – Search Results](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1805) | 2100, 5484 | Xem frame |
| [B06 – Filter / B-O01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1860) | 17380, 4312 | [Khu vực · y 1522](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1904) · Tất cả khu vực · y 1584 · [Trường học · y 1642](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1906) |
| [B-O05 – Region Picker](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1941) | 19196, 4312 | [Chọn khu vực · y 350](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1946) · Tất cả khu vực · y 428 · Khu vực khác · y 812 |

</details>

## 09 · Đồng ý gửi ảnh và duyệt mô tả AI

**Bổ sung** · FE16 · FE17 · FE20 · CL-03, CL-09 · SC-011

[D01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2927) · [D04](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4020) · [D04d](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4084) · [D05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4122) · [D06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4174) · [G05i](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16572)

**Vị trí** — D01 • khối AI y 434–508. D04 • trạng thái đang xử lý. D05 • kết quả y 489–764. G05i/j • khi sửa tin.

**Bàn giao** — Phân biệt phân loại trên máy với phân tích trực tuyến. Thêm hộp xác nhận gửi đúng ảnh bìa cho Gemini, lựa chọn từ chối, xem và sửa gợi ý mô tả. Dùng lại màn chọn danh mục thủ công khi lỗi.

<details><summary>Vị trí chi tiết · 7 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [D01 – Empty Form](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2927) | 284, 11692 | Lưu nháp · y 62 · [AI hỗ trợ chọn danh mục · y 434](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2954) · [Thêm ảnh sản phẩm để AI gợi ý danh mục phù hợp. · y 466](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2955) |
| [D04 – AI Analyzing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4020) | 738, 11692 | AI đang phân tích hình ảnh… · y 464 |
| [D04d – AI Model Unavailable](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4084) | 2554, 14464 | [AI chưa sẵn sàng · y 428](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4098) · Thử lại · y 706 |
| [D05 – AI Recognition Result](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4122) | 4370, 11692 | AI gợi ý · Hãy xác nhận trước khi đăng. · y 557 |
| [D06 – Select Category](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4174) | 1192, 11692 | Xác nhận · y 658 |
| [G05i – AI Analyzing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16572) | 3430, 29068 | Xem frame |
| [G05j – AI Category Suggestion](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16596) | 5214, 29068 | [Gợi ý danh mục · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-16600) · Danh mục AI đề xuất · y 440 · Bạn cần xác nhận trước khi lưu thay đổi. · y 508 |

</details>

## 10 · Trường học và khu vực giao dịch

**Bổ sung** · FE05 · FE09 · FE16 · CL-11 · SC-020

[I03](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-27167) · [I-O07](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29321) · [I-O08](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29348) · [D01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2927) · [B-O05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1941) · [B06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1860)

**Vị trí** — I03 • hai bộ chọn trường và khu vực. D01 • Khu vực giao dịch y 1253. B-O • chọn khu vực.

**Bàn giao** — Hồ sơ đang có lựa chọn cấp tỉnh/thành, tìm kiếm dùng lựa chọn theo khu vực Đà Nẵng. Thống nhất cách chọn khu vực giao dịch giữa D01 và tìm kiếm. Cho chọn riêng từng tin, không suy ra từ trường.

<details><summary>Vị trí chi tiết · 6 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [I03 – Edit Profile](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-27167) | 1192, 34428 | Chỉ đọc · Đã xác minh email · y 520 · Chọn trường học · y 776 · Khu vực · y 948 |
| [I-O07 – School Selection](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29321) | 20820, 12417 | [Chọn trường học · y 40](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29325) · Tìm trường học · y 128 |
| [I-O08 – Location Selection](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29348) | 16926, 13341 | [Chọn khu vực · y 40](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29352) · [Chọn khu vực giao dịch của bạn. · y 84](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29355) · [Khu vực khác · y 349](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29367) |
| [D01 – Empty Form](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2927) | 284, 11692 | Lưu nháp · y 62 · [AI hỗ trợ chọn danh mục · y 434](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2954) · [Thêm ảnh sản phẩm để AI gợi ý danh mục phù hợp. · y 466](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2955) |
| [B-O05 – Region Picker](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1941) | 19196, 4312 | [Chọn khu vực · y 350](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1946) · Tất cả khu vực · y 428 · Khu vực khác · y 812 |
| [B06 – Filter / B-O01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1860) | 17380, 4312 | [Khu vực · y 1522](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1904) · Tất cả khu vực · y 1584 · [Trường học · y 1642](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1906) |

</details>

## 11 · Thông báo theo kết quả kiểm duyệt

**Bổ sung** · FE23 · FE26 · CL-07, CL-08, CL-14

[H01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17915) · [H02](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18101) · [H03](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18852) · [H03m](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18677) · [H03c](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18728) · [H03a](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18829)

**Vị trí** — H01/H02 • thẻ thông báo và chip chưa đọc. H03 • phần nội dung và nút đến đối tượng.

**Bàn giao** — Bổ sung ví dụ tin bị gỡ cho chủ tin, kết quả xử lý hoặc bác bỏ cho người gửi báo cáo, hạn chế và khôi phục tài khoản. Hiển thị lý do phù hợp từng người, không tiết lộ danh tính người báo cáo cho chủ tin.

<details><summary>Vị trí chi tiết · 7 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [H01 – Notifications](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17915) | 284, 30484 | [Thông báo · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17925) · [Bạn có 4 thông báo chưa đọc. · y 137](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17932) · [Tai nghe Bluetooth giảm từ 220.000đ còn 180.000đ. · y 526](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-17982) |
| [H02 – Unread Notifications](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18101) | 738, 30484 | [Thông báo · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18111) · [Bạn có 4 thông báo chưa đọc. · y 137](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18118) · [Tai nghe Bluetooth giảm từ 220.000đ còn 180.000đ. · y 526](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18168) |
| [H03 – System Safety](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18852) | 1646, 30484 | [Chi tiết thông báo · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18862) |
| [H03m – Message Notification](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18677) | 284, 31408 | [Chi tiết thông báo · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18687) |
| [H03c – Listing Published](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18728) | 284, 32332 | [Chi tiết thông báo · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18738) |
| [H03a – Account Security](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18829) | 284, 33256 | [Chi tiết thông báo · y 59](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18839) · [Mật khẩu tài khoản Chợ Sinh Viên của bạn đã được cập nh · y 232](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-18851) |
| [K07a – Report Detail / Đang xem xét](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33267) | 3008, 45088 | [Chi tiết báo cáo · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33275) · [R001 · Tin đăng mẫu P14 · y 134](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33279) · [Thông tin sai lệch · 11/12/2026 · y 169](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33280) |

</details>

## 12 · Nháp và hàng đợi ngoại tuyến

**Dùng lại** · FE12 · FE13 · FE16 · SC-004, SC-007, SC-009

[D01j](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5233) · [D01k](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5301) · [J05e](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29969) · [J05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29725) · [J-O01](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-30470) · [J06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-30023)

**Vị trí** — D01j/k, J05e và J-O01 đã có khung mẫu.

**Bàn giao** — Nối Lưu nháp → danh sách nháp → mở lại, kiểm tra ảnh bìa và thứ tự. Ở yêu thích thể hiện chờ, lỗi, thử lại. Đóng và mở lại chỉ có thể kiểm chứng bằng ứng dụng thật.

<details><summary>Vị trí chi tiết · 9 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [D01j – Restore Draft](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5233) | 5278, 11692 | Lưu nháp · y 62 · [Ảnh bìa · y 440](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5260) · [AI sẽ phân tích hình ảnh và đề xuất danh mục. · y 620](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5272) |
| [D01k – Offline Draft](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5301) | 4824, 12616 | Lưu nháp · y 62 · [Ảnh bìa · y 440](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5328) · [AI sẽ phân tích hình ảnh và đề xuất danh mục. · y 620](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5340) |
| [J05e – Local Drafts](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29969) | 4824, 41144 | Xem frame |
| [J05 – Pending Sync Offline](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29725) | 2100, 41144 | [Tai nghe Bluetooth · y 1125](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29828) |
| [J-O01 – Queue Item Detail](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-30470) | 20756, 13341 | [Thao tác thuộc tài khoản hiện tại. · y 142](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-30479) · Thử lại · y 184 |
| [J06 – Sync in Progress](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-30023) | 2554, 41144 | Xem frame |
| [E01 – Favorites List](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-9734) | 284, 17484 | Đang bán · y 271 · Đã bán · y 271 · [Đã bán · y 1296](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-9786) |
| [J01 – Offline Home](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29463) | 284, 41144 | [Tai nghe Bluetooth · y 937](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29530) |
| [J04 – Offline Product Detail](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-29690) | 1646, 41144 | Xem frame |

</details>

## 13 · Khách, email và xem tin

**Dùng lại** · FE01–04 · FE06 · FE08 · FE10–11 · CL-06, CL-12, CL-15

[A05](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-75) · [A06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-89) · [A08](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-121) · [A07](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-107) · [A09](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-135) · [I04](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-27525)

**Vị trí** — A05/A08 • đăng nhập, kiểm tra email. B01–B03 và C01–C03 • danh mục, ảnh, hồ sơ.

**Bàn giao** — Dùng email thông thường trong ít nhất một mẫu đăng ký. Kiểm tra đường khách → yêu cầu đăng nhập khi ghi dữ liệu, trạng thái liên kết hết hạn, tin ngừng bán và hồ sơ không còn công khai. Chưa có bằng chứng cần vẽ lại cả nhóm.

<details><summary>Vị trí chi tiết · 13 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [A05_Login_Default](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-75) | 738, 2464 | Chưa có tài khoản? Đăng ký ngay · y 594 |
| [A06_Register_Default](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-89) | 1192, 2464 | Tạo tài khoản · y 148 · Xác nhận mật khẩu * · y 724 · Đã có tài khoản? Đăng nhập · y 1034 |
| [A08_EmailVerification_Default](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-121) | 2100, 2464 | Xác thực email của bạn · y 276 · Chúng tôi đã gửi liên kết xác thực đến địa chỉ email củ · y 324 |
| [A07_ForgotPassword_Default](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-107) | 1646, 2464 | Khôi phục mật khẩu · y 58 · Gửi liên kết khôi phục · y 478 |
| [A09_ResetPassword_Default](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-135) | 2554, 2464 | Tạo mật khẩu mới để bảo vệ tài khoản của bạn. · y 192 · Xác nhận mật khẩu mới * · y 616 |
| [I04 – Change Password](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-27525) | 1646, 34428 | [Bảo vệ tài khoản của bạn · y 128](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-27541) · Xác nhận mật khẩu mới · y 462 |
| [B01 – Home](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1683) | 284, 5484 | [Đà Nẵng · Khu vực của bạn · y 148](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1693) |
| [B02 – All Categories](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1734) | 738, 5484 | Xem frame |
| [B03 – Category Products](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-1757) | 1192, 5484 | Xem frame |
| [C01 – Product Detail](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2172) | 284, 7748 | Đang bán · y 752 · Khu vực · y 938 · Trường học · y 982 |
| [C02 – Product Image Gallery](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2192) | 738, 7748 | Xem frame |
| [C03 – Seller Profile](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2209) | 1192, 7748 | [3 đang bán · 0 đã bán · y 404](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2224) · Đang bán · y 526 · Đã bán · y 526 |
| [C07 – Unavailable Product](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-2320) | 2554, 7748 | Xem frame |

</details>

## 14 · D11 • Thử lại

**Kiểm tra FE** · FE18 · SC-009

[D11](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5118) · [D09](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4950)

**Vị trí** — Hotspot 226:5138 tại y 632, nhãn y 648.

**Bàn giao** — Figma đã nối Thử lại → D09. Giữ liên kết, kiểm tra phía FE khi gửi lại để tránh đăng trùng.

- [Button / Thử lại](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5138) → [D09 – Publishing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4950)

<details><summary>Vị trí chi tiết · 2 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [D11 – Network Error](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-5118) | 3462, 11692 | Thử lại · y 648 |
| [D09 – Publishing](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-4950) | 2100, 11692 | Xem frame |

</details>

## 15 · K02 • Báo cáo ở thanh dưới

**Kiểm tra FE** · FE24 · FE26 · CL-05

[K02](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31008) · [K06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32807)

**Vị trí** — Hotspot 226:31087 tại y 734.

**Bàn giao** — Figma đã nối đến K06. Kiểm tra ánh xạ thanh điều hướng khi triển khai FE.

- [Navigation Hotspot / K06](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31087) → [K06 – Report Management](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32807)

<details><summary>Vị trí chi tiết · 2 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [K02 – User Management](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31008) | 738, 43240 | [128 tổng cộng · 120 hoạt động · 8 bị hạn chế · y 157](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-31019) · Tùy chọn tài khoản mẫu · y 1135 · Báo cáo · y 780 |
| [K06 – Report Management](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32807) | 2554, 43240 | [Quản lý báo cáo · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32813) · [5 chờ xử lý · 3 đang xem xét · 8 đã xử lý · 2 không vi  · y 157](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32818) · Tìm mã báo cáo hoặc tên tin đăng · y 219 |

</details>

## 16 · K07 • Xem xét và mở đúng P14

**Kiểm tra FE** · FE26 · CL-14 · SC-013

[K07](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33229) · [K07a](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33267) · [K05a](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32379)

**Vị trí** — Nút Bắt đầu xem xét y 348 và thẻ chi tiết y 412.

**Bàn giao** — Hai liên kết lần lượt đến K07a và K05a. Đã đối chiếu nội dung K05a là P14. Không thay bằng K05 mặc định P01.

- [Button → K07a](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33248) → [K07a – Report Detail / Đang xem xét](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33267)
- [Management Card → K05a](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33249) → [K05a – Product Moderation / Có báo cáo](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32379)

<details><summary>Vị trí chi tiết · 3 frame liên quan</summary>

| Frame trên Figma | X, Y | Lớp chữ tham chiếu và y trong frame |
|---|---:|---|
| [K07 – Report Detail / Chờ xử lý](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33229) | 3008, 43240 | [Chi tiết báo cáo · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33237) · [R001 · Tin đăng mẫu P14 · y 134](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33241) · [Thông tin sai lệch · 11/12/2026 · y 169](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33242) |
| [K07a – Report Detail / Đang xem xét](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33267) | 3008, 45088 | [Chi tiết báo cáo · y 61](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33275) · [R001 · Tin đăng mẫu P14 · y 134](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33279) · [Thông tin sai lệch · 11/12/2026 · y 169](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-33280) |
| [K05a – Product Moderation / Có báo cáo](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32379) | 2100, 45088 | [Có báo cáo · y 133](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32391) · [Tin đăng có báo cáo cần xem xét. · y 157](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32392) · [Tin đăng mẫu P14 · y 330](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/Cho-Sinh-Vien?node-id=226-32395) |

</details>

## Điều kiện bàn giao cho FE

- [ ] Nhóm D và G thống nhất 5 ảnh, cả ở biểu mẫu, lỗi, bộ đếm, picker và thông báo.
- [ ] Phân biệt tin tự ẩn, tin bị gỡ, tài khoản bị hạn chế và tài khoản chờ xóa.
- [ ] Chạy prototype với hai vai trò để kiểm tra các nút gửi, khôi phục, ẩn và báo cáo.
- [ ] Chốt các biến thể mới và ghi lại node ID mới trước khi cập nhật ánh xạ FE. Ưu tiên giữ node hiện có.
- [ ] Kiểm tra lại bốn đường chuyển ở mục 14–16 trên ứng dụng sau khi cập nhật. Không coi liên kết prototype là kết quả kiểm thử tích hợp.


## Ánh xạ T002.01 · phạm vi TV1

Đối chiếu [Flow](https://docs.google.com/document/d/1Yj0fhcE_B2HKsXUCQvzAOSA6VqTwwTQ5JKdigfr1K2E/edit?tab=t.mls4xryy0abk), screens.json và user-stories-fe.md. Số là frame trong docs/design/screens.json. Tên route dưới đây là đích đề xuất cho navigator, chưa đăng ký trong app. Bản hiện tại chỉ có Launch. FE07 áp dụng 05 cho nhánh xóa tài khoản.

| Mã | Frame | Flow | Route đề xuất |
|---|---|---|---|
| FE01 | 75 → 1683 | 13 | GuestHome |
| FE02 | 89 → 121 → 150 | 13 | Register |
| FE03 | 75 → 1683 | 05, 13 | Login |
| FE04 | 75 → 107 → 121 | 13 | ForgotPassword |
| FE05 | 26480 → 26996 → 27167 | 10 | Profile |
| FE06 | 27525 | 05 | Password |
| FE07 | 27879 → 28073 | 05 | Settings |
| FE08 | 1683 → 1734 → 1757 | 10, 13 | Home |
| FE09 | 1790 → 1805 | 08, 10 | Search |
| FE10 | 2172 → 2192 | 13 | ListingDetail |
| FE11 | 2172 → 2209 | 03, 13 | SellerProfile |
| FE12 | 9734 | 12 | Favorites |
| FE13 | 27746 là lịch sử | 12 | Viewed |
| FE14 | 2172 → 11567 | 03, 07 | Contact |
| FE15 | 2242 | 06 | Report |
| FE16 | 2927 | 01, 10 | ListingForm |
| FE17 | 4020 → 4122 | 09 | SuggestCategory |
| FE18 | 4913 | 01, 14 | Preview |
| FE19 | 13720, 13958, 14196, 14434 | 07 | MyListings |
| FE20 | 16117 và 16771 | 07 | EditListing |
| FE21 | 16801 và 16918 | 07 | ManageListing |
| FE22 | 11196 → 11567 → 12260 | 03, 04 | Chat |
| FE23 | 17915 → 18101 → 18852 | 11 | Notifications |
| FE24 | 30596 → 31008 → 31334 | 02, 05, 15 | AdminUsers |
| FE25 | 31878 → 32343 | 07, 16 | AdminListings |
| FE26 | 32807 → 33229 | 06, 15, 16 | AdminReports |
| FE27 | 34200 | 02, 06, 07 | Audit |


### T002.02 · Kiểm tra điều hướng

Kiểm tra tĩnh tại caf083d. RootNavigator chỉ khai báo Launch, nên bốn đường sau đã có trong tài liệu Figma nhưng chưa thể nghiệm thu trên thiết bị. Kiểm tra lại khi nối route bằng ID nghiệp vụ thay vì ID frame.

| Flow | Chuyển màn cần giữ | Điều kiện khi chạy |
|---|---|---|
| 14 | D11 → D09 → D10 | Thử lại với cùng khóa tạo tin, chỉ một bản ghi sau mất phản hồi |
| 15 | K02 → K06 | Tab Báo cáo được chọn, quyền Admin được kiểm tra |
| 16 | K07 → K07a | Bắt đầu xem xét đúng reportId, giữ trạng thái khi quay lại |
| 16 | K07 → K05a | Truyền listingId của P14, không mở P01 mặc định |

C01 → F02 nhận listingId, dùng conversationId khi đã có hội thoại. Từ thông báo kiểm tra lại người nhận và trạng thái trước khi mở. Đổi tài khoản phải bỏ back stack riêng tư. Khách đăng nhập xong chỉ trở lại đích còn được phép. Khi hủy giữ bộ lọc và dữ liệu đang nhập. FE17 chạy ML Kit trên ảnh bìa, không tự chọn thay người bán.


### T002.03 · Điểm thay kho giả

Chọn adapter trong src/app/bootstrap/AppRoot.tsx và truyền qua src/app/providers. Interface đặt tại src/features/<feature>/domain, adapter ở data của cùng feature. Các điểm dưới đây là đích triển khai. Dùng cùng test case cho mock và adapter thật, bao gồm rỗng, lỗi và thiếu quyền.

| Mã | Feature | Nguồn khi tích hợp | Mốc |
|---|---|---|---|
| FE01–07 | auth | /auth, /me, /schools, SecureStore native | T022 |
| FE08–11 | catalog | /listings, /categories, /areas, /users | T033 |
| FE12–13 | favorites | SQLite Viewed và FavoriteCache, /favorites, Outbox | T039 |
| FE14, FE22 | chat | /conversations và sự kiện Socket.IO | T046 |
| FE15, FE24–27 | moderation | /reports, /me/reports, /admin | T069 |
| FE16–21 | listings, drafts, ai | /media/images, /listings, SQLite, ML Kit offline | T028, T056, T062 |
| FE23 | notifications | /notifications, /devices và push thật | T046 |

Không tự rơi về mock khi API lỗi. Dùng nhãn dữ liệu mẫu trong dev/test. Không dùng mock ở staging hoặc production.

## F07-AI · Flow cần thiết kế, chưa sửa Figma

- Giữ Bottom Navigation. Home hoặc Search ✨ → AI-S01 trợ lý → AI-S02 hội thoại → AI-S03 thẻ gợi ý → chi tiết → liên hệ theo quyền. FE09 cho sửa chip bộ lọc. Settings hiển thị lượt và quyền riêng tư. Tách trợ lý khỏi chat mua bán.
- Card hoặc FE10 → AI-S05 chọn 2–3 tin → AI-S04 màn so sánh → chi tiết hoặc chọn lại khi tin thay đổi.
- Tạo hoặc sửa tin → FE17 chọn ảnh → AI-S06 xác nhận từng lần → AI-S07 xem trước → áp dụng trường được duyệt → sửa và đăng thủ công. Hủy giữ nguyên nháp.
- AI-S08 hết lượt, AI-S09 offline, AI-S10 đang xử lý hoặc lỗi. Giữ câu hỏi, có lối về thủ công. Chỉ AI-S01 và AI-S04 là màn hình mới. Kiểm tra Android, Web và iOS khi đủ điều kiện.
