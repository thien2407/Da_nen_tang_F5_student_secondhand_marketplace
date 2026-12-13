import type { FilterValues } from "./filterDraft";

export type MarketQuery = Partial<Record<Exclude<keyof FilterValues, "search"> | "q", string>>;
const uuid = /^[a-f\d]{8}-[a-f\d]{4}-[1-8][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;

export function readMarketQuery(query: MarketQuery = {}): FilterValues {
  const field = (k: keyof MarketQuery) =>
    typeof query[k] === "string" ? query[k].trim() : "";
  const price = (v: string) =>
    /^\d+$/.test(v) && Number.isSafeInteger(Number(v)) ? String(Number(v)) : "";
  let minPrice = price(field("minPrice")), maxPrice = price(field("maxPrice"));
  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice))
    minPrice = maxPrice = "";
  return {
    search: field("q").length <= 160 ? field("q") : "",
    sort: ["price_asc", "price_desc"].includes(field("sort")) ? field("sort") : "newest",
    school: uuid.test(field("school")) ? field("school") : "",
    area: uuid.test(field("area")) ? field("area") : "",
    minPrice, maxPrice,
    condition: ["NEW", "LIKE_NEW", "GOOD", "FAIR", "POOR"].includes(field("condition"))
      ? field("condition") : "",
    categoryId: uuid.test(field("categoryId")) ? field("categoryId") : null,
  };
}

export function marketQuery(values: FilterValues): MarketQuery {
  const { search, ...filters } = values;
  return Object.fromEntries(Object.entries({ ...filters, q: search.trim() })
    .filter(([key, value]) => value && !(key === "sort" && value === "newest")));
}
