type Runner = (accountId: string, signal: AbortSignal) => Promise<void>;
type Options = {
  run: Runner;
  nextRetryAt: (accountId: string) => Promise<number | null>;
  changed: (accountId: string) => void;
  failed: (error: unknown) => void;
  now?: () => number;
  after?: (callback: () => void, delay: number) => () => void;
};

export function createFavoriteLifecycle({
  run,
  nextRetryAt,
  changed,
  failed,
  now = Date.now,
  after = (callback, delay) => {
    const id = setTimeout(callback, delay);
    return () => clearTimeout(id);
  },
}: Options) {
  let account: string | null = null;
  let online = false;
  let session = new AbortController();
  let stopTimer: (() => void) | undefined;
  let running = false;
  let requested = false;

  function schedule() {
    if (!account || !online) return;
    requested = true;
    stopTimer?.();
    stopTimer = undefined;
    if (!running) void drain();
  }

  async function drain() {
    running = true;
    try {
      while (requested && account && online) {
        requested = false;
        const id = account;
        const signal = session.signal;
        try {
          await run(id, signal);
          if (signal.aborted) continue;
          changed(id);
          const due = await nextRetryAt(id);
          if (!signal.aborted && online && !requested && due !== null)
            stopTimer = after(schedule, Math.max(1000, due - now()));
        } catch (error) {
          if (!signal.aborted) {
            changed(id);
            failed(error);
            if (
              online &&
              !requested &&
              (error as { status?: number } | null)?.status !== 401
            )
              stopTimer = after(schedule, 5000);
          }
        }
      }
    } finally {
      running = false;
    }
  }

  function update(nextAccount: string | null, connected: boolean) {
    if (account === nextAccount && online === connected) return;
    stopTimer?.();
    stopTimer = undefined;
    session.abort();
    session = new AbortController();
    account = nextAccount;
    online = connected;
    requested = false;
    schedule();
  }

  return {
    update,
    schedule,
    resume: schedule,
    dispose: () => update(null, false),
  };
}
