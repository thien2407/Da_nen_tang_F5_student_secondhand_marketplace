import { writeFavorite } from "./writeLock";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ListingSnapshot } from "../domain/useCases";
import type { sqliteFavorites } from "./sqlite";

export function favoriteQueryKey(accountId: string) {
  return ["tv2", "favorites", accountId] as const;
}

type Store = ReturnType<typeof sqliteFavorites>;

export function useFavoriteQueries(
  accountId: string,
  store: Store,
  operationId: () => string,
  scheduleSync: () => void,
) {
  const queryClient = useQueryClient();
  const key = favoriteQueryKey(accountId);
  const items = useQuery({
    networkMode: "always",
    queryKey: key,
    queryFn: () => store.items(accountId),
  });
  const viewed = useQuery({
    networkMode: "always",
    queryKey: ["tv2", "viewed", accountId],
    queryFn: () => store.viewed(accountId),
  });

  function scheduled() {
    void queryClient.invalidateQueries({ queryKey: key });
    scheduleSync();
  }
  const toggle = useMutation({
    networkMode: "always",
    mutationFn: ({
      listingId,
      present,
      snapshot,
    }: {
      listingId: string;
      present: boolean;
      snapshot?: ListingSnapshot;
    }) =>
      writeFavorite(accountId, listingId, async () => {
        await store.enqueue(
          accountId,
          operationId(),
          listingId,
          present,
          snapshot,
        );
        scheduleSync();
        await queryClient.invalidateQueries({ queryKey: key });
      }),
  });
  const retry = useMutation({
    networkMode: "always",
    mutationFn: (id: string) => store.retry(accountId, id, operationId()),
    onSuccess: scheduled,
  });
  const accept = useMutation({
    networkMode: "always",
    mutationFn: (id: string) => store.acceptServer(accountId, id),
    onSuccess: scheduled,
  });
  return { items, viewed, toggle, retry, accept };
}
