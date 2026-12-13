import type { MarketQuery } from "../../features/catalog/domain/marketQuery";
import type {
  Destination,
  Filters,
} from "../../features/moderation/domain/useCases";

const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const allowed = new Map<string, Record<string, RegExp>>([
  ["K02", { restricted: /^(true|false)$/ }],
  ["K04", { sellerId: uuid }],
  [
    "K06",
    {
      sellerId: uuid,
      listingId: uuid,
      status: /^(PENDING|IN_REVIEW|RESOLVED|REJECTED)$/,
    },
  ],
  ["K11", { targetId: uuid }],
]);

function parseFilters(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

// Only accept filters passed between screens. Local search terms stay out of URLs.
export function moderationParams({
  page,
  id,
  filters,
}: Destination): Destination {
  const rules = allowed.get(page);
  const fallback = { page, id };
  if (
    !rules ||
    !filters ||
    typeof filters !== "object" ||
    Array.isArray(filters)
  )
    return fallback;
  for (const [key, value] of Object.entries(filters)) {
    if (typeof value !== "string") return fallback;
    if (key === "from" || key === "to") {
      const ms = Date.parse(value);
      if (!Number.isFinite(ms) || new Date(ms).toISOString() !== value)
        return fallback;
    } else if (!Object.hasOwn(rules, key) || !rules[key].test(value)) {
      return fallback;
    }
  }
  if (filters.from && filters.to && filters.from > filters.to) return fallback;
  return { page, id, filters };
}

export type RootStackParams = {
  Moderation: Destination;
  Account:
    | { mode?: string; token?: string; resume?: "Sell" | "Favorites" | "Chat" }
    | undefined;
  Launch: undefined;
  Home: undefined;
  Categories: undefined;
  Results: (MarketQuery & { pickRegion?: boolean }) | undefined;
  Search: undefined;
  Assistant: { id?: string } | undefined;
  Compare: { ids: string[] };
  Favorites: undefined;
  Chat: { id: string } | undefined;
  Notices: undefined;
  Seller: { id: string };
  Sell:
    | { intent?: "edit" | "notification"; listingId?: string; manage?: boolean }
    | undefined;
  Detail: { id: string };
};

export const linking = {
  prefixes: ["vkumarket://"],
  config: {
    initialRouteName: "Home" as const,
    screens: {
      Account: "account/:mode?",
      Launch: "",
      Home: "market",
      Categories: "market/categories",
      Results: "market/results",
      Search: "market/search",
      Favorites: "favorites",
      Chat: "chat/:id?",
      Notices: "notifications",
      Seller: "users/:id",
      Sell: "sell",
      Moderation: {
        path: "moderation/:page/:id?",
        stringify: { filters: (value: Filters) => JSON.stringify(value) },
        parse: { filters: parseFilters },
      },
      Detail: "listings/:id",
    },
  },
};
