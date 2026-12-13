import type { Card } from "./catalog";

const conditions: Record<Card["condition"], string> = {
  NEW: "Mới",
  LIKE_NEW: "Như mới",
  GOOD: "Còn tốt",
  FAIR: "Đã qua sử dụng",
  POOR: "Cần sửa chữa",
};

export const conditionLabel = (value: Card["condition"]) => conditions[value];
