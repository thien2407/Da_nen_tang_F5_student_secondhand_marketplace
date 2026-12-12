export interface Item {
  historyOnly?: boolean;
  photoCell?: number;
  id: string;
  title: string;
  price: number;
  category: number;
  school: string;
  area: string;
  condition: string;
  seller: string;
  photos: string[];
  status: string;
  description: string;
  mine?: boolean;
}
export const categories = [
  "Tất cả",
  "Sách và giáo trình",
  "Đồ điện tử",
  "Đồ dùng học tập",
  "Thời trang",
  "Nội thất phòng trọ",
  "Đồ gia dụng",
  "Phương tiện đi lại",
  "Thể thao và giải trí",
  "Khác",
];
export const statusNames: Record<string, string> = {
  ACTIVE: "Đang bán",
  HIDDEN: "Đã ẩn",
  SOLD: "Đã bán",
  REMOVED: "Bị gỡ",
  DELETED: "Đã xóa",
  DRAFT: "Nháp",
};
export function blank(): Item {
  return {
    id: "",
    title: "",
    price: -1,
    category: 0,
    school: "VKU",
    area: "Đà Nẵng",
    condition: "",
    seller: "Bạn",
    photos: [],
    status: "DRAFT",
    description: "",
    mine: true,
  };
}
export function validate(d: Item) {
  if (!d.title.trim() || !d.description.trim())
    return "Vui lòng nhập tên và mô tả.";
  if (!Number.isSafeInteger(d.price) || d.price < 0)
    return "Giá phải là số nguyên không âm.";
  if (!d.category || !d.area.trim() || !d.condition)
    return "Chọn danh mục, tình trạng và khu vực.";
  if (d.photos.length < 1 || d.photos.length > 5)
    return "Cần từ 1 đến 5 ảnh hợp lệ.";
  return "";
}
export function changeStatus(item: Item, next: string, admin = false) {
  const allowed: Record<string, string[]> = admin
    ? { ACTIVE: ["REMOVED"], REMOVED: ["ACTIVE"] }
    : {
        ACTIVE: ["SOLD", "HIDDEN", "DELETED"],
        HIDDEN: ["ACTIVE", "DELETED"],
        SOLD: ["ACTIVE", "DELETED"],
      };
  return (admin || item.mine) && allowed[item.status]?.includes(next)
    ? { ...item, status: next }
    : item;
}
export function canSend(item: Item, existing: boolean, restricted: boolean) {
  return (
    !item.mine &&
    !restricted &&
    (item.status === "ACTIVE" ||
      (existing && ["SOLD", "HIDDEN"].includes(item.status)))
  );
}
export function publish(items: Item[], draft: Item, id: string) {
  const prev = items.find((i) => i.id === id);
  if (validate(draft) || (prev && (!prev.mine || prev.status !== draft.status)))
    return items;
  const item = { ...draft, id, mine: true, status: prev?.status ?? "ACTIVE" };
  return [item, ...items.filter((i) => i.id !== id)];
}
export function search(
  items: Item[],
  query: string,
  category: number,
  school: string,
  area: string,
  min: number,
  max: number,
  condition: string,
  sort: string,
) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replaceAll("đ", "d");
  const rows = items.filter(
    (i) =>
      i.status === "ACTIVE" &&
      norm(i.title).includes(norm(query.trim())) &&
      (!category || i.category === category) &&
      (!school || i.school === school) &&
      (!area || i.area === area) &&
      i.price >= min &&
      i.price <= max &&
      (!condition || i.condition === condition),
  );
  return sort === "Mới nhất"
    ? rows
    : rows.sort((a, b) => (a.price - b.price) * (sort === "Giá tăng" ? 1 : -1));
}
export type Ticket = {
  id: string;
  item: string;
  reason: string;
  note: string;
  proof: string;
  reporter?: string;
  status: string;
  resolution: string;
};
export function resolve(t: Ticket, reason: string, accept: boolean) {
  return t.status === "IN_REVIEW" && reason.trim()
    ? {
        ...t,
        status: accept ? "RESOLVED" : "REJECTED",
        resolution: reason.trim(),
      }
    : t;
}
export function toggle(ids: string[], id: string) {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids];
}
export function applyQueue(
  ids: string[],
  queue: { id: string; save: boolean }[],
) {
  return queue.reduce(
    (old, q) => (old.includes(q.id) === q.save ? old : toggle(old, q.id)),
    ids,
  );
}
export function restrictUntil(days: number, reason: string, now: number) {
  return Number.isInteger(days) && days > 0 && days <= 365 && reason.trim()
    ? now + days * 86400000
    : 0;
}
export function hasDraft(d: Item) {
  return !!(
    d.title ||
    d.description ||
    d.price >= 0 ||
    d.category ||
    d.condition ||
    d.area !== "Đà Nẵng" ||
    d.photos.length
  );
}
export function loadDraft(active: Item, others: Item[], index = -1) {
  return {
    draft: others[index] ?? blank(),
    editing: null,
    drafts: [
      ...(hasDraft(active) ? [active] : []),
      ...others.filter((_, i) => i !== index),
    ],
  };
}
export function matchRequest(items: Item[], sentence: string, budget: string) {
  const text = sentence.toLowerCase();
  const amount = text.match(
    /(?:dưới|tối đa|khoảng|đến)\s*([\d.]+)\s*(triệu|k|nghìn|ngàn)?/,
  );
  const limit = amount
    ? Number(amount[1].replaceAll(".", "")) *
      (amount[2] === "triệu" ? 1e6 : amount[2] ? 1000 : 1)
    : Number(budget || Infinity);
  const words = text
    .split(/[^\p{L}\p{N}]+/u)
    .filter(
      (w) =>
        w.length > 1 &&
        items.some((i) => i.title.toLowerCase().split(/\s/).includes(w)),
    );
  const matches = items.filter(
    (i) => i.status === "ACTIVE" && i.price <= limit,
  );
  const score = (i: Item) =>
    words.filter((w) => i.title.toLowerCase().includes(w)).length;
  return matches
    .filter((i) => !text.trim() || !words.length || score(i) > 0)
    .sort((a, b) => score(b) - score(a) || a.price - b.price);
}
export const reasons = [
  "R01 · Lừa đảo hoặc gian lận",
  "R02 · Sản phẩm bị cấm",
  "R03 · Thông tin sai sự thật",
  "R04 · Hình ảnh không phù hợp",
  "R05 · Spam hoặc đăng trùng",
  "R06 · Giá không chính xác",
  "R07 · Lý do khác",
];
export function rememberSearch(history: string[], input: string) {
  const q = input.trim();
  return q
    ? [q, ...history.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(
        0,
        20,
      )
    : history;
}
export function emailExpiry(flow: number, time: number) {
  return time + (flow === 107 ? 15 * 60 : 24 * 60 * 60) * 1000;
}
export function emailState(expiry: number, used: boolean, now: number) {
  return used ? "used" : expiry <= now ? "expired" : "valid";
}
