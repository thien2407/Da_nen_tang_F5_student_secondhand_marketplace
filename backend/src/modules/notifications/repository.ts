import type { Notification, Prisma } from "@prisma/client";

export type NoticeEvent = {
  recipientId: string;
  eventId: string;
  type: string;
  targetId: string;
};

export function noticeView(row: Notification) {
  return {
    notificationId: row.id,
    eventId: row.eventId,
    type: row.type,
    targetId: row.targetId,
    createdAt: row.createdAt.toISOString(),
    readAt: row.readAt?.toISOString() ?? null,
  };
}

export async function storeNotification(
  tx: Prisma.TransactionClient,
  event: NoticeEvent,
) {
  const { recipientId, eventId } = event;
  if (process.env.EXPO_PUSH_ENABLED === "true")
    await tx.$executeRaw`SET LOCAL vku.push_enabled = 'true'`;
  await tx.notification.createMany({ data: [event], skipDuplicates: true });
  return tx.notification.findUniqueOrThrow({
    where: { recipientId_eventId: { recipientId, eventId } },
  });
}
