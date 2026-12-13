export function toggleComparison(ids: string[], id: string) {
  if (ids.includes(id)) return ids.filter((x) => x !== id);
  return ids.length >= 3 ? ids : [...ids, id];
}
