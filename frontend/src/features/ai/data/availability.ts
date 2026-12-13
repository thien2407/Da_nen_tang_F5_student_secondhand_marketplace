export function listingState(
  item: { id: string; status?: string } | undefined,
  error: unknown,
) {
  if ((error as { status?: number } | null)?.status === 404)
    return "unavailable";
  if (error || !item) return "unknown";
  return item.status && item.status !== "ACTIVE" ? "unavailable" : "active";
}
export async function checkComparison(
  ids: string[],
  read: (id: string) => Promise<{ id: string; status?: string }>,
) {
  if (ids.length < 2 || ids.length > 3 || new Set(ids).size !== ids.length)
    return "unavailable";
  const states = await Promise.all(
    ids.map(async (id) => {
      try {
        const item = await read(id);
        return item.id === id ? listingState(item, null) : "unavailable";
      } catch (e) {
        return listingState(undefined, e);
      }
    }),
  );
  return states.includes("unavailable")
    ? "unavailable"
    : states.includes("unknown")
      ? "unknown"
      : "active";
}
