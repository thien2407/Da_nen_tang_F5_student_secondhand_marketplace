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

export function rememberRecovery(address?: string) {
  try {
    if (address?.trim()) {
      sessionStorage.setItem(recoveryKey, JSON.stringify({
        address: address.trim(), until: Date.now() + 900000,
      }));
    } else sessionStorage.removeItem(recoveryKey);
  } catch { /* Recovery still works without browser storage. */ }
}

export function recoveryEmail(): string | undefined {
  try {
    const item = JSON.parse(sessionStorage.getItem(recoveryKey) ?? "null");
    const remaining = item?.until - Date.now();
    if (remaining > 0 && remaining <= 900000 && typeof item.address === "string")
      return item.address;
  } catch { /* Ignore unavailable or invalid storage. */ }
  rememberRecovery();
}
