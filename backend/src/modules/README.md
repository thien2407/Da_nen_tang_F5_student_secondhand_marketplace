# Module Express

Mỗi module tách controller.ts (HTTP), service.ts (quy tắc), repository.ts (lưu trữ). Controller gọi service qua kiểu đầu vào đã kiểm tra. Service xác minh quyền và trạng thái trước khi ghi. Repository xử lý truy vấn và giao dịch. Kiểm thử bằng kho giả trước khi nối Prisma.

TV1 quản lý auth, listings, catalog, availability, bootstrap, dịch vụ ảnh và schema. TV2 quản lý favorites, chat, notifications. TV3 quản lý moderation gồm báo cáo, kiểm duyệt và audit. Liên lạc qua hợp đồng và sự kiện. Không nhập trực tiếp repository của module khác.
