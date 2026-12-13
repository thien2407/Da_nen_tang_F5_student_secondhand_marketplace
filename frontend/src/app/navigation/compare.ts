import type { Card } from "../../features/catalog/domain/Browse";
export function toggleComparison(rows: Card[], item: Card) {
  if (rows.some((x) => x.id === item.id))
    return rows.filter((x) => x.id !== item.id);
  if (rows.length >= 3) return rows;
  return [
    ...rows,
    {
      id: item.id,
      title: item.title,
      priceVnd: item.priceVnd,
      condition: item.condition,
      categoryId: item.categoryId,
    },
  ];
}
