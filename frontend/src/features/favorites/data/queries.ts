import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ListingSnapshot } from "../domain/useCases";
import type { sqliteFavorites } from "./sqlite";

type Store = ReturnType<typeof sqliteFavorites>;

export function useFavoriteQueries(
  accountId: string,
  store: Store,
  operationId: () => string,
  scheduleSync: () => void,
) {
  const queryClient = useQueryClient();
  const key = ["tv2", "favorites", accountId] as const;
  const items = useQuery({
    queryKey: key,
    queryFn: () => store.items(accountId),
  });
  const viewed = useQuery({
    queryKey: ["tv2", "viewed", accountId],
    queryFn: () => store.viewed(accountId),
  });

  function scheduled() {
    void queryClient.invalidateQueries({ queryKey: key });
    scheduleSync();
  }
  const toggle = useMutation({
    mutationFn: ({
      listingId,
      present,
      snapshot,
    }: {
      listingId: string;
      present: boolean;
      snapshot?: ListingSnapshot;
    }) => store.enqueue(accountId, operationId(), listingId, present, snapshot),
    onSuccess: scheduled,
  });
  const retry = useMutation({
    mutationFn: (id: string) => store.retry(accountId, id, operationId()),
    onSuccess: scheduled,
  });
  return { items, viewed, toggle, retry };
}
