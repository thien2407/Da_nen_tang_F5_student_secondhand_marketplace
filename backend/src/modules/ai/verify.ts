import type { Store } from "./catalog";
import { AiFailure } from "./timeout";
import type { Card } from "./catalog";
import { sellerFacts } from "./facts";

export const changedNotice =
  "Tin đã thay đổi trong lúc xử lý. Hãy xem thông tin mới và yêu cầu lại để nhận gợi ý.";

export function reconcile(before: Card[], after: Card[], purpose = "") {
  const changed = after.some((item) => {
    const old = before.find((row) => row.id === item.id);
    return !old || old.version !== item.version || old.priceVnd !== item.priceVnd ||
      old.title !== item.title || old.condition !== item.condition ||
      old.area !== item.area || old.categoryId !== item.categoryId ||
      old[sellerFacts]?.join("|") !== item[sellerFacts]?.join("|");
  });
  if (!changed || !after.length) return false;
  // Only apply an unambiguous local ordering. Never spend a second quota unit.
  const text = purpose.trim().toLocaleLowerCase("vi-VN");
  const ascending = /rẻ nhất|giá thấp nhất|giá tăng dần/.test(text);
  const descending = /đắt nhất|giá cao nhất|giá giảm dần/.test(text);
  if (ascending !== descending && !/không|ngoại trừ|nhưng|và |hoặc|nếu/.test(text)) {
    after.sort((a, b) => ascending ? a.priceVnd - b.priceVnd : b.priceVnd - a.priceVnd);
    return false;
  }
  after.sort((a, b) => before.findIndex((x) => x.id === a.id) -
    before.findIndex((x) => x.id === b.id));
  return true;
}
export async function verify(
  store: Store,
  ids: string[],
  required: boolean,
  f: Parameters<Store["find"]>[0] = {},
) {
  if (!ids.length) return [];
  const rows = await store.find(f, ids);
  const ordered = ids.flatMap((id) =>
    rows.filter((i) => i.id === id && i.status === "ACTIVE"),
  );
  if (required && ordered.length !== ids.length) throw new AiFailure(404);
  return ordered;
}
