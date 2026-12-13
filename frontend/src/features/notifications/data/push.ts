type Identity = { accountId: string; sessionId: string };
type Registration = {
  installationId: string;
  expoPushToken: string;
  platform: "ANDROID" | "IOS";
};
type PushPlatform = {
  permission: () => Promise<"granted" | "denied" | "undetermined">;
  ask: () => Promise<boolean>;
  registration: () => Promise<Registration>;
};

export async function registerPushForSession(
  platform: PushPlatform,
  register: (input: Registration, signal: AbortSignal) => Promise<void>,
  signal: AbortSignal,
  onDenied?: () => Promise<void>,
) {
  if (signal.aborted) return false;
  const status = await platform.permission();
  if (signal.aborted) return false;
  if (status === "denied") {
    await onDenied?.();
    return false;
  }
  if (status === "undetermined" && !(await platform.ask())) return false;
  if (signal.aborted) return false;
  const input = await platform.registration();
  if (signal.aborted) return false;
  await register(input, signal);
  return !signal.aborted;
}

export async function openPushTarget<T>(
  session: Identity & { signal: AbortSignal },
  notificationId: string,
  addressedTo: Identity,
  resolve: (notificationId: string, signal: AbortSignal) => Promise<T | null>,
  open: (target: T) => void,
) {
  if (
    session.signal.aborted ||
    addressedTo.accountId !== session.accountId ||
    addressedTo.sessionId !== session.sessionId
  )
    return false;
  const target = await resolve(notificationId, session.signal);
  if (session.signal.aborted || target === null) return false;
  open(target);
  return true;
}

export function registrationLoop(
  signal: AbortSignal,
  register: () => Promise<void>,
  online: () => boolean,
) {
  let active = false,
    requested = false,
    retries = 0,
    timer: ReturnType<typeof setTimeout> | undefined;
  async function drain() {
    if (active || signal.aborted || !online()) return;
    active = true;
    try {
      while (requested && !signal.aborted && online()) {
        requested = false;
        try {
          await register();
          retries = 0;
        } catch (e) {
          if (
            signal.aborted ||
            [401, 403, 409].includes((e as { status?: number })?.status ?? 0)
          )
            break;
          if (!requested && retries < 5)
            timer = setTimeout(schedule, 1000 * 2 ** retries++);
        }
      }
    } finally {
      active = false;
    }
  }
  function schedule() {
    clearTimeout(timer);
    requested = true;
    void drain();
  }
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  return schedule;
}

export function pushOpener() {
  const pending = new Set<string>(),
    opened = new Set<string>();
  return async (id: string, open: () => Promise<boolean>) => {
    if (pending.has(id) || opened.has(id)) return;
    pending.add(id);
    try {
      const ok = await open();
      if (ok) {
        opened.add(id);
        if (opened.size > 256) opened.delete(opened.values().next().value!);
      }
      return ok;
    } finally {
      pending.delete(id);
    }
  };
}
