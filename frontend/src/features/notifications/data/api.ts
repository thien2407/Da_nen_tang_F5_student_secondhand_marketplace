import type { AxiosInstance } from "axios";
import { z } from "zod";

const item = z.object({
  notificationId: z.uuid(),
  eventId: z.uuid(),
  type: z.string(),
  targetId: z.uuid(),
  createdAt: z.iso.datetime(),
  readAt: z.iso.datetime().nullable(),
});
const unread = z.object({ unreadCount: z.number().int().nonnegative() });
const countResponse = z.object({ data: unread });
const listResponse = z.object({
  data: z.object({ items: z.array(item) }),
  meta: z.object({ nextCursor: z.string().nullable() }),
});

export function notificationsApi(client: AxiosInstance) {
  return {
    async registerDevice(
      input: {
        installationId: string;
        expoPushToken: string;
        platform: "ANDROID" | "IOS";
      },
      signal?: AbortSignal,
    ) {
      const result = await client.post("/devices", input, { signal });
      return z
        .object({ data: z.object({ deviceId: z.uuid() }) })
        .parse(result.data).data;
    },
    async revokeDevice(deviceId: string, signal?: AbortSignal) {
      const id = z.uuid().parse(deviceId);
      await client.delete("/devices/" + id, { signal });
    },
    async list(
      filters: { unreadOnly: boolean; type?: string; cursor?: string },
      signal?: AbortSignal,
    ) {
      const result = await client.get("/notifications", {
        params: filters,
        signal,
      });
      const { data, meta } = listResponse.parse(result.data);
      return { ...data, nextCursor: meta.nextCursor };
    },
    async unreadCount(signal?: AbortSignal) {
      return countResponse.parse(
        (await client.get("/notifications/unread-count", { signal })).data,
      ).data.unreadCount;
    },
    async read(notificationId: string, signal?: AbortSignal) {
      const id = z.uuid().parse(notificationId);
      const result = await client.patch(
        "/notifications/" + id + "/read",
        undefined,
        { signal },
      );
      return z
        .object({
          data: unread.extend({
            notificationId: z.uuid(),
            readAt: z.iso.datetime(),
          }),
        })
        .parse(result.data).data;
    },
    async readAll(signal?: AbortSignal) {
      const result = await client.patch("/notifications/read-all", undefined, {
        signal,
      });
      return countResponse.parse(result.data).data.unreadCount;
    },
  };
}
