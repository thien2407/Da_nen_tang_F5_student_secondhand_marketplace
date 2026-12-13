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

// Called by a trusted producer in the same transaction as the originating write.
export async function saveNotification(
  tx: Prisma.TransactionClient,
  event: NoticeEvent,
) {
  const { recipientId, eventId } = event;
  await tx.notification.createMany({ data: [event], skipDuplicates: true });
  return noticeView(
    await tx.notification.findUniqueOrThrow({
      where: { recipientId_eventId: { recipientId, eventId } },
    }),
  );
}
