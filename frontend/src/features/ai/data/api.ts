import { z } from "zod";
import type { AxiosInstance } from "axios";
import { Platform } from "react-native";
const id = z.uuid(),
  text = z.string().min(1);
const card = z.object({
  id,
  title: text,
  coverId: id.optional(),
  area: id.optional(),
  priceVnd: z.number().nonnegative(),
  condition: text,
  status: z.literal("ACTIVE"),
});
const items = z.array(card).max(5);
const searchFilters = z.object({
  keyword: text.optional(),
  minPrice: z.number().optional(),
  maxPrice: z.number().optional(),
  categoryId: id.optional(),
  areaId: id.optional(),
  schoolId: id.optional(),
  condition: text.optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).optional(),
});
export const pageSchema = z.object({
  data: z.object({ items: z.array(card) }),
  meta: z.object({ nextCursor: text.nullish() }),
});
const results = {
  search: z.object({
    items,
    preferredAreaId: id.optional(),
    notice: text.optional(),
    filters: searchFilters,
  }),
  advice: z.object({
    filters: searchFilters.optional(),
    total: z.int().nonnegative().optional(),
    items,
    answer: text,
    recommendations: z.array(
      z.object({
        listingId: id,
        reasons: z.array(text),
        limitations: z.array(text),
      }),
    ),
  }),
  compare: z.object({
    items: items.min(2).max(3),
    criteria: z.array(
      z.object({
        name: text,
        values: z.array(z.object({ listingId: id, value: text })),
      }),
    ),
    differences: z.array(text),
    recommendation: text,
  }),
  describe: z.object({
    title: text,
    description: text,
    categoryId: id.optional(),
    warnings: z.array(text),
  }),
  usage: z.object({
    remaining: z.int().min(0).max(20),
    limit: z.literal(20),
    resetAt: z.iso.datetime(),
  }),
};
export type Result = {
  [K in keyof typeof results]: z.infer<(typeof results)[K]>;
};
export type Item = z.infer<typeof card>;
export type Repository = <K extends keyof Result>(
  mode: K,
  body: unknown,
  signal: AbortSignal,
) => Promise<Result[K]>;
export function repository(api: AxiosInstance): Repository {
  return async <K extends keyof Result>(
    mode: K,
    body: unknown,
    signal: AbortSignal,
  ) => {
    let data = body;
    if (mode === "describe") {
      if (
        !body ||
        typeof body !== "object" ||
        !("consent" in body) ||
        body.consent !== true ||
        !("uri" in body) ||
        typeof body.uri !== "string"
      )
        throw Error();
      const uri = body.uri,
        form = new FormData();
      form.append("consent", "true");
      if (Platform.OS === "web")
        form.append(
          "image",
          await (await fetch(uri, { signal })).blob(),
          "photo.jpg",
        );
      else
        form.append("image", {
          uri,
          type: "image/jpeg",
          name: "photo.jpg",
        } as unknown as Blob);
      data = form;
    }
    const response = await api.request({
      url: "/ai/" + mode,
      method: mode === "usage" ? "GET" : "POST",
      data,
      signal,
      headers: {
        "X-Platform": Platform.OS,
        ...(mode === "describe"
          ? { "Content-Type": "multipart/form-data" }
          : {}),
      },
    });
    const envelope = z
      .object({ requestId: text, data: z.unknown() })
      .parse(response.data);
    return results[mode].parse(envelope.data) as Result[K];
  };
}
