import type { Row } from "./model";
export function initialEdit(row: Row | undefined, intent?: string) {
  return intent === "edit" && row && ["ACTIVE", "HIDDEN"].includes(row.status)
    ? row
    : null;
}
export function ownedError(status?: number) {
  return status === 404
    ? "Tin không còn tồn tại."
    : status === 403
      ? "Bạn không có quyền mở tin này."
      : status === 401
        ? "Phiên đăng nhập đã hết hạn."
        : "Chưa tải được tin. Kiểm tra kết nối và thử lại.";
}
export function toForm(row: Row) {
  const {
    title,
    description,
    condition,
    categoryId,
    area,
    coverId,
    photoIds,
    priceVnd,
  } = row;
  return {
    title,
    description,
    condition,
    categoryId,
    area,
    coverId,
    photoIds,
    price: String(priceVnd),
  };
}

export function latestInventory(rows: Row[] | undefined, detail?: Row) {
  if (!detail) return rows;
  const index = rows?.findIndex((x) => x.id === detail.id) ?? -1;
  if (!rows || index < 0) return [detail, ...(rows ?? [])];
  if (rows[index].version >= detail.version) return rows;
  return rows.map((row, i) => (i === index ? detail : row));
}
