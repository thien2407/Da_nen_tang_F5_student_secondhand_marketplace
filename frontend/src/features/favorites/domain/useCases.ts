export type ListingSnapshot = Readonly<{
  id: string;
  title: string;
  availability?: "SOLD";
  priceVnd: number;
  description?: string;
  cachedUri?: string;
  photoIds?: readonly string[];
}>;

export type FavoriteServerState = Readonly<{
  listingId: string;
  present: boolean;
  version: number;
  revision: string;
  deletedAt: string | null;
}>;

export type QueuedFavorite = Readonly<{
  operationId: string;
  listingId: string;
  present: boolean;
  deviceId: string;
  sequence: number;
  baseVersion: number;
  retryCount: number;
}>;

export interface FavoritesStore {
  checkpoint(accountId: string): Promise<string>;
  applyPage(
    accountId: string,
    items: readonly FavoriteServerState[],
  ): Promise<void>;
  claim(accountId: string, now: number): Promise<QueuedFavorite | null>;
  acknowledge(
    accountId: string,
    operationId: string,
    value: FavoriteServerState,
  ): Promise<void>;
  discardMissing(accountId: string, item: QueuedFavorite): Promise<void>;
  reject(
    accountId: string,
    operationId: string,
    failure: {
      code: string;
      retryAt?: number;
      current?: FavoriteServerState;
    },
  ): Promise<void>;
}

export interface FavoritesRemote {
  changes(
    accountId: string,
    afterRevision: string,
    cursor: string | undefined,
    signal: AbortSignal,
  ): Promise<{
    items: FavoriteServerState[];
    nextCursor: string | null;
  }>;
  set(
    accountId: string,
    listingId: string,
    change: {
      present: boolean;
      deviceId: string;
      sequence: number;
      operationId: string;
      version: number;
    },
    signal: AbortSignal,
  ): Promise<Omit<FavoriteServerState, "listingId" | "deletedAt">>;
}

function errorInfo(error: unknown) {
  const candidate = error as {
    code?: unknown;
    current?: FavoriteServerState;
    status?: number;
  } | null;
  return {
    code: typeof candidate?.code === "string" ? candidate.code : "NETWORK",
    status: candidate?.status,
    current: candidate?.current,
  };
}

export function favoriteSync(
  store: FavoritesStore,
  remote: FavoritesRemote,
  now = Date.now,
) {
  let active: Promise<void> | null = null;

  async function run(accountId: string, signal: AbortSignal) {
    if (signal.aborted) return;
    const afterRevision = await store.checkpoint(accountId);
    let cursor: string | undefined;
    do {
      if (signal.aborted) return;
      const page = await remote.changes(
        accountId,
        afterRevision,
        cursor,
        signal,
      );
      if (signal.aborted) return;
      await store.applyPage(accountId, page.items);
      cursor = page.nextCursor ?? undefined;
    } while (cursor);

    while (!signal.aborted) {
      const item = await store.claim(accountId, now());
      if (!item || signal.aborted) return;
      let result: Omit<FavoriteServerState, "listingId" | "deletedAt">;
      try {
        result = await remote.set(
          accountId,
          item.listingId,
          {
            operationId: item.operationId,
            deviceId: item.deviceId,
            sequence: item.sequence,
            present: item.present,
            version: item.baseVersion,
          },
          signal,
        );
      } catch (error) {
        if (signal.aborted) return;
        const failure = errorInfo(error);
        if (failure.status === 404 && failure.code === "NOT_FOUND") {
          await store.discardMissing(accountId, item);
          continue;
        }
        // A new authenticated session resumes the same operation, including its version.
        if (failure.status === 401) throw error;
        const transient =
          failure.code === "NETWORK" ||
          failure.status === 429 ||
          (failure.status ?? 0) >= 500;
        const delay = Math.min(
          300000,
          1000 * 2 ** Math.min(12, item.retryCount) +
            (item.retryCount ? Math.floor(Math.random() * 250) : 0),
        );
        await store.reject(accountId, item.operationId, {
          code: failure.code,
          current: failure.current,
          retryAt: transient ? now() + delay : undefined,
        });
        return;
      }
      if (signal.aborted) return;
      await store.acknowledge(accountId, item.operationId, {
        ...result,
        listingId: item.listingId,
        deletedAt: null,
      });
    }
  }

  return (accountId: string, signal: AbortSignal) => {
    const previous = active;
    const next = (previous?.catch(() => {}) ?? Promise.resolve()).then(() =>
      run(accountId, signal),
    );
    active = next;
    return next.finally(() => {
      if (active === next) active = null;
    });
  };
}
