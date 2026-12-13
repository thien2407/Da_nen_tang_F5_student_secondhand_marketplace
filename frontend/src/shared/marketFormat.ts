export const money = (v: number) => v.toLocaleString("vi-VN") + " ₫";
export const marketTime = (value: number) =>
  new Date(value).toLocaleString("vi-VN");

export function offlineCaption(price: number, savedAt: number) {
  return money(price) + " · Bản lưu ngoại tuyến lúc " + marketTime(savedAt);
}
