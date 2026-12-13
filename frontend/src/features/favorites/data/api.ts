import type { AxiosInstance } from "axios";
import { z } from "zod";
import type { FavoritesRemote } from "../domain/useCases";

const revision = z.string().regex(/^(0|[1-9]\d*)$/);
const receipt = z.object({
  present: z.boolean(),
  version: z.number().int().nonnegative(),
  revision,
});
const row = receipt.extend({
  listingId: z.uuid(),
  deletedAt: z.iso.datetime().nullable(),
});
const page = z.object({
  data: z.object({ items: z.array(row) }),
  meta: z.object({ nextCursor: z.string().nullable() }),
});

export async function savedAvailability(
  api: AxiosInstance,
  signal: AbortSignal,
  viewed: string[] = [],
) {
  const states = new Map<string, string>(
    (await savedRows(api, signal)).map((r) => [r.listingId, r.availability]),
  );
  const extra = viewed.filter((id) => !states.has(id));
  for (let i = 0; i < extra.length && !signal.aborted; i += 50) {
    const batch = extra.slice(i, i + 50);
    const { data } = await api.get("/favorites", {
      params: { limit: 1, viewed: batch.join(",") },
      signal,
    });
    const absent = new Set(
      z.array(z.uuid()).parse(data.meta.unavailableViewed),
    );
    const sold = new Set(z.array(z.uuid()).parse(data.meta.soldViewed ?? []));
    for (const id of batch)
      states.set(
        id,
        sold.has(id) ? "SOLD" : absent.has(id) ? "UNAVAILABLE" : "ACTIVE",
      );
  }
  return states;
}
export async function savedRows(api: AxiosInstance, signal: AbortSignal) {
  const states = [];
  let cursor: string | undefined;
  do {
    const result = await api.get("/favorites", {
      params: { limit: 100, cursor },
      signal,
    });
    const parsed = page
      .extend({
        data: z.object({
          items: z.array(
            row.extend({
              snapshot: z
                .object({
                  id: z.uuid(),
                  title: z.string(),
                  priceVnd: z.number(),
                })
                .nullable(),
              availability: z.enum([
                "ACTIVE",
                "SOLD",
                "UNAVAILABLE",
                "DELETED",
              ]),
            }),
          ),
        }),
      })
      .parse(result.data);
    states.push(...parsed.data.items);
    cursor = parsed.meta.nextCursor ?? undefined;
  } while (cursor && !signal.aborted);
  return states;
}
export function favoritesRemote(
  session: (accountId: string) => AxiosInstance | null,
): FavoritesRemote {
  function client(accountId: string, signal: AbortSignal) {
    if (signal.aborted) throw new Error("Phiên đã thay đổi.");
    const instance = session(accountId);
    if (!instance)
      throw Object.assign(new Error("Phiên đã thay đổi."), {
        code: "UNAUTHENTICATED",
        status: 401,
      });
    return instance;
  }
  return {
    async changes(accountId, afterRevision, cursor, signal) {
      const { data } = await client(accountId, signal).get(
        "/favorites/changes",
        {
          params: { afterRevision, cursor },
          signal,
        },
      );
      const parsed = page.parse(data);
      return { ...parsed.data, nextCursor: parsed.meta.nextCursor };
    },
    async set(accountId, listingId, mutation, signal) {
      const id = z.uuid().parse(listingId);
      try {
        const { data } = await client(accountId, signal).put(
          "/listings/" + id + "/favorite",
          mutation,
          { signal },
        );
        return z.object({ data: receipt }).parse(data).data;
      } catch (error) {
        if (
          error &&
          typeof error === "object" &&
          "code" in error &&
          error.code === "VERSION_CONFLICT" &&
          "fields" in error
        ) {
          const parsed = z.object({ current: row }).safeParse(error.fields);
          if (parsed.success && parsed.data.current.listingId === id)
            throw Object.assign(error, { current: parsed.data.current });
        }
        throw error;
      }
    },
  };
}
