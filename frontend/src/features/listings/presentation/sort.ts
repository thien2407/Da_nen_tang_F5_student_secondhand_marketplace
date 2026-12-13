import type { Row } from "./model";
export const orders = ["Mới nhất", "Cũ nhất", "Giá tăng dần", "Giá giảm dần"];
export function matching(
  rows: readonly Row[],
  filter: string,
  q: string,
  order: number,
  focus?: string,
) {
  const copy = rows.filter(
    (x) =>
      x.status !== "DELETED" &&
      (filter === "ALL" || x.status === filter) &&
      x.title.toLowerCase().includes(q.trim().toLowerCase()),
  );
  if (order === 1) copy.reverse();
  if (order > 1)
    copy.sort((a, b) => (order === 2 ? 1 : -1) * (a.priceVnd - b.priceVnd));
  if (focus)
    copy.sort((a, b) => Number(b.id === focus) - Number(a.id === focus));
  return copy;
}
