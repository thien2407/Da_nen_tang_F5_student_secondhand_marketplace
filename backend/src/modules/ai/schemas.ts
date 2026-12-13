import { z } from "zod";
const question = z.string().trim().min(1).max(500);
const ids = z.array(z.uuid()).refine((v) => new Set(v).size === v.length);
export const search = z.strictObject({ question });
export const advice = search.extend({
  context: z
    .array(
      z.strictObject({ question, answer: z.string().trim().min(1).max(1500) }),
    )
    .max(6)
    .optional(),
  selectedListingIds: ids.max(5).optional(),
});
export const compare = z.strictObject({
  listingIds: ids.min(2).max(3),
  purpose: question.optional(),
});
const label = z.string().trim().min(1).max(160);
export const intent = z.strictObject({
  keyword: label.optional(),
  category: label.optional(),
  school: label.optional(),
  area: label.optional(),
  minPrice: z.int().nonnegative().optional(),
  maxPrice: z.int().nonnegative().optional(),
  condition: z.enum(["NEW", "LIKE_NEW", "GOOD", "FAIR", "POOR"]).optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).optional(),
});
export const ranking = z.strictObject({
  order: ids.min(1).max(5),
  priority: z.enum(["price", "condition", "location", "relevance"]),
});
export const draft = z.strictObject({
  title: label.max(120),
  description: z.string().trim().min(1).max(1500),
  category: label.optional(),
});
export function jsonSchema(schema: z.ZodType) {
  const result = z.toJSONSchema(schema);
  delete result.$schema;
  return result;
}
