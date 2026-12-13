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
  const range = new RegExp(
    amount + "\\s*(?:[-–]|đến|tới)\\s*" + amount,
    "u",
  ).exec(normalized);
  if (range && (range[4] || range[2]))
    return {
      minPrice: vnd(range[1]!, range[2] ?? range[4]),
      maxPrice: vnd(range[3]!, range[4] ?? range[2]),
    };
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
