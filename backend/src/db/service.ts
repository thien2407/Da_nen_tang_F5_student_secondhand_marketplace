import type { Prisma, PrismaClient } from "@prisma/client";

// Fixed SQL only. Never select a role from a request.
const roles = {
  auth: (tx: Prisma.TransactionClient) =>
    tx.$executeRaw`SET LOCAL ROLE vku_auth`,
  catalog: (tx: Prisma.TransactionClient) =>
    tx.$executeRaw`SET LOCAL ROLE vku_catalog`,
  media: (tx: Prisma.TransactionClient) =>
    tx.$executeRaw`SET LOCAL ROLE vku_media`,
  expiry: (tx: Prisma.TransactionClient) =>
    tx.$executeRaw`SET LOCAL ROLE vku_expiry`,
};

export function serviceQuery<T>(
  db: PrismaClient,
  role: keyof typeof roles,
  work: (tx: Prisma.TransactionClient) => Promise<T>,
) {
  return db.$transaction(async (tx) => {
    await roles[role](tx);
    return work(tx);
  });
}
