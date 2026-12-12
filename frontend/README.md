# Chợ Sinh Viên · React Native

Ứng dụng Expo SDK 58 dùng TypeScript và React Navigation. Đây là prototype giao diện dựa trên [All Screens & Prototype](https://www.figma.com/design/3B2rAfrRxgiydTzeYTVBwl/?node-id=25-15). Flutter và backend chạy riêng.

## Review giao diện với dữ liệu mẫu

[Xem kết quả chạy 27 user story, 60 màn Figma và 32 yêu cầu chức năng](REVIEW_RESULTS.md).

Xem [hướng dẫn chạy 27 user story và kết quả kiểm tra](FE_SPEC_AUDIT.md).

Mặc định ứng dụng mở trang chủ sinh viên với dữ liệu mẫu. Đăng xuất và đổi mật khẩu nằm trong Cá nhân → Cài đặt. Để khôi phục luồng gốc cho cả web và mobile, đặt `teamReviewDefault` thành `false` trong `src/prototypeMode.ts` rồi chạy lại ứng dụng.

| Đường dẫn web | Mục đích |
| --- | --- |
| `/?demo=1` | Mở trang chủ để review |
| `/?demo=1&screen=30596` | Mở trang tổng quan quản trị mẫu |
| `/?demo=0` | Chạy từ màn chào và xem luồng xác thực gốc |
| `/?screen=75` | Mở trực tiếp màn đăng nhập mẫu |

Các đường dẫn đối chiếu Figma dùng `review=1` và giữ nguyên giao diện gốc. Cờ demo chỉ điều khiển giao diện của prototype. Khi tích hợp API, máy chủ cần xác thực phiên và quyền truy cập độc lập với cờ này.

## Chạy thử

Dùng Node.js 24 trở lên và npm. Trong thư mục frontend, chạy

```sh
npm ci
npm start
```

Nhấn `w` để xem web hoặc `a` để mở Android trên máy đã cấu hình trình giả lập. Có thể dùng `npm run web` để chạy trực tiếp trên web.

Nhấn giữ nút điều hướng như **Tiếp tục** để mở danh sách 183 frame. Trên web, thêm tham số vào địa chỉ mà Expo in ra rồi tải lại trang.

| Tham số | Màn hình |
| --- | --- |
| `?screen=0` | Danh sách màn hình |
| `?screen=75` | Đăng nhập |
| `?screen=1683` | Trang chủ |
| `?screen=2172` | Chi tiết sản phẩm |
| `?screen=2927` | Đăng bán |
| `?screen=11567` | Hội thoại |
| `?screen=29463` | Ngoại tuyến |
| `?screen=30596` | Quản trị |

## Phạm vi

Các nhóm A–K gồm xác thực, tìm kiếm, sản phẩm, đăng bán, yêu thích, chat, quản lý tin, thông báo, cá nhân, đồng bộ và quản trị. Có các màn hình trống, đang tải và lỗi. Một số màn hình phụ chỉ mở được qua danh sách. Các biến thể tương tác và overlay trong file Figma chưa được chuyển hết.

Đây là dữ liệu mẫu. Đăng nhập chỉ chuyển màn hình, không kiểm tra tài khoản. Không nhập thông tin thật. Tìm kiếm minh họa hai trạng thái có và không có kết quả. Sản phẩm dùng trang chi tiết mẫu. Tin nhắn và thao tác chọn chỉ tồn tại trong giao diện. Các màn hình đăng tin, quản trị, AI và đồng bộ chưa kết nối API.

## Cấu trúc

- `src/screens/<id>.json` chứa cây bố cục của từng frame Figma `226:<id>`. Các chỉ số style trỏ vào `src/styles.json`. Khi sửa, giữ thứ tự các style đã có.
- `src/layouts.ts` đăng ký màn hình và tài nguyên cục bộ. `src/theme.ts` điều chỉnh kích thước theo khung gốc 390 điểm.
- `src/Frame.tsx` hiển thị cây bằng thành phần React Native. `src/routes.ts` ánh xạ thao tác sang màn hình và `src/AppRoot.tsx` quản lý điều hướng.
- `assets/design/` chứa ảnh và biểu tượng từ Figma. Phông Be Vietnam Pro được đóng gói cùng ứng dụng.

## Kiểm tra

```sh
npm run typecheck
npm run lint
npm test
npx expo export --platform all
```

Các test kiểm tra cấu trúc màn hình và đích điều hướng. Cần kiểm tra thêm bố cục và thao tác trên thiết bị trước khi phát hành.
