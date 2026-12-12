# Tính năng di động

Mỗi feature có domain (kiểu nghiệp vụ, use case và interface kho), data (adapter mock, REST hoặc SQLite), presentation (màn hình và state). Domain không import React, Expo, HTTP hoặc adapter. Bootstrap chọn adapter bằng dependency injection. Thư mục trống đánh dấu chỗ chuẩn bị, xóa .gitkeep khi thêm mã.

TV1 phụ trách auth, listings, catalog, availability, drafts và ai. TV2 phụ trách favorites, chat và notifications. TV3 phụ trách moderation gồm báo cáo và quản trị. Thống nhất mã màn qua TV1 trước khi sửa navigation. Dùng nhánh codex/legacy-prototype để đối chiếu Flow cho tới khi thay từng luồng.
