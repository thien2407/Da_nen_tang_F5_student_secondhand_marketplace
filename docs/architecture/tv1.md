# Các luồng chính

## Quan hệ dữ liệu rút gọn
```mermaid
erDiagram
  Account ||--o{ Listing : sells
  Account ||--o{ Session : authenticates
  Category ||--o{ Listing : groups
  Listing ||--o{ Photo : displays
  MediaAsset ||--o{ Photo : supplies
  Listing ||--o{ Chat : concerns
  Chat ||--o{ Message : contains
  Account ||--o{ Favorite : saves
  Listing ||--o{ Favorite : appears
```
Chi tiết khóa và ràng buộc xem [Prisma](../../backend/prisma/schema.prisma).

## Ca sử dụng
```mermaid
flowchart LR
  Guest --> Search([Tìm kiếm])
  Buyer --> Search
  Buyer --> Report([Báo cáo])
  Seller --> Draft([Lưu nháp])
  Seller --> Publish([Đăng bán])
  Admin --> Review([Kiểm duyệt])
  Report -. TV3 .-> Review
```

## Kiến trúc
```mermaid
flowchart LR
  Expo --> Express --> Prisma --> PostgreSQL
  Expo --> SQLite
  Expo --> MLKit
  Express --> Cloudinary
  Express --> Resend
```

## Chiều phụ thuộc ba lớp
```mermaid
flowchart LR
  Presentation --> Domain
  Data --> Domain
  Bootstrap --> Data
  Bootstrap --> Presentation
```
Domain chứa kiểu và hợp đồng, Data triển khai adapter, Bootstrap tiêm dịch vụ. Đây là hướng tổ chức mục tiêu. Sell vẫn gọi trực tiếp một số API qua provider, cần tiếp tục tách trước khi xác nhận tuân thủ toàn bộ.
