type Category = { id: string; name: string };
const groups: [RegExp, RegExp][] = [
  [
    /^(book|bookshelf|textbook|publication|notebook)$/i,
    /sách|giáo trình|học liệu/i,
  ],
  [
    /^(laptop|computer|mobile phone|electronics|keyboard|mouse|headphones|tablet computer)$/i,
    /điện tử|công nghệ|máy tính/i,
  ],
  [
    /^(clothing|jeans|shirt|t-shirt|dress|footwear|shoe|fashion|jacket|backpack|bag)$/i,
    /quần áo|thời trang|trang phục/i,
  ],
  [/^(lamp|lighting|chair|desk|table|furniture|sofa)$/i, /nội thất|bàn ghế/i],
];
export function suggest(
  labels: readonly { text: string; confidence: number }[],
  categories: readonly Category[],
) {
  for (const label of [...labels].sort((a, b) => b.confidence - a.confidence)) {
    if (
      !Number.isFinite(label.confidence) ||
      label.confidence < 0.75 ||
      label.confidence > 1
    )
      continue;
    const rule = groups.find(([test]) => test.test(label.text));
    if (rule) {
      const category = categories.find((c) => rule[1].test(c.name));
      if (category) return category;
    }
  }
  return null;
}
