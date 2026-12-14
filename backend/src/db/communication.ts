import type { Prisma, PrismaClient } from '@prisma/client';

// Only pass an account ID from verified server-side authentication.
export function withActor<T>(
  db: PrismaClient,
  accountId: string | null,
  work: (tx: Prisma.TransactionClient) => Promise<T>,
  options?: { timeout: number; maxWait: number },
): Promise<T> {
  return db.$transaction(async (tx) => {
    await tx.$executeRaw`SET LOCAL ROLE vku_communication`;
    await tx.$queryRaw`SELECT set_config('vku.account_id', ${accountId ?? ''}, true)`;
    return work(tx);
  }, options);
}
