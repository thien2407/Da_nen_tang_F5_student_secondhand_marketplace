import type { Card } from "./catalog";
import { conditionLabel, money } from "./display";
import { sellerFacts, sellerNote } from "./facts";
import { ranking, jsonSchema } from "./schemas";
import { prompts, redact } from "./prompts";
import type { Provider } from "./geminiClient";
import { AiFailure } from "./timeout";
export async function rank(
  call: Provider,
  signal: AbortSignal,
  purpose: string,
  items: Card[],
  areas: { id: string; name: string }[] = [],
) {
  const result = ranking.safeParse(
    await call(
      {
        task: prompts.ranking,
        schema: jsonSchema(ranking),
        data: {
          purpose: redact(purpose),
          items: items.map((item) => ({
            id: item.id,
            title: redact(item.title),
            priceVnd: item.priceVnd,
            condition: item.condition,
            area: areas.find((a) => a.id === item.area)?.name,
            sellerSpecs: item[sellerFacts],
          })),
        },
      },
      signal,
    ),
  );
  if (
    !result.success ||
    result.data.order.length !== items.length ||
    result.data.order.some((id) => !items.some((i) => i.id === id))
  )
    throw new AiFailure(502);
  return result.data;
}
export const missing = "Chưa có dữ liệu xác minh về thông số kỹ thuật.";
export function limitation(item: Card) {
  return sellerNote(item)
    ? "Thông số do người bán cung cấp, chưa được xác minh. Hãy kiểm tra trực tiếp trước khi mua."
    : missing;
}
export function advise(items: Card[]) {
  const low = Math.min(...items.map((item) => item.priceVnd));
  return {
    items,
    answer: items.length
      ? `Tìm thấy ${items.length} tin, giá từ ${money(low)}. ` +
        (sellerNote(items[0]!)
          ? "Hãy kiểm tra cấu hình của lựa chọn đầu tiên với người bán."
          : "Hãy hỏi người bán về những thông tin còn thiếu.")
      : "Không có tin đang bán phù hợp.",
    recommendations: items.map((i) => ({
      listingId: i.id,
      reasons: [
        `Giá đăng ${money(i.priceVnd)}. Tình trạng theo người bán: ${conditionLabel(i.condition)}.`,
        sellerNote(i),
        items.length > 1 && i.priceVnd > low
          ? "Cao hơn lựa chọn rẻ nhất " + money(i.priceVnd - low) + "."
          : "",
      ].filter(Boolean),
      limitations: [limitation(i)],
    })),
  };
}
