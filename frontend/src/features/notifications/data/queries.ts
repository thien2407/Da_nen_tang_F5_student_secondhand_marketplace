import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { uniqueNotifications } from "../domain/useCases";
import type { notificationsApi } from "./api";

export function notificationQueryKey(accountId: string, sessionId?: string) {
  return ["tv2", "notifications", accountId, sessionId] as const;
}

export function useNotificationQueries(
  accountId: string,
  api: Pick<
    ReturnType<typeof notificationsApi>,
    "list" | "unreadCount" | "read" | "readAll"
  >,
  unreadOnly: boolean,
  type?: string,
  session?: { id: string; signal: AbortSignal },
) {
  const cache = useQueryClient();
  const key = notificationQueryKey(accountId, session?.id);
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
    mutationFn: (id: string) => api.read(id, session?.signal),
    onSuccess: invalidate,
  });
  const readAll = useMutation({
    mutationFn: () => api.readAll(session?.signal),
    onSuccess: invalidate,
  });
  const items = uniqueNotifications(
    feed.data?.pages.flatMap((page) => page.items) ?? [],
  );
  return { feed, count, items, read, readAll };
}
