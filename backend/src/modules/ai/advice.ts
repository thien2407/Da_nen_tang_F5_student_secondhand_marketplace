import type { Card } from "./catalog";
import { conditionLabel, money } from "./display";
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
          items: items.map(({ id, title, priceVnd, condition, area }) => ({
            id,
            title: redact(title),
            priceVnd,
            condition,
            area: areas.find((a) => a.id === area)?.name,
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
export function advise(items: Card[]) {
  return {
    items,
    answer: items.length
      ? "Gợi ý theo nhu cầu của bạn, ưu tiên từ trên xuống."
      : "Không có tin đang bán phù hợp.",
    recommendations: items.map((i) => ({
      listingId: i.id,
      reasons: [
        `Giá đăng ${money(i.priceVnd)}. Tình trạng theo người bán: ${conditionLabel(i.condition)}.`,
      ],
      limitations: [missing],
    })),
  };
}
