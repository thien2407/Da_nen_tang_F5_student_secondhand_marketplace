export function marketEdges(results: boolean) {
  return results
    ? (["top", "left", "right", "bottom"] as const)
    : (["top", "left", "right"] as const);
}
