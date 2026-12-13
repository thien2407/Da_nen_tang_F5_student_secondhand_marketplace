import type { Card } from "./catalog";
import { conditionLabel, money } from "./display";
import { limitation, missing } from "./advice";
import { sellerNote } from "./facts";
export function comparison(
  items: Card[],
  areas: { id: string; name: string }[],
) {
  const row = (name: string, read: (i: Card) => string) => ({
    name,
    values: items.map((i) => ({ listingId: i.id, value: read(i) })),
  });
  const prices = items.map((i) => i.priceVnd);
  const low = Math.min(...prices),
    high = Math.max(...prices);
  const grade = { NEW: 4, LIKE_NEW: 3, GOOD: 2, FAIR: 1, POOR: 0 };
  const levels = items.map((i) => grade[i.condition]);
  const best = Math.max(...levels),
    worst = Math.min(...levels);
  const first = items[0]!;
  const tradeoff = high === low ? "Các tin có cùng giá."
    : first.priceVnd === low ? "Đây là lựa chọn có giá thấp nhất."
    : "Bạn sẽ trả thêm " + money(first.priceVnd - low) + " so với lựa chọn rẻ nhất.";
  return {
    items,
    criteria: [
      row("Giá", (i) => money(i.priceVnd)),
      row("Tình trạng", (i) => conditionLabel(i.condition)),
      row(
        "Khu vực",
        (i) => areas.find((a) => a.id === i.area)?.name ?? "Chưa rõ",
      ),
      row("Thông số", (i) => sellerNote(i) || missing),
      row(
        "Ưu điểm",
        (i) =>
          [
            i.priceVnd < high &&
              "Rẻ hơn tin đắt nhất " + money(high - i.priceVnd) + ".",
            grade[i.condition] > worst &&
              "Tình trạng do người bán ghi tốt hơn ít nhất một tin khác.",
          ]
            .filter(Boolean)
            .join(" ") || "Chưa thấy lợi thế về giá hoặc tình trạng.",
      ),
      row("Hạn chế", (i) =>
        [
          i.priceVnd > low &&
            "Cao hơn giá thấp nhất " + money(i.priceVnd - low) + ".",
          grade[i.condition] < best &&
            "Tình trạng do người bán ghi thấp hơn ít nhất một tin khác.",
          limitation(i),
        ]
          .filter(Boolean)
          .join(" "),
      ),
    ],
    differences: [
      `Chênh lệch giá cao nhất và thấp nhất là ${money(high - low)}.`,
    ],
    recommendation: [
      "Bạn có thể xem " + first.title + " trước.",
      sellerNote(first),
      tradeoff,
      limitation(first),
    ].filter(Boolean).join(" "),
  };
}
