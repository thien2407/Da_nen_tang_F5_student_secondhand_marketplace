import { Prisma, type ListingStatus } from "@prisma/client";
import type { Tx } from "../auth/service";

export type ChatRow = {
  conversationId: string;
  listingId: string;
  otherAccountId: string;
  listingStatus: ListingStatus;
  activityAt: Date;
  context: unknown;
  preview: string | null;
  unreadCount: bigint;
};

export function conversationRows(
  tx: Tx,
  accountId: string,
  take: number,
  cursor: { time: Date; id: string } | null,
) {
  const boundary = cursor
    ? Prisma.sql`AND (coalesce(activity."createdAt", c."createdAt"), c.id) < (${cursor.time}, ${cursor.id}::uuid)`
    : Prisma.empty;
  return tx.$queryRaw<ChatRow[]>(Prisma.sql`
    SELECT c.id AS "conversationId", c."listingId",
      CASE WHEN c."buyerId"=${accountId}::uuid THEN c."sellerId" ELSE c."buyerId" END AS "otherAccountId",
      l.status AS "listingStatus", coalesce(activity."createdAt", c."createdAt") AS "activityAt",
      ctx.context,activity.preview,unread.n AS "unreadCount"
    FROM "Membership" m
    JOIN "Chat" c ON c.id=m."chatId"
    JOIN public.vku_chat_context ctx ON ctx.id=c.id JOIN "Listing" l ON l.id=c."listingId"
    LEFT JOIN "Message" watermark ON watermark.id=m."lastReadMessageId" AND watermark."chatId"=c.id
    LEFT JOIN LATERAL (
      SELECT "createdAt",coalesce(left(text,120),'Ảnh đính kèm') AS preview FROM "Message" WHERE "chatId"=c.id ORDER BY "createdAt" DESC, id DESC LIMIT 1
    ) activity ON true
    CROSS JOIN LATERAL (
      SELECT count(*) AS n FROM "Message" item WHERE item."chatId"=c.id
        AND item."senderId"<>m."accountId"
        AND (watermark.id IS NULL OR (item."createdAt", item.id) > (watermark."createdAt", watermark.id))
    ) unread
    WHERE m."accountId"=${accountId}::uuid AND (m."hiddenAt" IS NULL OR activity."createdAt" > m."hiddenAt") ${boundary}
    ORDER BY "activityAt" DESC, c.id DESC LIMIT ${take}
  `);
}

export async function unreadAfter(
  tx: Tx,
  chatId: string,
  accountId: string,
  watermark: { id: string; createdAt: Date } | null,
) {
  return tx.message.count({
    where: {
      chatId,
      senderId: { not: accountId },
      ...(watermark
        ? {
            OR: [
              { createdAt: { gt: watermark.createdAt } },
              { createdAt: watermark.createdAt, id: { gt: watermark.id } },
            ],
          }
        : {}),
    },
  });
}
