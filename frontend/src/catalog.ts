import type { Layout } from "./types";
import type { Choices } from "./selection";

// Category order from B06. Product identifiers follow the Figma sample catalog.
const category: Record<string, number> = {
  P01: 1,
  P02: 3,
  P03: 2,
  P04: 4,
  P05: 3,
  P06: 2,
  P07: 5,
  P08: 7,
  P09: 6,
  P10: 8,
  P11: 1,
  P12: 2,
};
const ranges = [
  [0, Infinity],
  [0, 99999],
  [100000, 500000],
  [500000, 1000000],
  [1000000, 5000000],
  [5000001, Infinity],
];
export function arrange(items: Layout[], v: Choices) {
  const [min, max] = ranges[Number(v.price)] ?? [
    Number(v.min) || 0,
    Number(v.max) || Infinity,
  ];
  const rows = items
    .map((item) => {
      const label = item.action?.label ?? "";
      const code = item.action?.name.match(/P\d+/)?.[0] ?? "";
      const price = Number(
        label.match(/([\d.]+)đ/)?.[1].replaceAll(".", "") ?? 0,
      );
      return { item, label, price, code };
    })
    .filter(
      ({ label, price, code }) =>
        (!Number(v.category) || category[code] === Number(v.category)) &&
        price >= min &&
        price <= max &&
        (!v.condition || label.includes(v.condition)) &&
        (!v.school ||
          v.school === "Tất cả trường" ||
          label.includes(v.school.replace("Đại học", "ĐH"))),
    );
  if (v.sort === "1") rows.reverse();
  if (v.sort === "2" || v.sort === "3")
    rows.sort((a, b) =>
      v.sort === "2" ? a.price - b.price : b.price - a.price,
    );
  return rows.map((row) => row.item);
}
