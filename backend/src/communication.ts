import type { PrismaClient, Prisma } from "@prisma/client";
import { favoritesRouter } from "./modules/favorites/controller";
import { chatRouter } from "./modules/chat/controller";
import { notificationsRouter } from "./modules/notifications/controller";
import type { Publisher } from "./modules/chat/delivery";

export function devices<T>(
  db: PrismaClient,
  work: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SET LOCAL ROLE vku_devices`;
    return work(tx);
  });
}

export function communication(
  db: PrismaClient,
  secret: string,
  publish?: Publisher,
) {
  return {
    favorites: favoritesRouter(db, secret),
    chat: chatRouter(db, secret, publish),
    notifications: notificationsRouter(
      db,
      secret,
      {
        transaction: (work) => devices(db, work),
        // A random installation capability stays on this device across account switches.
        verifyInstallation: async (_, input) =>
          /^[0-9a-f]{64}$/.test(input.installationId),
      },
      publish,
    ),
  };
}
