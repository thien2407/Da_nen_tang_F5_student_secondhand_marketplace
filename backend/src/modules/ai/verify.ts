import type { Store } from "./catalog";
import { AiFailure } from "./timeout";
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
