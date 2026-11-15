# Ảnh minh họa dữ liệu mẫu

24 tin mẫu sử dụng 24 ảnh nguồn khác nhau, lưu JPEG trong uploads/demo-*.jpg.
Ảnh chỉ minh họa loại sản phẩm; không xác nhận cấu hình, nhãn hiệu hoặc tình trạng hàng thực tế.

- books: [Unsplash](https://unsplash.com/photos/stack-of-books-on-white-table-FSLWtjqMa0c), mã ảnh 1585521549926-ca6526bda09e
- study-books: [Unsplash](https://unsplash.com/photos/MiJTU6lqksg), mã ảnh 1520467795206-62e33627e6ce
- laptop: [Unsplash](https://unsplash.com/photos/v6vxTvqeVuo), mã ảnh 1722864671434-cedda1132d82
- lamp: [Unsplash](https://unsplash.com/s/photos/desk-lamp), mã ảnh 1621447980929-6638614633c8
- jacket: [Unsplash](https://unsplash.com/photos/i49yJtWD57w), mã ảnh 1551537482-f2075a1d41f2
- keyboard: [Unsplash](https://unsplash.com/photos/4GzqVNX0TCQ), mã ảnh 1632079003110-d694908500da
- headphones: [Unsplash](https://unsplash.com/photos/PDX_a_82obo), mã ảnh 1505740420928-5e560c06d30e
- backpack: [Unsplash](https://unsplash.com/s/photos/school-bag), mã ảnh 1553062407-98eeb64c6a62
- books-year-one: [Unsplash](https://unsplash.com/s/photos/books-on-table), mã ảnh 1736874557045-ce7c22c2b01b
- books-english: [Unsplash](https://unsplash.com/s/photos/open-book), mã ảnh 1443140570159-279cf334cf24
- books-skills: [Unsplash](https://unsplash.com/s/photos/books-on-table), mã ảnh 1689023538184-b8b7a292bdd8
- books-first-year: [Unsplash](https://unsplash.com/s/photos/books-on-table), mã ảnh 1656746337411-eb66d1163fb1
- books-weekend: [Unsplash](https://unsplash.com/s/photos/books-on-table), mã ảnh 1644404004992-5c3777f98e84
- laptop-dell: [Unsplash](https://unsplash.com/photos/g2E2NQ5SWSU), mã ảnh 1593642632559-0c6d3fc62b89
- laptop-backup: [Unsplash](https://unsplash.com/photos/d_Vo4cKkiBY), mã ảnh 1693596936248-8fab255a3de1
- lamp-table: [Unsplash](https://unsplash.com/photos/4wCZCx3aKow), mã ảnh 1685735852762-e1325a20da68
- lamp-room: [Unsplash](https://unsplash.com/s/photos/table-lamp), mã ảnh 1559234698-07927b48f729
- jacket-m: [Unsplash](https://unsplash.com/s/photos/man-jacket), mã ảnh 1555583743-991174c11425
- jacket-l: [Unsplash](https://unsplash.com/s/photos/denim-jackets), mã ảnh 1681510322309-3cfaceb80119
- keyboard-75: [Unsplash](https://unsplash.com/photos/c4a_0kycTUE), mã ảnh 1625130694338-4110ba634e59
- keyboard-study: [Unsplash](https://unsplash.com/photos/qPMncUPGceE), mã ảnh 1734126048491-a98cd0bef202
- headphones-language: [Unsplash](https://unsplash.com/s/photos/headphones), mã ảnh 1585298723682-7115561c51b7
- backpack-laptop: [Unsplash](https://unsplash.com/photos/9JHClkc2X8Q), mã ảnh 1693389986782-78fed79e0e9e
- backpack-clearance: [Unsplash](https://unsplash.com/photos/sheVJSpXmww), mã ảnh 1528384389982-64b0c3dbc32f

Tham khảo [giấy phép Unsplash](https://unsplash.com/license).

Trong backend, chạy `node download-demo-photos.js` rồi `npm run seed:demo`.
Lệnh nạp kiểm tra SHA-256 để từ chối các tệp có nội dung trùng nhau.
Chạy lại không tạo tin trùng và chỉ cập nhật đường dẫn ảnh demo của các tin mẫu đã xác định.
Ảnh người dùng tải lên, trạng thái kiểm duyệt và dữ liệu giao dịch được giữ nguyên.
