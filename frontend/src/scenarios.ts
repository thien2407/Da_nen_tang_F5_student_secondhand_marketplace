export const shortcuts: Record<number, [string, string][]> = {
  75: [
    ["Chọn tài khoản mẫu", "A-STATE"],
    ["Khôi phục tài khoản chờ xóa", "I-NEW01"],
  ],
  1805: [["Hỏi AI", "B-AI01"]],
  4122: [["Gợi ý mô tả", "D-AI01"]],
  1790: [["Hỏi AI", "B-AI01"]],
  2927: [
    ["Hỏi AI về ảnh bìa", "D-AI01"],
    ["Chọn giá mẫu", "DPrice"],
    ["Mở nháp B", "D01jb"],
    ["Thử lỗi lưu nháp", "DsaveIssue"],
  ],
  16117: [
    ["Phân tích lại ảnh bìa", "G-AI01"],
    ["Đổi khu vực", "G05area"],
  ],
  13720: [
    ["Tin bị gỡ", "G-REM"],
    ["Máy tính tặng lại · Nháp B", "D01jb"],
  ],
  17915: [
    ["Kết quả báo cáo", "H-NEW01"],
    ["Tin P14 đã bị gỡ", "H-REM"],
    ["Thông báo hạn chế", "H-NEW02"],
  ],
  31334: [["Hạn chế tài khoản", "K-LIMIT"]],
  28500: [["Xem trạng thái chờ xóa", "I-NEW01"]],
  11196: [
    ["Tin đã bị gỡ", "F-NEW01"],
    ["Hội thoại chỉ đọc", "F-NEW02"],
    ["Tin đã bị xóa", "F-DEL"],
  ],
};
export function registry(entries: (string | number)[][]) {
  const ids: Record<string, number> = {};
  const states: Record<
    number,
    {
      name: string;
      code: string;
      title: string;
      node: string;
      width: number;
      height: number;
    }
  > = {};
  for (const [raw, name, width, height] of entries) {
    const node = String(raw);
    const [page, key] = node.split(":").map(Number);
    const id = page === 226 ? key : page * 100000 + key;
    const [code, title] = String(name).split(" – ");
    ids[code] = id;
    states[id] = {
      name: String(name),
      code,
      title,
      node,
      width: Number(width),
      height: Number(height),
    };
  }
  return { ids, states };
}
