import type { QueryClient } from "@tanstack/react-query";
import { notificationQueryKey } from "../../notifications/data/queries";
import { followCommunication } from "./realtime";

export function chatQueryKey(accountId: string, sessionId: string) {
  return ["tv2", "chat", accountId, sessionId] as const;
}

export function bindCommunicationQueries(
  cache: QueryClient,
  session: { accountId: string; sessionId: string; signal: AbortSignal },
  transport: Parameters<typeof followCommunication>[0],
) {
  const chat = chatQueryKey(session.accountId, session.sessionId);
  const notice = notificationQueryKey(session.accountId, session.sessionId);
  return followCommunication(transport, session.accountId, session.signal, {
    inbox: () =>
      cache.invalidateQueries(
        { queryKey: [...chat, "inbox"] },
        { throwOnError: true },
      ),
    thread: (id) =>
      cache.invalidateQueries(
        {
          queryKey: id ? [...chat, "thread", id] : [...chat, "thread"],
        },
        { throwOnError: true },
      ),
    rights: () =>
      cache.invalidateQueries(
        { queryKey: ["moderation", "identity", session.accountId] },
        { throwOnError: true },
      ),
    notifications: () =>
      cache.invalidateQueries({ queryKey: notice }, { throwOnError: true }),
  });
}
