export const labels: Record<string, string> = {
  REMOVED: "Đã bị gỡ · liên hệ quản trị viên",
  DELETED: "Đã xóa",
  ACTIVE: "Đang bán",
  HIDDEN: "Đang ẩn",
  SOLD: "Đã bán",
};
export type Form = {
  title: string;
  description: string;
  price: string;
  categoryId: string;
  area: string;
  condition: string;
  photoIds: string[];
  coverId: string;
};
export type Row = Omit<Form, "price"> & {
  id: string;
  version: number;
  status: string;
  moderationReason?: string | null;
  priceVnd: number;
};
export const empty: Form = {
  title: "",
  description: "",
  price: "",
  categoryId: "",
  condition: "GOOD",
  area: "",
  photoIds: [],
  coverId: "",
};
