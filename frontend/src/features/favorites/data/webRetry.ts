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
