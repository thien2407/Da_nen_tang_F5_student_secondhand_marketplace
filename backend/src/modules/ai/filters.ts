import type { z } from "zod";
import type { intent } from "./schemas";
import { prices } from "./price";
import { AiFailure } from "./timeout";
type Ref = { id: string; name: string; shortName?: string };
const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .trim();
export function resolve(list: Ref[], name?: string) {
  if (!name) return;
  const matches = list.filter((x) =>
    [x.name, x.shortName].some((n) => n && fold(n) === fold(name)),
  );
  return matches.length === 1 ? matches[0]?.id : undefined;
}
export function filters(
  input: z.infer<typeof intent>,
  question: string,
  refs: { schools: Ref[]; areas: Ref[]; categories: Ref[] },
) {
  const { school, area, category, ...rest } = input;
  const schoolId = resolve(refs.schools, school),
    areaId = resolve(refs.areas, area),
    categoryId = resolve(refs.categories, category);
  const result = { ...rest, ...prices(question), schoolId, areaId, categoryId };
  if ((result.minPrice ?? 0) > (result.maxPrice ?? Infinity))
    throw new AiFailure(400);
  return {
    result,
    unknown: Boolean(
      (school && !schoolId) || (area && !areaId) || (category && !categoryId),
    ),
  };
}
