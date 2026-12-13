import type { PrismaClient } from "@prisma/client";
import type { Publisher } from "./modules/chat/delivery";
import { devices } from "./communication";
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
type Job = {
  id: string;
  attempts: number;
  ticket: string | null;
  deviceId: string;
  sessionId: string;
  accountId: string;
  notificationId: string;
  token: string | null;
  expired: boolean;
};
type Provider = typeof expo;
export async function processPush(db: PrismaClient, provider: Provider = expo) {
  const [job] = await devices(
    db,
    (tx) => tx.$queryRaw<Job[]>`
 WITH picked AS (
 SELECT id FROM "PushOutbox" WHERE status IN ('PENDING','PROCESSING','ACCEPTED','RETRY_WAIT') AND "dueAt"<=now()
 ORDER BY "dueAt",id LIMIT 1 FOR UPDATE SKIP LOCKED
 ), claimed AS (
 UPDATE "PushOutbox" j SET status='PROCESSING',attempts=attempts+1,"dueAt"=now()+interval '90 seconds'
 FROM picked WHERE j.id=picked.id RETURNING j.*
 )
 SELECT c.*,c."createdAt"<now()-interval '24 hours' AS expired,
 CASE WHEN s.id IS NOT NULL THEN d."expoPushToken" END AS token
 FROM claimed c LEFT JOIN "PushDevice" d ON d.id=c."deviceId" AND d."accountId"=c."accountId" AND d."sessionId"=c."sessionId"
 AND d.enabled AND d."revokedAt" IS NULL AND sha256(convert_to(d."expoPushToken",'UTF8'))=c.fingerprint
 LEFT JOIN "Session" s ON s.id=d."sessionId" AND s."accountId"=d."accountId" AND s."revokedAt" IS NULL AND s."expiresAt">now()`,
  );
  if (!job) return false;
  let status = "RETRY_WAIT",
    ticket = job.ticket,
    delay = Math.min(900, 30 * 2 ** Math.min(job.attempts - 1, 5));
  const { token, accountId, sessionId, notificationId } = job;
  if (!token) status = "INVALID_DEVICE";
  else if (job.expired || job.attempts > 6) status = "FAILED";
  else
    try {
      const result = ticket
        ? (
            await provider<Record<string, Result>>("getReceipts", {
              ids: [ticket],
            })
          )[ticket]
        : await provider<Result>("send", {
            to: token,
            title: "Chợ Sinh Viên",
            body: "Bạn có thông báo mới",
            channelId: "market",
            data: { accountId, sessionId, notificationId },
          });
      if (result?.details?.error === "DeviceNotRegistered")
        status = "INVALID_DEVICE";
      else if (result?.status === "ok") {
        if (ticket) status = "DELIVERED";
        else if (result.id) {
          ticket = result.id;
          status = "ACCEPTED";
          delay = 900;
        }
      } else if (
        result?.status === "error" &&
        result.details?.error !== "MessageRateExceeded"
      )
        status = "FAILED";
    } catch {
      logger.warn("Push provider unavailable, scheduling retry");
    }
  if (status === "RETRY_WAIT" && job.attempts >= 6) status = "FAILED";
  await devices(db, async (tx) => {
    const changed =
      await tx.$executeRaw`UPDATE "PushOutbox" SET status=${status},ticket=${ticket},attempts=${status === "ACCEPTED" ? 0 : job.attempts}::int,"dueAt"=now()+${delay}::int*interval '1 second'
 WHERE id=${job.id}::uuid AND status='PROCESSING' AND attempts=${job.attempts}::int`;
    if (changed && status === "INVALID_DEVICE" && token)
      await disableInvalidToken(
        tx,
        { id: job.deviceId, expoPushToken: token },
        new Date(),
      );
  });
  return true;
}
export function withPush(db: PrismaClient, publish: Publisher): Publisher {
  if (process.env.EXPO_PUSH_ENABLED !== "true") return publish;
  let busy = false;
  async function drain() {
    if (busy) return;
    busy = true;
    try {
      for (let i = 0; i < 20; i++) {
        if (!(await processPush(db))) break;
      }
    } catch {
      logger.warn("Push queue unavailable");
    } finally {
      busy = false;
    }
  }
  setInterval(() => void drain(), 30000).unref();
  void drain();
  return async (event) => {
    if (event.name === "notification.created") void drain();
    await publish(event);
  };
}
