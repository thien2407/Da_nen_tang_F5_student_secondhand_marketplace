type Receipt = { ref: string; sent: number };
type Pending = Receipt & { address: string; earlier: Receipt[] };
const pendingKey = "vku:pending-email";
const prefix = "vku:verified:";
const lifetime = 24 * 60 * 60 * 1000;

export function newPending(ref: unknown, email: string, previous?: Pending): Pending | undefined {
  const address = email.trim().toLowerCase();
  if (typeof ref !== "string" || !/^[a-f0-9]{64}$/.test(ref))
    return previous?.address === address ? previous : undefined;
  const sent = Date.now();
  const earlier = previous?.address === address
    ? [...previous.earlier, { ref: previous.ref, sent: previous.sent }]
        .filter(entry => sent - entry.sent < lifetime).slice(-287)
    : [];
  return { ref, address, sent, earlier };
}

export function cooldown(item: Pending, now: number) {
  const entries = [...item.earlier, item];
  if (entries.length < 3) return 0;
  return Math.max(0, Math.ceil((entries[entries.length - 3].sent + 900000 - now) / 1000));
}

export function matchesReceipt(item: Pending, ref: unknown) {
  const now = Date.now();
  return [...item.earlier, item].some(entry =>
    entry.ref === ref && now - entry.sent < lifetime);
}

export function rememberEmail(value?: Pending) {
  try {
    if (value) sessionStorage.setItem(pendingKey, JSON.stringify(value));
    else sessionStorage.removeItem(pendingKey);
  } catch { /* Private browsing may disable storage. */ }
}

export function pendingEmail(): Pending | undefined {
  try {
    const item = JSON.parse(sessionStorage.getItem(pendingKey) ?? "null");
    if (!item) return;
    const age = Date.now() - item.sent;
    if (typeof item.address === "string" && typeof item.ref === "string" &&
        /^[a-f0-9]{64}$/.test(item.ref) && Number.isFinite(item.sent) &&
        age >= 0 && age < lifetime) {
      const earlier = Array.isArray(item.earlier) ? item.earlier.filter((r: Receipt) =>
        typeof r?.ref === "string" && /^[a-f0-9]{64}$/.test(r.ref) &&
        Number.isFinite(r.sent) && r.sent <= item.sent && Date.now() - r.sent < lifetime) : [];
      return { ...item, earlier };
    }
  } catch { /* Discard malformed entries. */ }
  rememberEmail();
}

// Store only a server-generated correlation reference and time. This is a UI
// hint for suspended tabs, never proof of identity or a login credential.
export function recordReceipt(ref: string) {
  if (!/^[a-f0-9]{64}$/.test(ref)) return;
  try {
    const now = Date.now();
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix) && Number(localStorage.getItem(key)) <= now - lifetime)
        localStorage.removeItem(key);
    }
    localStorage.setItem(prefix + ref, String(now));
  } catch { /* BroadcastChannel can still deliver live updates. */ }
}

export function received(item: Pending) {
  try {
    return [...item.earlier, item].some(entry => {
      const at = Number(localStorage.getItem(prefix + entry.ref));
      return at >= entry.sent && at <= Date.now() && Date.now() - entry.sent < lifetime;
    });
  } catch { return false; }
}

const recoveryKey = "vku:recovery-waiting";

const resetTTL = 900000;
export function pendingRecovery(): Pending | undefined {
  try {
    const item = JSON.parse(sessionStorage.getItem(recoveryKey) ?? "null");
    const valid = (r: Receipt) => typeof r?.ref === "string" &&
      /^[a-f0-9]{64}$/.test(r.ref) && Number.isFinite(r.sent) &&
      r.sent <= Date.now() && Date.now() - r.sent < resetTTL;
    if (valid(item) && typeof item.address === "string" && Array.isArray(item.earlier))
      return {...item, earlier: item.earlier.filter(valid)};
    sessionStorage.removeItem(recoveryKey);
  } catch { /* Session storage is optional. */ }
}

export function rememberRecovery(address?: string, ref?: unknown) {
  const item = address ? newPending(ref, address, pendingRecovery()) : undefined;
  try {
    if (item) sessionStorage.setItem(recoveryKey, JSON.stringify(item));
    else sessionStorage.removeItem(recoveryKey);
  } catch { /* Keep the current page usable. */ }
  return item;
}

export function recoveryEmail() {
  return pendingRecovery()?.address;
}

export function shareRecovery(item: Pending) {
  if (typeof BroadcastChannel === "undefined") return;
  const channels = [...new Set([item, ...item.earlier].map(r => r.ref))].map(ref => {
    const channel = new BroadcastChannel("vku:reset:" + ref);
    channel.onmessage = event => {
      if (event.data === "request" && item.earlier.concat(item).some(r =>
        r.ref === ref && Date.now() - r.sent < resetTTL))
        channel.postMessage({address: item.address});
    };
    return channel;
  });
  return () => channels.forEach(channel => channel.close());
}

export function requestRecovery(token: string, fill: (address: string) => void) {
  if (typeof BroadcastChannel === "undefined" || !globalThis.crypto?.subtle ||
      !/^[a-zA-Z0-9_-]{43}$/.test(token)) return;
  let closed = false;
  let channel: BroadcastChannel | undefined;
  const close = () => { closed = true; channel?.close(); };
  void crypto.subtle.digest("SHA-256", new TextEncoder().encode("recovery-ref:" + token))
    .then(bytes => {
      if (closed) return;
      const ref = Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2,"0")).join("");
      channel = new BroadcastChannel("vku:reset:" + ref);
      channel.onmessage = event => {
        if (!closed && typeof event.data?.address === "string") {
          fill(event.data.address);
          close();
        }
      };
      channel.postMessage("request");
    }).catch(close);
  const timer = setTimeout(close, 5000);
  return () => { clearTimeout(timer); close(); };
}
