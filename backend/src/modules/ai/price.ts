export function prices(text: string) {
  const values: { minPrice?: number; maxPrice?: number } = {};
  const normalized = text
    .normalize("NFC")
    .toLowerCase()
    .replace(/(\d)[.,](?=\d{3}(?:\D|$))/g, "$1");
  const amount = String.raw`(\d+(?:[.,]\d+)?)(?:\s*(triệu|tr|k|nghìn|ngàn|đồng|vnd|đ)(?![\p{L}\p{M}\d])|(?![\d\p{L}]|[.,]\d|\s*(?:trang|kg|g|gram|inch|cm|mm|km|m|gb|tb|mb|hz|w|mah|tuổi|năm|tháng)(?!\p{L})))`;
  const vnd = (n: string, u?: string) =>
    Math.round(
      Number(n.replace(",", ".")) *
        (u?.startsWith("tr") ? 1e6 : /^(k|ng)/.test(u ?? "") ? 1000 : 1),
    );
  const ranges = new RegExp(amount + "\\s*(?:[-–]|đến|tới)\\s*" + amount, "gu");
  // Only short amounts inherit the other unit (1–2 triệu, 200–500k).
  // A full amount such as 500.000 is already in đồng.
  const full = (n: string) => Number(n.replace(",", ".")) >= 1000;
  for (const range of normalized.matchAll(ranges)) {
    const lower = range[1]!,
      upper = range[3]!;
    if (!range[2] && !range[4]) {
      if (!full(lower) || !full(upper)) continue;
      // Do not interpret model years as a budget without a price cue.
      if (
        [lower, upper].every((n) => /^(19|20)\d{2}$/.test(n)) &&
        !/(giá|ngân sách)/u.test(normalized.slice(0, range.index))
      )
        continue;
    }
    return {
      minPrice: vnd(lower, range[2] ?? (full(lower) ? undefined : range[4])),
      maxPrice: vnd(upper, range[4] ?? (full(upper) ? undefined : range[2])),
    };
  }
  for (const match of normalized.matchAll(
    new RegExp(
      "(tối đa|không quá|không vượt quá|<=|dưới|ít hơn|<|tối thiểu|ít nhất|>=|trên|hơn|>|từ)\\s*" +
        amount,
      "gu",
    ),
  )) {
    const n = vnd(match[2]!, match[3]);
    if (!match[3] && n !== 0 && n < 1000) continue;
    if (["tối đa", "không quá", "không vượt quá", "<="].includes(match[1]!))
      values.maxPrice = n;
    else if (["dưới", "ít hơn", "<"].includes(match[1]!))
      values.maxPrice = n - 1;
    else values.minPrice = n + Number(["trên", "hơn", ">"].includes(match[1]!));
  }
  return values;
}
