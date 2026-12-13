import type { PrismaClient } from "@prisma/client";
import type { Publisher } from "./modules/chat/delivery";
import { devices } from "./communication";
import { pushNoticeDelivery } from "./modules/notifications/pushDelivery";
import { disableInvalidToken } from "./modules/notifications/devices";
import { logger } from "./infrastructure/logger";

type Result = { status: string; id?: string; details?: { error?: string } };
async function expo<T>(path: string, body: unknown) {
  const token = process.env.EXPO_ACCESS_TOKEN;
  const response = await fetch("https://exp.host/--/api/v2/push/" + path, {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw Error("Push provider unavailable");
  return ((await response.json()) as { data: T }).data;
}
export function withPush(db: PrismaClient, publish: Publisher): Publisher {
  const disable = (deviceId: string, token: string) =>
    devices(db, (tx) =>
      disableInvalidToken(
        tx,
        { id: deviceId, expoPushToken: token },
        new Date(),
      ),
    );
  const deliver = pushNoticeDelivery({
    activeTargets: (accountId) =>
      devices(db, (tx) =>
        tx.pushDevice.findMany({
          where: {
            accountId,
            enabled: true,
            revokedAt: null,
            session: { revokedAt: null, expiresAt: { gt: new Date() } },
          },
          select: {
            id: true,
            accountId: true,
            sessionId: true,
            expoPushToken: true,
          },
        }),
      ),
    send: async ({ token, data }) => {
      const result = await expo<Result>("send", {
        to: token,
        title: "Chợ Sinh Viên",
        body: "Bạn có thông báo mới",
        channelId: "market",
        data,
      });
      if (result.details?.error === "DeviceNotRegistered")
        return { status: "unregistered" };
      if (result.status === "ok" && result.id)
        return { status: "accepted", ticketId: result.id };
      return { status: "retry" };
    },
    disable,
  });
  async function dispatch(notice: Parameters<typeof deliver>[0]) {
    const results = await deliver(notice);
    for (const entry of results) {
      if (entry.status === "rejected" || entry.value.status === "retry") {
        logger.warn("Expo delivery pending");
        continue;
      }
      if (entry.value.status !== "accepted") continue;
      const { deviceId, ticketId, token } = entry.value;
      setTimeout(() => {
        void expo<Record<string, Result>>("getReceipts", { ids: [ticketId] })
          .then(async (receipts) => {
            if (receipts[ticketId]?.details?.error === "DeviceNotRegistered")
              await disable(deviceId, token);
            else if (receipts[ticketId]?.status !== "ok")
              logger.warn("Expo receipt pending");
          })
          .catch(() => logger.warn("Expo receipt unavailable"));
      }, 900000).unref();
    }
  }
  return async (event) => {
    if (
      event.name === "notification.created" &&
      process.env.EXPO_PUSH_ENABLED === "true"
    )
      void dispatch(event.payload).catch(() =>
        logger.warn("Expo push unavailable"),
      );
    await publish(event);
  };
}
