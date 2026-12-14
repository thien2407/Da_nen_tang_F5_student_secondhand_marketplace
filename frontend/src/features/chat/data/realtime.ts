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
      payload: { eventId: string; recipientId: string; type?: string };
    }
  | {
      name: "notification.read.changed";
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
  rights?: () => Promise<unknown>;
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
    for (const action of actions) {
      const attempt = async (n: number) => {
        if (closed || signal.aborted) return;
        try {
          await action();
        } catch {
          if (n < 2 && !closed && !signal.aborted)
            setTimeout(() => void attempt(n + 1), 1000 * 2 ** n);
        }
      };
      void attempt(0);
    }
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
      if (
        name === "notification.created" &&
        (payload.type === "USER_RESTRICTED" || payload.type === "USER_RESTORED")
      ) {
        run([
          refresh.notifications,
          refresh.inbox,
          () => refresh.thread(),
          ...(refresh.rights ? [refresh.rights] : []),
        ]);
        return;
      }
      if (
        name === "notification.created" ||
        name === "notification.read.changed"
      )
        run([refresh.notifications]);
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

export function recoverSocket(
  signal: AbortSignal,
  renew: () => Promise<void>,
  connect: () => void,
  online: () => boolean,
  delay = (fn: () => void, ms: number) => {
    const id = setTimeout(fn, ms);
    return () => clearTimeout(id);
  },
) {
  let pending = false,
    busy = false,
    tries = 0,
    expired = false,
    cancel: (() => void) | undefined;
  const reset = () => {
    cancel?.();
    pending = false;
    tries = 0;
  };
  signal.addEventListener("abort", reset, { once: true });
  async function retry() {
    if (
      signal.aborted ||
      expired ||
      busy ||
      !pending ||
      !online() ||
      tries >= 4
    )
      return;
    cancel?.();
    busy = true;
    tries++;
    try {
      await renew();
      if (!signal.aborted && pending) connect();
    } catch (e) {
      if ([401, 403].includes((e as { status?: number })?.status ?? 0)) {
        expired = true;
        return;
      }
      if (!signal.aborted && tries < 4)
        cancel = delay(() => void retry(), 1000 * 2 ** (tries - 1));
    } finally {
      busy = false;
    }
  }
  return {
    reset,
    rejected() {
      pending = true;
      void retry();
    },
    resume() {
      if (pending) {
        tries = 0;
        void retry();
      }
    },
  };
}
