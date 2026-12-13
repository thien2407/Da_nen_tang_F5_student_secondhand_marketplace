export type FilterValues = {
  search: string;
  school: string;
  area: string;
  categoryId: string | null;
  condition: string;
  sort: string;
  minPrice: string;
  maxPrice: string;
};
export function priceProblem({
  minPrice: a,
  maxPrice: b,
}: Pick<FilterValues, "minPrice" | "maxPrice">) {
  if (
    [a, b].some(
      (x) => x !== "" && (!/^\d+$/.test(x) || !Number.isSafeInteger(Number(x))),
    )
  )
    return "Nhập giá bằng số nguyên không âm hợp lệ.";
  if (a && b && Number(a) > Number(b))
    return "Giá tối thiểu không được lớn hơn giá tối đa.";
  return "";
}
