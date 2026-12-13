import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { uniqueNotifications } from "../domain/useCases";
import type { notificationsApi } from "./api";

export function useNotificationQueries(
  accountId: string,
  api: ReturnType<typeof notificationsApi>,
  unreadOnly: boolean,
  type?: string,
) {
  const cache = useQueryClient();
  const key = ["tv2", "notifications", accountId] as const;
  const feed = useInfiniteQuery({
    queryKey: [...key, "feed", unreadOnly, type],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam, signal }) =>
      api.list({ unreadOnly, type, cursor: pageParam }, signal),
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const count = useQuery({
    queryKey: [...key, "unread"],
    queryFn: ({ signal }) => api.unreadCount(signal),
  });
  function invalidate() {
    return cache.invalidateQueries({ queryKey: key });
  }
  const read = useMutation({
    mutationFn: (id: string) => api.read(id),
    onSuccess: invalidate,
  });
  const readAll = useMutation({
    mutationFn: () => api.readAll(),
    onSuccess: invalidate,
  });
  const items = uniqueNotifications(
    feed.data?.pages.flatMap((page) => page.items) ?? [],
  );
  return { feed, count, items, read, readAll };
}
