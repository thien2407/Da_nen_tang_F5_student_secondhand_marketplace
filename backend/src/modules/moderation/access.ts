import type { Tx } from "../auth/service";
export function active(now: Date) {
  return { restoredAt: null, OR: [{ endsAt: null }, { endsAt: { gt: now } }] };
}
export async function currentRestriction(
  tx: Tx,
  accountId: string,
  at = new Date(),
) {
  return tx.restriction.findFirst({
    where: { accountId, ...active(at) },
    select: { id: true as const, endsAt: true as const, reason: true as const },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });
}
