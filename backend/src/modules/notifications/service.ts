import { publishCommitted, type Publisher } from "../chat/delivery";
import { createHash, randomUUID } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";
import { z } from "zod";
import { withActor } from "../../db/communication";
import { actor, check, route } from "../auth/service";
import { deviceHandlers, type DeviceIntegration } from "./devices";
import { noticeView, storeNotification, type NoticeEvent } from "./repository";

export type NotificationView = ReturnType<typeof noticeView>;

// The producer supplies its transaction so the write commits with the originating action.
export async function saveNotification(
  tx: Prisma.TransactionClient,
  event: NoticeEvent,
): Promise<NotificationView> {
  return noticeView(await storeNotification(tx, event));
}

const listInput = z.strictObject({
  cursor: z.string().max(500).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  unreadOnly: z.enum(["true", "false"]).default("false"),
  type: z.string().trim().min(1).max(100).optional(),
});
const cursorInput = z.strictObject({
  scope: z.string(),
  id: z.uuid(),
  time: z.iso.datetime(),
});

function queryBoundary(
  cursor: string,
  scope: string,
): Prisma.NotificationWhereInput {
  let raw: unknown;
  try {
    raw = JSON.parse(Buffer.from(cursor, "base64url").toString());
  } catch {
    check(false);
  }
  const value = cursorInput.parse(raw);
  check(value.scope === scope);
  const time = new Date(value.time);
  return {
    OR: [
      { createdAt: { lt: time } },
      { createdAt: time, id: { lt: value.id } },
    ],
  };
}

function countUnread(tx: Prisma.TransactionClient, recipientId: string) {
  return tx.notification.count({ where: { recipientId, readAt: null } });
}

export function notificationsService(
  db: PrismaClient,
  secret: string,
  deviceIntegration?: DeviceIntegration,
  publish?: Publisher,
) {
  const list = route(async (req, res) => {
    const session = await actor(db, secret, req);
    const input = listInput.parse(req.query);
    const recipientId = session.accountId;
    const scope = createHash("sha256")
      .update(
        JSON.stringify([
          recipientId,
          input.limit,
          input.unreadOnly,
          input.type,
        ]),
      )
      .digest("hex");
    const where: Prisma.NotificationWhereInput = {
      recipientId,
      type: input.type,
      readAt: input.unreadOnly === "true" ? null : undefined,
      ...(input.cursor ? queryBoundary(input.cursor, scope) : {}),
    };
    const rows = await withActor(db, recipientId, (tx) =>
      tx.notification.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: input.limit + 1,
      }),
    );
    const items = rows.slice(0, input.limit);
    const last = items.at(-1);
    const nextCursor =
      rows.length > input.limit && last
        ? Buffer.from(
            JSON.stringify({
              scope,
              time: last.createdAt.toISOString(),
              id: last.id,
            }),
          ).toString("base64url")
        : null;
    return res.json({
      data: { items: items.map(noticeView) },
      meta: { nextCursor },
      requestId: res.locals.requestId,
    });
  });

  const unreadCount = route(async (req) => {
    const { accountId } = await actor(db, secret, req);
    return withActor(db, accountId, async (tx) => ({
      unreadCount: await countUnread(tx, accountId),
    }));
  });

  async function changed(recipientId: string, unreadCount: number) {
    if (publish)
      await publishCommitted(publish, [
        {
          name: "notification.read.changed",
          accountIds: [recipientId],
          payload: {
            eventId: randomUUID(),
            recipientId,
            occurredAt: new Date().toISOString(),
            unreadCount,
          },
        },
      ]);
  }
  const read = route(async (req) => {
    const { accountId: recipientId } = await actor(db, secret, req);
    const id = z.uuid().parse(req.params.id);
    let updated = false;
    const result = await withActor(db, recipientId, async (tx) => {
      const mutation = await tx.notification.updateMany({
        where: { id, recipientId, readAt: null },
        data: { readAt: new Date() },
      });
      updated = mutation.count > 0;
      const row = await tx.notification.findFirst({
        where: { id, recipientId },
        select: { readAt: true },
      });
      check(row?.readAt, 404, "NOT_FOUND", "Không tìm thấy thông báo.");
      return {
        notificationId: id,
        readAt: row.readAt.toISOString(),
        unreadCount: await countUnread(tx, recipientId),
      };
    });
    if (updated) await changed(recipientId, result.unreadCount);
    return result;
  });

  const readAll = route(async (req) => {
    const { accountId: recipientId } = await actor(db, secret, req);
    const result = await withActor(db, recipientId, async (tx) => {
      const { count } = await tx.notification.updateMany({
        where: { recipientId, readAt: null },
        data: { readAt: new Date() },
      });
      return {
        updatedCount: count,
        unreadCount: await countUnread(tx, recipientId),
      };
    });
    if (result.updatedCount) await changed(recipientId, result.unreadCount);
    return result;
  });

  return {
    list,
    unreadCount,
    read,
    readAll,
    devices: deviceIntegration
      ? deviceHandlers(db, secret, deviceIntegration)
      : undefined,
  };
}
