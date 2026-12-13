import type { Repository, Result } from "./api";
import { money } from "../../../shared/marketFormat";
const items = ["Bàn học", "Ghế gỗ", "Đèn bàn"].map((title, i) => ({
  title,
  id: "00000000-0000-4000-8000-00000000000" + i,
  priceVnd: 100000 + i * 20000,
  status: "ACTIVE" as const,
  condition: "GOOD",
}));
export function mockAi(
  mode: "ok" | "slow" | "error" | "quota" = "ok",
): Repository {
  return async <K extends keyof Result>(
    key: K,
    body: unknown,
    signal: AbortSignal,
  ) => {
    if (mode === "slow") await new Promise((r) => setTimeout(r, 2000));
    if (signal.aborted || mode === "error") throw Error();
    if (mode === "quota") throw Object.assign(Error(), { status: 429 });
    const ids = (body as { listingIds?: string[] })?.listingIds;
    const chosen = items.filter((i) => ids?.includes(i.id));
    const result: Result = {
      search: { items, filters: { keyword: "bàn" } },
      usage: { remaining: 19, limit: 20, resetAt: new Date().toISOString() },
      describe: {
        title: "Đèn bàn",
        description: "Đèn có chân đế tròn.",
        warnings: ["Dữ liệu mẫu"],
      },
      advice: {
        items,
        answer: "Gợi ý mẫu",
        recommendations: items.map((i) => ({
          listingId: i.id,
          reasons: ["Giá phù hợp"],
          limitations: [],
        })),
      },
      compare: {
        items: chosen,
        criteria: [
          {
            name: "Giá",
            values: chosen.map((i) => ({
              listingId: i.id,
              value: money(i.priceVnd),
            })),
          },
        ],
        differences: [],
        recommendation: "So sánh mẫu",
      },
    };
    return result[key];
  };
}
