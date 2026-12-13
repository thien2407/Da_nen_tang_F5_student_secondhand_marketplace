import type { AxiosInstance } from "axios";
import { z } from "zod";
import type { SendData } from "../domain/useCases";

const context = z
  .object({
    name: z.string(),
    buying: z.boolean(),
    status: z.string(),
    title: z.string().nullable(),
    price: z.string().nullable(),
    avatarId: z.uuid().nullable(),
    coverId: z.uuid().nullable(),
  })
  .optional();
const summary = z.object({
  context,
  preview: z.string().nullable().optional(),
  activityAt: z.iso.datetime().optional(),
  conversationId: z.uuid(),
  listingId: z.uuid(),
  otherAccountId: z.uuid(),
  listingStatus: z.string(),
  canSend: z.boolean(),
  unreadCount: z.number().int().nonnegative(),
});
const receipt = z.object({
  messageId: z.uuid(),
  conversationId: z.uuid(),
  createdAt: z.iso.datetime(),
});
const common = receipt.extend({
  clientMessageId: z.uuid(),
  senderId: z.uuid(),
});
const message = z.discriminatedUnion("type", [
  common.extend({ type: z.literal("TEXT"), text: z.string() }),
  common.extend({ type: z.literal("IMAGE"), assetId: z.uuid() }),
]);
const paged = <T extends z.ZodType>(item: T) =>
  z.object({
    data: z.object({ items: z.array(item) }),
    meta: z.object({
      listingId: z.uuid().optional(),
      context,
      nextCursor: z.string().nullable(),
      canSend: z.boolean().optional(),
    }),
  });

export function chatApi(client: AxiosInstance) {
  const url = (id: string) => "/conversations/" + z.uuid().parse(id);
  return {
    async list(cursor?: string, signal?: AbortSignal) {
      return paged(summary).parse(
        (await client.get("/conversations", { params: { cursor }, signal }))
          .data,
      );
    },
    async open(listingId: string, signal?: AbortSignal) {
      const res = await client.post(
        "/conversations",
        { listingId: z.uuid().parse(listingId) },
        { signal },
      );
      return z
        .object({ data: z.object({ conversationId: z.uuid() }) })
        .parse(res.data).data;
    },
    async history(
      conversationId: string,
      cursor?: string,
      signal?: AbortSignal,
    ) {
      return paged(message).parse(
        (
          await client.get(url(conversationId) + "/messages", {
            params: { cursor },
            signal,
          })
        ).data,
      );
    },
    async send(conversationId: string, data: SendData, signal?: AbortSignal) {
      const result = await client.post(
        url(conversationId) + "/messages",
        data,
        { signal },
      );
      return z.object({ data: receipt }).parse(result.data).data;
    },
    async read(
      conversationId: string,
      messageId: string,
      signal?: AbortSignal,
    ) {
      const result = await client.patch(
        url(conversationId) + "/read",
        { messageId: z.uuid().parse(messageId) },
        { signal },
      );
      return z
        .object({
          data: z.object({ unreadCount: z.number().int().nonnegative() }),
        })
        .parse(result.data).data;
    },
    async hide(conversationId: string, signal?: AbortSignal) {
      await client.patch(url(conversationId) + "/hide", undefined, { signal });
    },
  };
}
