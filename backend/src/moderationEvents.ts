import { moderationNoticeBridge } from "./modules/notifications/bridge";
import { noticeView } from "./modules/notifications/repository";
import { withActor } from "./db/communication";
import type { PrismaClient } from "@prisma/client";
import type { Publish } from "./modules/moderation/events";
import type { Publisher } from "./modules/chat/delivery";
export function moderationEvents(
  db: PrismaClient,
  publish: Publisher,
): Publish {
  const bridge = moderationNoticeBridge(async (recipientId, eventId) => {
    const row = await withActor(db, recipientId, (tx) =>
      tx.notification.findUnique({
        where: { recipientId_eventId: { recipientId, eventId } },
      }),
    );
    return row ? noticeView(row) : null;
  }, publish);
  return async (e) => {
    if (e.name === "notification.created") await bridge(e);
    else
      await db.$queryRaw`SELECT pg_notify('moderation_events',${JSON.stringify(e)})::text`;
  };
}
