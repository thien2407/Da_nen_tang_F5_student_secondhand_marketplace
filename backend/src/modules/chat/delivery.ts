import { randomUUID } from "node:crypto";
import type { Message } from "@prisma/client";
import type { NotificationView } from "../notifications/service";

export type Delivery =
  | {
      accountIds: readonly string[];
      name: "notification.read.changed";
      payload: {
        eventId: string;
        recipientId: string;
        occurredAt: string;
        unreadCount: number;
      };
    }
  | {
      accountIds: readonly string[];
      name: "message.created";
      payload: {
        eventId: string;
        occurredAt: string;
        targetId: string;
        conversationId: string;
        messageId: string;
      };
    }
  | {
      accountIds: readonly string[];
      name: "conversation.unread.changed";
      payload: {
        eventId: string;
        occurredAt: string;
        targetId: string;
        conversationId: string;
        recipientId: string;
        unreadCount: number;
      };
    }
  | {
      accountIds: readonly string[];
      name: "notification.created";
      payload: {
        eventId: string;
        occurredAt: string;
        targetId: string;
        notificationId: string;
        recipientId: string;
        type: string;
      };
    };

export type Publisher = (event: Delivery) => Promise<void>;

export function messageDelivery(
  message: Message,
  recipientId: string,
): Delivery {
  return {
    accountIds: [message.senderId, recipientId],
    name: "message.created",
    payload: {
      eventId: message.id,
      occurredAt: message.createdAt.toISOString(),
      targetId: message.id,
      conversationId: message.chatId,
      messageId: message.id,
    },
  };
}

export function unreadDelivery(
  conversationId: string,
  recipientId: string,
  unreadCount: number,
): Delivery {
  return {
    accountIds: [recipientId],
    name: "conversation.unread.changed",
    payload: {
      eventId: randomUUID(),
      occurredAt: new Date().toISOString(),
      targetId: conversationId,
      conversationId,
      recipientId,
      unreadCount,
    },
  };
}

export function noticeDelivery(
  recipientId: string,
  notice: NotificationView,
): Delivery {
  return {
    accountIds: [recipientId],
    name: "notification.created",
    payload: {
      eventId: notice.eventId,
      occurredAt: notice.createdAt,
      targetId: notice.targetId,
      notificationId: notice.notificationId,
      recipientId,
      type: notice.type,
    },
  };
}

export async function publishCommitted(
  publish: Publisher,
  events: readonly Delivery[],
) {
  await Promise.allSettled(events.map(async (event) => publish(event)));
}
