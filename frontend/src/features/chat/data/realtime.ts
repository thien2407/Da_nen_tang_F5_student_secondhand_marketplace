export type CommunicationEvent =
  | {
      name: "message.created";
      payload: { eventId: string; conversationId: string };
    }
  | {
      name: "conversation.unread.changed";
      payload: { eventId: string; conversationId: string; recipientId: string };
    }
  | {
      name: "notification.created";
      payload: { eventId: string; recipientId: string };
    };

type Transport = {
  subscribe: (
    listener: (event: CommunicationEvent) => void,
    reconnected: () => void,
  ) => () => void;
};
type Refresh = {
  inbox: () => Promise<unknown>;
  thread: (id?: string) => Promise<unknown>;
  notifications: () => Promise<unknown>;
};

export function followCommunication(
  transport: Transport,
  accountId: string,
  signal: AbortSignal,
  refresh: Refresh,
) {
  if (signal.aborted) return () => {};
  const seen = new Set<string>();
  let closed = false;
  const run = (actions: (() => Promise<unknown>)[]) => {
    void Promise.allSettled(actions.map(async (action) => action()));
  };
  const unsubscribe = transport.subscribe(
    ({ name, payload }) => {
      if (
        closed ||
        signal.aborted ||
        ("recipientId" in payload && payload.recipientId !== accountId)
      )
        return;
      const key = JSON.stringify([name, payload.eventId]);
      if (seen.has(key)) return;
      seen.add(key);
      if (seen.size > 512) seen.delete(seen.values().next().value!);
      if (name === "notification.created") run([refresh.notifications]);
      else if (name === "conversation.unread.changed") run([refresh.inbox]);
      else run([refresh.inbox, () => refresh.thread(payload.conversationId)]);
    },
    () => {
      if (!closed && !signal.aborted)
        run([refresh.inbox, () => refresh.thread(), refresh.notifications]);
    },
  );
  const stop = () => {
    if (closed) return;
    closed = true;
    signal.removeEventListener("abort", stop);
    unsubscribe();
  };
  signal.addEventListener("abort", stop);
  if (signal.aborted) stop();
  return stop;
}
