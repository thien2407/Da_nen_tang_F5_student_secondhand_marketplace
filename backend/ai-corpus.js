// Small, manually labelled educational dataset. Not production accuracy evidence.
export const corpus = {
  'Giáo trình': [
    'giáo trình giải tích toán đại học sách bài tập', 'sách tiếng anh toeic ielts luyện thi ngoại ngữ',
    'giáo trình vật lý đại cương bài giảng', 'sách lập trình thuật toán cấu trúc dữ liệu',
    'tài liệu kế toán kinh tế quản trị', 'sách hóa học sinh học bài tập',
    'truyện tiểu thuyết sách văn học đọc thêm', 'giáo trình xác suất thống kê toán học',
    'sách kỹ năng học tập từ điển tiếng anh', 'tài liệu ôn thi đại học bộ sách giáo khoa',
  ],
  'Điện tử': [
    'laptop dell ram ssd máy tính học tập', 'điện thoại iphone samsung pin sạc',
    'tai nghe bluetooth loa không dây', 'bàn phím cơ chuột máy tính màn hình',
    'máy tính bảng ipad cảm ứng', 'ổ cứng ssd usb lưu trữ',
    'máy ảnh canon ống kính chụp hình', 'sạc dự phòng cáp điện thoại',
    'laptop lenovo asus intel màn hình', 'micro webcam tai nghe học online',
  ],
  'Đồ gia dụng': [
    'đèn học để bàn chiếu sáng ký túc xá', 'nồi cơm điện nấu ăn bếp',
    'quạt điện phòng trọ làm mát', 'bàn ghế kệ sách gỗ phòng trọ',
    'chăn ga gối nệm giường ngủ', 'ấm đun nước bình siêu tốc',
    'tủ quần áo móc treo đồ', 'chảo nồi bát đũa nhà bếp',
    'máy sấy tóc bàn ủi quần áo', 'hộp đựng đồ thùng rác dụng cụ nhà',
  ],
  'Thời trang': [
    'áo khoác jean size m mặc đi học', 'quần jeans dài size nam',
    'váy đầm nữ chân váy thời trang', 'giày sneaker thể thao size 39',
    'balo túi xách đeo vai đi học', 'áo sơ mi áo thun cotton',
    'mũ nón khăn quàng phụ kiện', 'dép sandal giày cao gót nữ',
    'áo len áo hoodie mùa đông', 'quần short thắt lưng ví da',
  ],
  'Khác': [
    'xe đạp thể thao di chuyển đi học', 'vợt cầu lông bóng đá thể thao',
    'đàn guitar nhạc cụ đàn ukulele', 'chậu cây cảnh sen đá trang trí',
    'mũ bảo hiểm xe máy đi đường', 'thảm yoga tạ tập gym',
    'đồ chơi bộ xếp hình lego', 'cọ màu giấy vẽ mỹ thuật',
    'ván trượt patin dụng cụ thể thao', 'lều cắm trại túi ngủ du lịch',
  ],
};
export const evaluationSet = [
  ['sách ôn tập giải tích', 'Giáo trình'], ['từ điển ngoại ngữ', 'Giáo trình'], ['giáo trình kinh tế', 'Giáo trình'],
  ['laptop ram 16gb ssd', 'Điện tử'], ['tai nghe không dây', 'Điện tử'], ['điện thoại pin tốt', 'Điện tử'],
  ['nồi nấu cơm ký túc xá', 'Đồ gia dụng'], ['quạt làm mát phòng', 'Đồ gia dụng'], ['kệ gỗ để bàn', 'Đồ gia dụng'],
  ['áo khoác nam', 'Thời trang'], ['giày nữ size 38', 'Thời trang'], ['túi xách thời trang', 'Thời trang'],
  ['vợt thể thao cầu lông', 'Khác'], ['đàn guitar tập nhạc', 'Khác'], ['xe đạp đi đường', 'Khác'],
];
