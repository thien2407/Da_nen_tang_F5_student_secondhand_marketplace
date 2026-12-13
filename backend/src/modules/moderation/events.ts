import { randomUUID } from "node:crypto";
import type { PrismaClient } from "@prisma/client";
import type { Tx } from "../auth/service";

export type Event = { eventId: string; targetId: string } & (
  | { name: "notification.created"; recipientId: string }
  | { name: "account.status.changed"; recipientId: string }
  | { name: "listing.changed"; version: number }
);
export type Publish = (event: Event) => Promise<void>;
export type Context = { tx: Tx; actorId: string; events: Event[] };
export async function scope(tx: Tx, id: string, admin: boolean) {
  if (admin) await tx.$executeRaw`SET LOCAL ROLE vku_moderation`;
  else await tx.$executeRaw`SET LOCAL ROLE vku_report`;
  await tx.$queryRaw`SELECT set_config('vku.account_id', ${id}, true)`;
}
export function jobRead<T>(db: PrismaClient, query: (tx: Tx) => Promise<T>) {
  return db.$transaction(async (tx) => {
    await scope(tx, "", true);
    return query(tx);
  });
}
export async function change<T>(
  db: PrismaClient,
  actorId: string,
  work: (ctx: Context) => Promise<T>,
  publish?: Publish,
  admin = true,
) {
  const events: Event[] = [];
  const result = await db.$transaction(async (tx) => {
    await scope(tx, actorId, admin);
    const data = await work({ tx, actorId, events });
    // PostgreSQL delivers NOTIFY only on commit. REST remains the durable source.
    if (!publish)
      for (const e of events)
        await tx.$queryRaw`SELECT pg_notify('moderation_events',${JSON.stringify(e)})::text`;
    return data;
  });
  if (publish) await Promise.allSettled(events.map(async (e) => publish(e)));
  return result;
}
export async function notify(
  { tx, events }: Context,
  recipientId: string,
  type: string,
  targetId: string,
) {
  const eventId = randomUUID();
  if (process.env.EXPO_PUSH_ENABLED === "true")
    await tx.$executeRaw`SET LOCAL vku.push_enabled = 'true'`;
  await tx.notification.create({
    data: { recipientId, type, targetId, eventId },
  });
  events.push({ eventId, name: "notification.created", recipientId, targetId });
}
// No report ID, reporter, evidence or decision text is sent to the seller.
export function sellerNotice(
  ctx: Context,
  sellerId: string,
  action: "LISTING_WARNED" | "LISTING_REMOVED" | "LISTING_RESTORED",
  listingId: string,
) {
  return notify(ctx, sellerId, action, listingId);
}
