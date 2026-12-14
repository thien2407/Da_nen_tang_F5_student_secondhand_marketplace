export function transientFavoriteError(error: unknown) {
  const e = error as { status?: number; code?: string } | undefined;
  return (
    [502, 503, 504].includes(e?.status ?? 0) ||
    (!e?.status &&
      ["NETWORK", "ERR_NETWORK", "ETIMEDOUT", "ECONNABORTED"].includes(
        e?.code ?? "",
      ))
  );
}
export function retryFavorite(failures: number, error: unknown) {
  return failures < 2 && transientFavoriteError(error);
}
export function retryDelay(attempt: number) {
  return 700 * 2 ** attempt;
}

// A failed snapshot can be read again. Never replay a write on HTTP 500.
export function retryFavoriteRead(failures: number, error: unknown) {
  return (
    failures === 0 &&
    ((error as { status?: number } | null)?.status === 500 ||
      transientFavoriteError(error))
  );
}

// The caller scopes the mutation cache to one account and session.
export function finalIntent<T extends { item: { id: string } }>(
  changes: readonly (T | undefined)[],
  id: string,
) {
  for (let i = changes.length - 1; i >= 0; i--) {
    const value = changes[i];
    if (value?.item.id === id) return value;
  }
}
