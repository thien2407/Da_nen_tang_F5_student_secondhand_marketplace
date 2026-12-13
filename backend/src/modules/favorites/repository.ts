import type { Prisma, PrismaClient } from "@prisma/client";
import { withActor } from "../../db/communication";

export function favoriteRepository(db: PrismaClient, accountId: string) {
  const key = (listingId: string) => ({
    accountId_listingId: { accountId, listingId },
  });

  return {
    read: <T>(work: (tx: Prisma.TransactionClient) => Promise<T>) =>
      withActor(db, accountId, work),
    write: <T>(work: (tx: Prisma.TransactionClient) => Promise<T>) =>
      withActor(db, accountId, async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${accountId}, 0))`;
        return work(tx);
      }),
    key,
  };
}
