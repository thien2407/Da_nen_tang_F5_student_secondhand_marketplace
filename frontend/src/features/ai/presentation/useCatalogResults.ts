import { useEffect, useRef, useState } from "react";
import { useAppState } from "../../../app/providers/AppProviders";
import { pageSchema, type Item, type Result } from "../data/api";
type Advice = Result["advice"];
export type Filters = NonNullable<Advice["filters"]>;
export function catalogParams(f: Filters) {
  const { keyword, schoolId, areaId, ...rest } = f;
  return { ...rest, q: keyword, school: schoolId, area: areaId };
}
export function marketValues(f: Filters) {
  return {
    search: f.keyword ?? "",
    categoryId: f.categoryId ?? null,
    area: f.areaId ?? "",
    school: f.schoolId ?? "",
    condition: f.condition ?? "",
    minPrice: f.minPrice?.toString() ?? "",
    maxPrice: f.maxPrice?.toString() ?? "",
    sort: f.sort ?? "newest",
  };
}
export function uniqueCards(first: Item[], next: Item[]) {
  return Array.from(
    new Map([...first, ...next].map((i) => [i.id, i])).values(),
  );
}
type Page = {
  cards: Item[];
  shown: number;
  cursor?: string | null;
  total?: number;
};
function initial(result: Advice): Page {
  return {
    cards: result.items,
    shown: 5,
    total: result.total,
    cursor:
      result.filters && result.total && result.total > result.items.length
        ? undefined
        : null,
  };
}
export function useCatalogResults(result: Advice) {
  const { api } = useAppState();
  const [override, change] = useState<Filters>();
  const [page, update] = useState(() => initial(result));
  const [loading, wait] = useState(false),
    [error, fail] = useState(false);
  const task = useRef<AbortController | null>(null);
  const [sourceResult, setSourceResult] = useState(result);
  if (sourceResult !== result) {
    setSourceResult(result);
    change(undefined);
    update(initial(result));
    wait(false);
    fail(false);
  }
  useEffect(() => {
    return () => {
      task.current?.abort();
      task.current = null;
    };
  }, [result]);
  const visible = page.cards.slice(0, page.shown);
  const criteria = override ?? result.filters;
  function filter(next?: Filters) {
    task.current?.abort();
    task.current = null;
    wait(false);
    fail(false);
    change(next);
    if (!next) {
      update(initial(result));
      return;
    }
    const empty: Page = { cards: [], shown: 0 };
    update(empty);
    void load(empty, next);
  }
  async function load(source: Page, params: Filters) {
    if (task.current) return;
    const job = new AbortController();
    task.current = job;
    wait(true);
    fail(false);
    try {
      let { cards, cursor } = source;
      const shown = Math.min(source.cards.length, source.shown) + 5;
      while (cards.length < shown && cursor !== null) {
        const res = await api.get("/listings", {
          params: { ...catalogParams(params), cursor },
          signal: job.signal,
        });
        if (job.signal.aborted) return;
        const data = pageSchema.parse(res.data);
        cards = uniqueCards(cards, data.data.items);
        if (data.meta.nextCursor && data.meta.nextCursor === cursor)
          throw Error("cursor");
        cursor = data.meta.nextCursor ?? null;
      }
      update({
        cards,
        cursor,
        shown,
        total: cursor === null ? cards.length : source.total,
      });
    } catch {
      if (!job.signal.aborted) fail(true);
    } finally {
      if (task.current === job) {
        task.current = null;
        wait(false);
      }
    }
  }
  return {
    visible,
    more: () => criteria && load(page, criteria),
    filter,
    criteria,
    override,
    error,
    loading,
    total: page.total,
    hasMore: page.cursor !== null || page.cards.length > page.shown,
  };
}
