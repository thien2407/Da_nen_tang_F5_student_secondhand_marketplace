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
) {
  if (signal.aborted) return false;
  const status = await platform.permission();
  if (signal.aborted || status === "denied") return false;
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
