export function preferenceKey(accountId: string) {
  if (!accountId.trim()) throw new Error("An account is required");
  return "vku.theme." + encodeURIComponent(accountId);
}
