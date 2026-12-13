import { withPush } from "./push";
import { moderationNoticeBridge } from "./modules/notifications/bridge";
import { noticeView } from "./modules/notifications/repository";
import { withActor } from "./db/communication";
import { realtime } from "./realtime";
import { communication } from "./communication";
import { moderationRouter } from "./modules/moderation/controller";
import { expireRestrictions } from "./modules/moderation/restrictions";
import { mediaRouter, purgeMedia } from "./modules/listings/media";
import { listingRouter } from "./modules/listings/controller";
import { catalogRouter } from "./modules/catalog/controller";
import { logger } from "./infrastructure/logger";
import { createApp } from "./app";
import { serverConfig } from "./config/environment";
import { PrismaClient } from "@prisma/client";
import { authRouter } from "./modules/auth/controller";
import { expireAccounts } from "./modules/auth/expiry";
import { resendEmail } from "./infrastructure/email";

const { port, stage } = serverConfig(process.env);
const secret = process.env.JWT_SECRET;
const db = new PrismaClient();
if (!secret || secret.length < 32)
  throw Error("JWT_SECRET must have at least 32 characters");
const mail = resendEmail(
  process.env.RESEND_API_KEY ?? "",
  process.env.MAIL_FROM ?? "",
  process.env.APP_ORIGIN ?? "",
);
const live = realtime(db, secret, process.env.APP_ORIGIN ?? "");
const publish = withPush(db, live.publish);
const bridge = moderationNoticeBridge(async (recipientId, eventId) => {
  const row = await withActor(db, recipientId, (tx) =>
    tx.notification.findUnique({
      where: { recipientId_eventId: { recipientId, eventId } },
    }),
  );
  return row ? noticeView(row) : null;
}, publish);
const app = createApp(logger, {
  ...communication(db, secret, publish),
  auth: authRouter(db, mail, secret),
  catalog: catalogRouter(db),
  listings: listingRouter(db, secret),
  moderation: moderationRouter(db, secret, async (e) => {
    if (e.name === "notification.created") await bridge(e);
    else
      await db.$queryRaw`SELECT pg_notify('moderation_events',${JSON.stringify(e)})::text`;
  }),
  media: mediaRouter(db, secret),
});
const expire = () =>
  expireAccounts(db)
    .then(() => purgeMedia(db))
    .catch(() => logger.error("Account expiry failed"));
const restore = () =>
  expireRestrictions(db).catch(() => logger.error("Restriction expiry failed"));
void restore();
setInterval(restore, 60000).unref();
void expire();
setInterval(expire, 3600000).unref();
const http = app.listen(port, () =>
  logger.info({ module: "server", port, stage }, "listening"),
);
live.io.attach(http);
