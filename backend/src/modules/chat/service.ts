import { createHash } from "node:crypto";
import type { Message, PrismaClient } from "@prisma/client";
import type { Response } from "express";
import { z } from "zod";
import { withActor } from "../../db/communication";
import { actor, check, route } from "../auth/service";
import { withChatAccess } from "../availability/chat";
import { chatAllowed } from "../availability/policy";
import { conversationRows, unreadAfter } from "./repository";
import { saveNotification } from "../notifications/service";
import {
  messageDelivery,
  noticeDelivery,
  publishCommitted,
  unreadDelivery,
  type Delivery,
  type Publisher,
} from "./delivery";

const listInput = z.strictObject({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(500).optional(),
});
const sendInput = z.union([
  z.strictObject({ clientMessageId: z.uuid(), text: z.string().trim().min(1) }),
  z.strictObject({ clientMessageId: z.uuid(), assetId: z.uuid() }),
]);
const cursorInput = z.strictObject({
  scope: z.string(),
  time: z.iso.datetime(),
  id: z.uuid(),
});
function scopeKey(...parts: (number | string)[]) {
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}

function decode(cursor: string | undefined, scope: string) {
  if (!cursor) return null;
  let raw: unknown;
  try {
    raw = JSON.parse(Buffer.from(cursor, "base64url").toString());
  } catch {
    check(false);
  }
  const parsed = cursorInput.parse(raw);
  check(parsed.scope === scope);
  return { id: parsed.id, time: new Date(parsed.time) };
}

function envelope<T>(
  res: Response,
  data: T[],
  scope: string,
  last: { id: string; time: Date } | null,
  canSend?: boolean,
  context?: unknown,
  listingId?: string,
) {
  const nextCursor = last
    ? Buffer.from(
        JSON.stringify({ scope, time: last.time.toISOString(), id: last.id }),
      ).toString("base64url")
    : null;
  return res.json({
    data: { items: data },
    meta: { nextCursor, canSend, context, listingId },
    requestId: res.locals.requestId,
  });
}

function receipt(message: Message) {
  return {
    messageId: message.id,
    conversationId: message.chatId,
    createdAt: message.createdAt.toISOString(),
  };
}

function messageView(message: Message) {
  const common = {
    ...receipt(message),
    senderId: message.senderId,
    clientMessageId: message.clientMessageId,
  };
  return message.type === "TEXT"
    ? { ...common, type: "TEXT", text: message.text }
    : { ...common, type: "IMAGE", assetId: message.assetId };
}

export function chatService(
  db: PrismaClient,
  secret: string,
  publish?: Publisher,
) {
  const list = route(async (req, res) => {
    const { accountId } = await actor(db, secret, req);
    const input = listInput.parse(req.query);
    const scope = scopeKey(accountId, "chat", input.limit);
    const cursor = decode(input.cursor, scope);
    const result = await withActor(db, accountId, async (tx) => {
      const restricted = !!(await tx.restriction.findFirst({
        where: {
          accountId,
          restoredAt: null,
          OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }],
        },
        select: { id: true },
      }));
      const rows = await conversationRows(
        tx,
        accountId,
        input.limit + 1,
        cursor,
      );
      return { rows, restricted };
    });
    const page = result.rows.slice(0, input.limit);
    const last = page.at(-1);
    const next =
      result.rows.length > input.limit && last
        ? { id: last.conversationId, time: last.activityAt }
        : null;
    return envelope(
      res,
      page.map((row) => ({
        conversationId: row.conversationId,
        listingId: row.listingId,
        otherAccountId: row.otherAccountId,
        listingStatus: row.listingStatus,
        context: row.context,
        preview: row.preview,
        activityAt: row.activityAt,
        unreadCount: Number(row.unreadCount),
        canSend: chatAllowed(
          row.listingStatus,
          "send",
          true,
          result.restricted,
        ),
      })),
      scope,
      next,
    );
  });

  const open = route(async (req) => {
    const { accountId } = await actor(db, secret, req);
    const { listingId } = z
      .strictObject({ listingId: z.uuid() })
      .parse(req.body);
    return withActor(db, accountId, async (tx) => {
      const existing = () =>
        tx.chat.findFirst({
          where: { listingId, buyerId: accountId },
          select: { id: true },
        });
      const previous = await existing();
      if (previous)
        return withChatAccess(
          tx,
          accountId,
          { operation: "read", chatId: previous.id },
          async () => {
            await tx.membership.updateMany({
              where: { chatId: previous.id, accountId },
              data: { hiddenAt: null },
            });
            return { conversationId: previous.id };
          },
        );
      return withChatAccess(
        tx,
        accountId,
        { operation: "create", listingId },
        async () => {
          const raced = await existing();
          if (raced) return { conversationId: raced.id };
          const listing = await tx.listing.findUniqueOrThrow({
            where: { id: listingId },
            select: { sellerId: true },
          });
          const chat = await tx.chat.create({
            data: { listingId, buyerId: accountId, sellerId: listing.sellerId },
          });
          await tx.membership.createMany({
            data: [
              { chatId: chat.id, accountId },
              { chatId: chat.id, accountId: listing.sellerId },
            ],
          });
          return { conversationId: chat.id };
        },
      );
    });
  });

  const history = route(async (req, res) => {
    const { accountId } = await actor(db, secret, req);
    const chatId = z.uuid().parse(req.params.id);
    const input = listInput.parse(req.query);
    const scope = scopeKey(accountId, "messages", chatId, input.limit);
    const cursor = decode(input.cursor, scope);
    let context: unknown;
    let listingId: string | undefined;
    let canSend = false;
    const rows = await withActor(db, accountId, (tx) =>
      withChatAccess(
        tx,
        accountId,
        { operation: "read", chatId },
        async (linkedId, allowed) => {
          listingId = linkedId;
          canSend = allowed;
          context = (
            await tx.$queryRaw<
              { context: unknown }[]
            >`SELECT context FROM public.vku_chat_context WHERE id=${chatId}::uuid`
          )?.[0]?.context;
          return tx.message.findMany({
            where: {
              chatId,
              ...(cursor
                ? {
                    OR: [
                      { createdAt: { lt: cursor.time } },
                      { createdAt: cursor.time, id: { lt: cursor.id } },
                    ],
                  }
                : {}),
            },
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            take: input.limit + 1,
          });
        },
      ),
    );
    const page = rows.slice(0, input.limit);
    const last = page.at(-1);
    return envelope(
      res,
      page.map(messageView),
      scope,
      rows.length > input.limit && last
        ? { id: last.id, time: last.createdAt }
        : null,
      canSend,
      context,
      listingId,
    );
  });

  const send = route(async (req) => {
    const { accountId } = await actor(db, secret, req);
    const chatId = z.uuid().parse(req.params.id);
    const input = sendInput.parse(req.body);
    const content =
      "text" in input
        ? { type: "TEXT" as const, text: input.text, assetId: null }
        : { type: "IMAGE" as const, assetId: input.assetId, text: null };
    const events: Delivery[] = [];
    const result = await withActor(db, accountId, (tx) =>
      withChatAccess(tx, accountId, { operation: "read", chatId }, async () => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${accountId}, 1))`;
        const previous = await tx.message.findUnique({
          where: {
            senderId_clientMessageId: {
              senderId: accountId,
              clientMessageId: input.clientMessageId,
            },
          },
        });
        if (previous) {
          check(
            previous.chatId === chatId &&
              previous.text === content.text &&
              previous.assetId === content.assetId,
            409,
            "IDEMPOTENCY_CONFLICT",
            "Mã tin nhắn đã được dùng với nội dung khác.",
          );
          return receipt(previous);
        }
        return withChatAccess(
          tx,
          accountId,
          { operation: "send", chatId },
          async () => {
            if (content.assetId) {
              const asset = await tx.mediaAsset.findFirst({
                where: {
                  id: content.assetId,
                  ownerId: accountId,
                  purpose: "CHAT",
                  status: "READY",
                  deletedAt: null,
                },
              });
              check(
                asset &&
                  ["image/jpeg", "image/png", "image/webp"].includes(
                    asset.mimeType,
                  ) &&
                  asset.sizeBytes <= 5 * 1024 * 1024,
                400,
                "VALIDATION_ERROR",
                "Ảnh không hợp lệ cho cuộc trò chuyện.",
              );
            }
            const message = await tx.message.create({
              data: {
                chatId,
                senderId: accountId,
                clientMessageId: input.clientMessageId,
                ...content,
              },
            });
            {
              const chat = await tx.chat.findUniqueOrThrow({
                where: { id: chatId },
              });
              const recipientId =
                chat.buyerId === accountId ? chat.sellerId : chat.buyerId;
              const notice = await saveNotification(tx, {
                recipientId,
                eventId: message.id,
                type: "MESSAGE_CREATED",
                targetId: chatId,
              });
              const member = await tx.membership.findUnique({
                where: { chatId_accountId: { chatId, accountId: recipientId } },
                include: { lastRead: true },
              });
              events.push(
                messageDelivery(message, recipientId),
                noticeDelivery(recipientId, notice),
                unreadDelivery(
                  chatId,
                  recipientId,
                  await unreadAfter(
                    tx,
                    chatId,
                    recipientId,
                    member?.lastRead ?? null,
                  ),
                ),
              );
            }
            return receipt(message);
          },
        );
      }),
      // Leave time for authentication and the response inside the client 15s deadline.
      { timeout: 10000, maxWait: 2000 },
    ).catch((error: unknown) => {
      const code = (error as {code?:string} | null)?.code;
      if (code === "P2028" || code === "P2024" || code === "P2034") {
        check(false, 503, "SERVICE_UNAVAILABLE", "Chưa thể gửi tin. Hãy thử lại.");
      }
      throw error;
    });
    if (publish) await publishCommitted(publish, events);
    return result;
  });

  const read = route(async (req) => {
    const { accountId } = await actor(db, secret, req);
    const chatId = z.uuid().parse(req.params.id);
    const { messageId } = z
      .strictObject({ messageId: z.uuid() })
      .parse(req.body);
    let advanced = false;
    const result = await withActor(db, accountId, (tx) =>
      withChatAccess(tx, accountId, { operation: "read", chatId }, async () => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${accountId}, 1))`;
        const key = { chatId_accountId: { chatId, accountId } };
        const [member, target] = await Promise.all([
          tx.membership.findUnique({ where: key, include: { lastRead: true } }),
          tx.message.findFirst({ where: { id: messageId, chatId } }),
        ]);
        check(member && target, 404, "NOT_FOUND", "Không tìm thấy tin nhắn.");
        const old = member.lastRead;
        const previousIsLater =
          old &&
          (old.createdAt > target.createdAt ||
            (+old.createdAt === +target.createdAt && old.id >= target.id));
        const watermark = previousIsLater ? old : target;
        advanced = !old || old.id !== watermark.id;
        if (advanced)
          await tx.membership.update({
            where: key,
            data: { lastReadMessageId: watermark.id },
          });
        return {
          conversationId: chatId,
          lastReadMessageId: watermark.id,
          unreadCount: await unreadAfter(tx, chatId, accountId, watermark),
        };
      }),
    );
    if (publish && advanced)
      await publishCommitted(publish, [
        unreadDelivery(chatId, accountId, result.unreadCount),
      ]);
    return result;
  });

  const hide = route(async (req) => {
    const { accountId } = await actor(db, secret, req);
    const chatId = z.uuid().parse(req.params.id);
    return withActor(db, accountId, (tx) =>
      withChatAccess(tx, accountId, { operation: "read", chatId }, async () => {
        await tx.membership.updateMany({
          where: { accountId, chatId, hiddenAt: null },
          data: { hiddenAt: new Date() },
        });
        const member = await tx.membership.findUnique({
          where: { chatId_accountId: { chatId, accountId } },
          select: { hiddenAt: true },
        });
        check(member?.hiddenAt, 404, "NOT_FOUND", "Không tìm thấy hội thoại.");
        return {
          conversationId: chatId,
          hiddenAt: member.hiddenAt.toISOString(),
        };
      }),
    );
  });

  return { list, open, history, send, read, hide };
}
