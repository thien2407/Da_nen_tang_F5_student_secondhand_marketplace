import type { Card } from "./catalog";
import { missing } from "./advice";
export function comparison(
  items: Card[],
  areas: { id: string; name: string }[],
) {
  const row = (name: string, read: (i: Card) => string) => ({
    name,
    values: items.map((i) => ({ listingId: i.id, value: read(i) })),
  });
  const prices = items.map((i) => i.priceVnd);
  return {
    items,
    criteria: [
      row("Giá", (i) => i.priceVnd + " đ"),
      row("Tình trạng", (i) => i.condition),
      row(
        "Khu vực",
        (i) => areas.find((a) => a.id === i.area)?.name ?? "Chưa rõ",
      ),
      row("Thông số", () => missing),
    ],
    differences: [
      `Chênh lệch giá cao nhất và thấp nhất là ${Math.max(...prices) - Math.min(...prices)} đ.`,
    ],
    recommendation: `Theo nhu cầu đã nhập, hãy xem trước ${items[0]!.title}. ${missing}`,
  };
}
