import { search, advice, compare } from "./schemas";
import { changedNotice, reconcile, verify } from "./verify";
import type { Store } from "./catalog";
import { rank, advise } from "./advice";
import { comparison } from "./compare";
import { interpret } from "./intent";
import { prices } from "./price";
import { filters } from "./filters";
import type { Provider } from "./geminiClient";
export async function consult(
  mode: "compare" | "advice" | "search",
  input: unknown,
  store: Store,
  call: Provider,
  signal: AbortSignal,
) {
  if (mode === "compare") {
    const { listingIds, purpose } = compare.parse(input);
    const [items, { areas }] = await Promise.all([
      verify(store, listingIds, true),
      store.refs("areas"),
    ]);
    signal.throwIfAborted();
    const { order } = await rank(
      call,
      signal,
      purpose ?? "So sánh theo giá và tình trạng",
      items,
      areas,
    );

    signal.throwIfAborted();
    const fresh = await verify(store, order, true);
    const uncertain = reconcile(items, fresh, purpose);
    const response = comparison(fresh, areas);
    if (uncertain) response.recommendation = changedNotice;
    return response;
  }
  const body =
    mode === "search" ? advice.parse(search.parse(input)) : advice.parse(input);
  const selected = body.selectedListingIds ?? [];
  const history =
    body.context?.slice(-6).flatMap((pair) => [pair.question, pair.answer]) ??
    [];
  if (prices(body.question).maxPrice === -1)
    return mode === "search"
      ? { filters: {}, items: [], notice: "Không có giá nhỏ hơn 0 đồng." }
      : advise([]);
  const previous = await verify(store, selected, true);
  const refs = await store.refs();
  const { result, unknown } = previous.length
    ? { result: {}, unknown: false }
    : filters(
        await interpret(call, signal, body.question, history),
        body.question,
        refs,
      );
  const preferred = /ưu tiên/i.test(body.question) ? result.areaId : undefined;
  if (preferred) delete result.areaId;
  const rows = previous.length
    ? previous
    : unknown
      ? []
      : preferred
        ? await prioritized(store, result, preferred)
        : await store.find(result);
  if (mode === "search") {
    const items = await verify(
      store,
      rows.map((i) => i.id),
      false,
      result,
    );
    if (preferred)
      items.sort(
        (a, b) => Number(b.area === preferred) - Number(a.area === preferred),
      );
    return {
      filters: result,
      preferredAreaId: preferred,
      items,
      notice: unknown
        ? "Chưa xác định được danh mục, trường hoặc khu vực."
        : undefined,
    };
  }
  if (!rows.length) return advise([]);
  const { order } = await rank(
    call,
    signal,
    [...history, body.question].join("\n"),
    rows,
    refs.areas,
  );
  const fresh = await verify(store, order, selected.length > 0, result);
  const uncertain = reconcile(rows, fresh, body.question);
  if (preferred)
    fresh.sort(
      (a, b) => Number(b.area === preferred) - Number(a.area === preferred),
    );
  const response = advise(fresh);
  if (uncertain) response.answer = changedNotice;
  if (selected.length || !fresh.length) return response;
  const total = await store.count(result);
  if (!uncertain && total > fresh.length)
    response.answer = response.answer.replace(
      /^Tìm thấy \d+ tin/,
      "Gợi ý " + fresh.length + " trong " + total + " tin",
    );
  return { ...response, filters: result, total };
}

async function prioritized(
  store: Store,
  filters: Parameters<Store["find"]>[0],
  areaId: string,
) {
  const local = await store.find({ ...filters, areaId });
  if (local.length >= 5) return local.slice(0, 5);
  const other = await store.find(filters);
  return Array.from(
    new Map([...local, ...other].map((item) => [item.id, item])).values(),
  ).slice(0, 5);
}
