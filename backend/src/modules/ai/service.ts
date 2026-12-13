import { currentRestriction } from "../moderation/access";
import type { PrismaClient } from "@prisma/client";
import { withActor } from "../../db/withActor";
import { period } from "./quota";

export async function usage(db: PrismaClient, accountId: string) {
  const { date, resetAt } = period();
  const row = await withActor(db, accountId, (tx) =>
    tx.aiDailyUsage.findUnique({
      where: { accountId_usageDate: { accountId, usageDate: new Date(date) } },
      select: { requestCount: true },
    }),
  );
  return { limit: 20, remaining: 20 - (row?.requestCount ?? 0), resetAt };
}

export type AiDatabase = PrismaClient;
export function restricted(db: AiDatabase, id: string) {
  return withActor(db, id, (tx) => currentRestriction(tx, id));
}
