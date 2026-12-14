import type { Item } from "../data/api";
import { conditions } from "../../listings/presentation/conditions";
import { money } from "../../../shared/marketFormat";

export function suggestionsFor(items: Item[]) {
  const first = items[0];
  if (!first)
    return ["Laptop dưới 7 triệu", "Bàn học dưới 1 triệu", "Đồ miễn phí"];
  const name =
    first.title.length > 45 ? first.title.slice(0, 42) + "…" : first.title;
  const condition = conditions
    .find((c) => c.id === first.condition)
    ?.name.toLowerCase();
  const prices = items.map((item) => item.priceVnd);
  const min = Math.min(...prices),
    max = Math.max(...prices);
  return [
    ...(items.length > 1
      ? [
          ...(min !== max ? ["Món nào rẻ nhất?"] : []),
          "Các món khác nhau thế nào?",
        ]
      : []),
    min === 0
      ? "Món nào được tặng miễn phí?"
      : items.length > 1 && max !== min
        ? "Món nào có giá " + money(min) + "?"
        : "Giá của " + name + " là bao nhiêu?",
    condition
      ? "Món nào có tình trạng “" + condition + "”?"
      : "Tình trạng của " + name + " thế nào?",
    ...(items.length === 1 ? ["Nhận hàng ở đâu?"] : []),
  ];
}
