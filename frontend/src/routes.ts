import type { Action } from "./types";

const labels: Record<string, number> = {
  "Trang chủ": 1683,
  "Cá nhân": 26480,
  "Tin nhắn": 11196,
  "Yêu thích": 9734,
  "Đăng bán": 2927,
  "Bỏ qua": 75,
  "Đăng nhập": 1683,
  "Quên mật khẩu?": 107,
  "Quay lại đăng nhập": 75,
  "Đã có tài khoản? Đăng nhập": 75,
  "Chưa có tài khoản? Đăng ký ngay": 89,
  "Tiếp tục với tư cách khách": 1683,
  "Đăng ký": 121,
  "Bắt đầu ngay": 89,
  "Xem tất cả": 1734,
  "Khám phá ngay": 1805,
  "Nhắn tin cho người bán": 11567,
  "Thông tin cá nhân": 26996,
  "Quản lý tin đăng": 13720,
  "Sản phẩm yêu thích": 9734,
  "Sản phẩm đã xem": 27746,
  "Cài đặt": 27879,
  "Trợ giúp và hỗ trợ": 28229,
  "Đăng xuất": 28460,
  "Điều khoản": 28380,
  "Chính sách bảo mật": 28417,
  "Đổi mật khẩu": 27525,
  "Giao diện": 28073,
  "Chỉnh sửa hồ sơ": 27167,
  "Thêm ảnh": 3717,
  "Nhận diện bằng AI": 4020,
  "Xem trước": 4913,
  "Đăng tin": 4950,
  "Xem tin đăng": 13720,
  "Về trang chủ": 1683,
  "Tiếp tục mua sắm": 1683,
  "Tất cả": 13720,
  "Đang bán": 13958,
  "Đã bán": 14196,
  "Đã ẩn": 14434,
  "Chưa đọc": 18101,
  "Chỉnh sửa": 16117,
  "Đánh dấu đã bán": 16771,
  "Ẩn tin": 16801,
  "Xóa tin": 16918,
  "Người dùng": 31008,
  "Sản phẩm": 31878,
  "Báo cáo": 32807,
  "Danh mục": 33641,
  "Tổng quan": 30596,
  "Nhật ký quản trị": 34200,
  "Báo cáo sản phẩm": 2242,
  "Xem hồ sơ": 2209,
};
const patterns: [RegExp, number][] = [
  [/^Back$|arrow_back|Leading \/ Tap|Button \/ Back|Quay lại$/i, -1],
  [/btn_Notifications|^Notifications$/i, 17915],
  [/Submit login/i, 1683],
  [/Submit regist|Send recovery/i, 121],
  [/Update pass|Logout confirm/i, 75],
  [/Save profile/i, 1683],
  [/Edit profile/i, 27167],
  [/Settings$/i, 27879],
  [/OpenSellerProfile|Product \/ Seller/i, 2209],
  [/Product \/ Media|thumb_|NextImage|PreviousImage/i, 2192],
  [/Product \/ (P\d|Image|Details)|Open product|Product context/i, 2172],
  [/Conversation \/ CV|ContactSeller|Open chat/i, 11567],
  [/Conversation options/i, 12607],
  [/Attach image/i, 12260],
  [/Add photo/i, 3717],
  [/Danh mục sản phẩm|Danh mục \*/i, 4174],
  [/Tình trạng sản phẩm/i, 4821],
  [/Unread tab/i, 18101],
  [/Open notification/i, 18852],
  [/Nav \/ Home/i, 1683],
  [/Nav \/ Favorites/i, 9734],
  [/Nav \/ Create/i, 2927],
  [/Nav \/ Messages/i, 11196],
  [/Nav \/ Profile/i, 26480],
];
export function destination(
  id: number,
  { name, label, link }: Action,
  reference = true,
) {
  if (id === 5118) {
    if (label === "Thử lại") return 4950;
    if (label === "Chỉnh sửa thông tin") return reference ? 3237 : 2927;
    if (label === "Lưu bản nháp") return 5530;
  }
  if (id === 33229 && label === "Bắt đầu xem xét") return 33267;
  if (name === "Management Card → K05a") return 32379;
  if (name === "Management Card → K-O19") return 34717;
  if (name === "Admin tab") return label === "Tin đăng" ? 31878 : labels[label];
  if (id === 30226 && label === "Thử lại tất cả") return 30023;
  if (
    (id === 30226 && label === "Về hàng đợi") ||
    (id === 30078 && label === "Xem hàng đợi")
  )
    return 29725;
  if (id === 30078 && label === "Xem yêu thích") return 9734;
  if (id === 30596 && label === "Xem tất cả báo cáo") return 32807;
  if (id === 34853 && label === "Mở tổng quan quản trị") return 30596;
  const panel = panelDestination(id, name, label);
  if (panel) return panel;
  if (
    name === "Close overlay" ||
    name === "btn_Close" ||
    label === "Hủy" ||
    label === "Hoàn tất"
  )
    return -1;
  if (name.startsWith("Conversation filter")) return;
  if ([4174, 4821].includes(id) && name.startsWith("Option /")) return -1;
  if (id === 4913 && label === "Đăng bán") return 5502;
  if (id === 4913 && label === "Chỉnh sửa") return -1;
  if (id === 5069 && label.includes("Đăng sản phẩm")) return 2927;
  if (id === 2927 && /Danh mục \*/.test(label)) return 4174;
  if (id === 2927 && /Tình trạng sản phẩm \*/.test(label)) return 4821;
  if (id === 4122 && label.includes("Chọn danh mục khác")) return 4174;
  if (
    [4122, 4020].includes(id) &&
    /Về biểu mẫu|Sử dụng danh mục này|Hủy nhận diện/.test(label)
  )
    return -1;
  if (label === "Tìm kiếm lại") return 1790;
  if (label === "Khám phá sản phẩm") return 1683;
  if (id === 29463 && name.startsWith("Cached product")) return 29690;
  if (id === 2192 && /thumb_|Image/.test(name)) return;
  if (name === "Trailing / Tap target" && !label) return;
  if (name === "Icon / arrow_back") return;
  if (id === 1790 && name === "Action / Search") return 1805;
  if (id === 26480 && name.includes("Bảo mật")) return 27525;
  if (id === 26480 && name.includes("Cài đặt")) return 27879;

  if (name.includes("category_")) return 1757;
  if (name.includes("→ K")) {
    const admin: Record<string, number> = {
      K01: 30596,
      K02: 31008,
      K03: 31334,
      K04: 31878,
      K05: 32343,
      K06: 32807,
      K07: 33229,
      K08: 33641,
      K11: 34200,
    };
    const code = name.match(/K\d\d/)?.[0];
    if (code && admin[code]) return admin[code];
  }
  if (id === 28460 && label === "Đăng xuất") return 75;
  if (id === 17915 && label === "Tất cả") return 17915;
  if (id === 121 && /Open email|Mở email/.test(name + label)) return 150;
  if (
    id === 1790 &&
    /Laptop|Giáo trình|Máy tính|Balo|Xe đạp/.test(label) &&
    label.length < 30
  )
    return 1805;
  if (id === 1683 && /Search \/ Field|Action \/ Search/.test(name)) return 1790;
  if (label === "Tiếp tục")
    return (
      (
        { 19: 36, 36: 55, 55: 75, 107: 121, 121: 150, 150: 1683 } as Record<
          number,
          number
        >
      )[id] || link
    );
  if (label === "Quay lại") return -1;
  if (name.startsWith("Nav /") && id === 29463) return link || labels[label];
  if (/Back$|arrow_back|Leading \/ Tap/i.test(name)) return -1;
  const key = name.replace(/^Menu \/ /, "");
  return (
    labels[key] ||
    labels[label] ||
    link ||
    patterns.find(([re]) => re.test(name))?.[1]
  );
}

export function panelDestination(id: number, name: string, label: string) {
  if (id === 2209 && name === "Trailing / Tap target") return 2368;
  if (id === 2209 && label === "Nhắn tin") return 11567;
  if ([27448, 27458].includes(id) && /ảnh mẫu/.test(label)) return 27468;
  if (id === 29725 && label.startsWith("Quản lý bộ nhớ")) return 30490;
  if (id === 29725 && label === "Bản nháp cục bộ") return 5490;
  if (id === 12607 && name === "" && label === "") return 13408;
  if (id === 13408 && label === "Tắt thông báo") return 13662;
  if (id === 13621 && label === "Chặn") return 13660;
  if (id === 150 && name === "Leading / Tap target") return 248;
  if (
    /^(btn_Close|Button \/ Close|Close( overlay| sort)?|Back → BACK)$/.test(
      name,
    ) ||
    ["Đóng", "Để sau", "Ở lại", "Tiếp tục chỉnh sửa", "Giữ thay đổi"].includes(
      label,
    )
  )
    return -1;
  if (id === 244 && label === "Tiếp tục") return 1683;
  if (id === 304 && label.includes("hết hạn")) return 250;
  if (id === 166 && name === "Action / camera") return 238;
  if (id === 166 && name === "Action / gallery") return 240;
  if (id === 184 && label === "Trường khác") return 319;
  if (id === 2381 && label === "Chụp ảnh") return 2395;
  if (id === 2381 && label === "Chọn từ thư viện") return 2399;
  if (id === 2351 && label.includes("ứng dụng khác")) return 2428;
  if (id === 2351 && label.includes("Sao chép")) return 2426;
  if (id === 5393 && label.startsWith("Chụp ảnh")) return 5412;
  if (id === 5393 && label.startsWith("Chọn từ thư viện")) return 5418;
  if ([5412, 5418].includes(id)) return label === "Cho phép" ? 3717 : 5424;
  if (id === 2927 && name === "Leading / Tap target") return 5483;
  if (id === 2927 && label === "Lưu nháp") return 5530;
  if (id === 5502 && label === "Đăng bán") return 4950;
  if (id === 5424 && label === "Quay lại") return 5393;
  if (id === 5496 && label === "Xóa bản nháp") return 2927;
  if (id === 17915 && name === "Unread tab") return 18101;
  if (id === 16117 && label === "Lưu thay đổi") return 17752;
  if (id === 16771 && label.startsWith("Đánh dấu")) return 17754;
  if (id === 16801 && label.startsWith("Ẩn tin")) return 17756;
  if (id === 16918 && label.startsWith("Xóa tin")) return 17762;
  if ([2395, 2399].includes(id) && label === "Cho phép") return 2443;
  if (id === 13418 && name.startsWith("Reason /")) return 13658;
  if (id === 10216 && name === "Close management") return -1;
  if (id === 5483 && label === "Hủy bản nháp") return 5496;
  if (id === 5483 && label === "Lưu và thoát") return 13720;
  if (id === 13367 && label === "Chụp ảnh") return 13378;
  if (id === 13367 && label === "Chọn từ thư viện") return 13388;
  if ([13378, 13388].includes(id) && /Tiếp tục|Chọn ảnh/.test(label))
    return 12260;
  if (id === 13639 && label === "Ẩn cuộc trò chuyện") return 11196;
  if (id === 12607 && /Báo cáo người dùng/.test(name)) return 13418;
  if (id === 12607 && /Chặn người dùng/.test(name)) return 13621;
  if (id === 12607 && /Ẩn cuộc trò chuyện/.test(name)) return 13639;
  if (id === 12607 && /Hình ảnh/.test(name)) return 12490;
  if (id === 12607 && /Tắt thông báo/.test(label)) return 13408;
  if (id === 10216 && label === "Bỏ yêu thích") return 11057;
  if (id === 10216 && label === "Xong") return -1;
  if (id === 11057 && label === "Bỏ yêu thích") return 9734;
  if (id === 16651)
    return (
      {
        "Xem tin đăng": 2172,
        "Chỉnh sửa tin đăng": 16117,
        "Xem cuộc trò chuyện": 16053,
        "Chia sẻ tin đăng": 2351,
        "Đánh dấu đã bán": 16771,
        "Ẩn tin đăng": 16801,
        "Xóa tin đăng": 16918,
      } as Record<string, number>
    )[label];
  if ([20091, 20101].includes(id) && label === "Xóa thông báo") return 20120;
  if (id === 20077 && label === "Đánh dấu tất cả đã đọc") return 20111;
  if (id === 20077 && label === "Xóa thông báo đã đọc") return 20129;
  if (id === 20077 && label === "Cài đặt thông báo") return 27879;
  if (id === 27167 && name === "Back") return 29368;
  if (id === 27420)
    return (
      {
        "Chụp ảnh": 27448,
        "Chọn từ thư viện": 27458,
        "Xem ảnh hiện tại": 27431,
        "Xóa ảnh đại diện": 27479,
      } as Record<string, number>
    )[label];
  if (id === 30470 && label === "Hủy thay đổi") return 30499;
  if (id === 30470 && label === "Thử lại") return 30023;
  if (id === 34571 && label === "Xem báo cáo") return 32807;
  if (id === 31008 && label.startsWith("Tùy chọn tài khoản")) return 34592;
  if (id === 31334 && label === "Gửi cảnh báo") return 34601;
  if ([31334, 34592].includes(id) && label.startsWith("Tạm khóa")) return 34611;
  if (id === 34592 && label === "Xem chi tiết") return 31334;
  if (id === 34611 && label === "Tiếp tục") return 34623;
  if (id === 34623 && label.includes("Xác nhận")) return 31008;
  if (id === 34551 && label === "Đăng xuất") return 28460;
  const direct: Record<string, number> = {
    btn_Filter: 1860,
    btn_Sort: 1914,
    btn_Location: 1941,
    "Selector / School": 184,
    "Selector / Region": 222,
    "Avatar / Edit": 166,
    "Action / Change avatar": 166,
    "Button / Open email": 304,
    "Button / Tất cả khu vực": 1941,
    "Button / Tất cả trường": 1958,
    "Option / Khu vực giao dịch": 5471,
    "Add photo": 5393,
    "Delete photo": 5477,
    "Attach image": 13367,
    "Listing options": 16651,
    "Notification options": 20077,
    "Button / Đọc tất cả": 20111,
    "Field / Trường đại học": 29321,
    "Field / Khu vực": 29348,
    "Menu / Dữ liệu ngoại tuyến": 29725,
    "Menu / Xóa tài khoản": 28500,
    "Menu / Điều khoản sử dụng": 28380,
    "Menu / Cài đặt thông báo": 17915,
    "Menu / Chính sách bảo mật": 28417,
    "Demo / Verify link": 150,
    "Demo / Reset link": 135,
  };
  if (id === 27167 && /ảnh|avatar/i.test(name)) return 27420;
  if (id === 2172 && name === "btn_More") return 2336;
  if (id === 2209 && name === "btn_More") return 2368;
  if (id === 2172 && name === "Trailing / Tap target") return 2351;
  if (id === 1790 && label === "Xóa tất cả") return 1926;
  if (id === 9734 && label === "Quản lý") return 10216;
  if (id === 9734 && label === "Sắp xếp") return 11088;
  if (id >= 13720 && id <= 14434 && label === "Sắp xếp") return 17768;
  if (id === 29725 && label === "Xem thao tác") return 30470;
  if (id === 29725 && label === "Kết nối lại") return 30023;
  if (id === 30596 && name.includes("K-O0"))
    return (
      { "K-O01": 34551, "K-O02": 34560, "K-O03": 34571 } as Record<
        string,
        number
      >
    )[name.slice(-5)];
  if (name.startsWith("More / N")) return id === 18101 ? 20091 : 20101;
  if (id === 2336 && label.includes("Chia sẻ")) return 2351;
  if (id === 2336 && label.includes("Báo cáo")) return 2242;
  if (id === 2242 && /bằng chứng|evidence/i.test(name)) return 2381;
  if (id === 2242 && /Gửi báo cáo/.test(label) && label.length < 25)
    return 2478;
  if (id === 135 && name === "Button / Update password") return 242;
  if (id === 150 && name === "Button / Save profile") return 244;
  return direct[name];
}
