import type { Tx } from "../auth/service";
export function active(now: Date) {
  return { restoredAt: null, OR: [{ endsAt: null }, { endsAt: { gt: now } }] };
}
