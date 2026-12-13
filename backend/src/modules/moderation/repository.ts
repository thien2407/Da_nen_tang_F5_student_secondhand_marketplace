import { ReportStatus } from "@prisma/client";
import { z } from "zod";
import { type Tx } from "../auth/service";
import {
  uuid,
  found,
  paging,
  dates,
  page,
  newest,
  windowOf,
  range,
} from "./shared";
import { card, toCard } from "./catalog";
export const receipt = {
  id: true,
  listingId: true,
  reason: true,
  createdAt: true,
  status: true,
  decisionReason: true,
} as const;
export async function reports(tx: Tx, input: unknown) {
  const q = z
    .strictObject({
      ...paging,
      ...dates,
      status: z.enum(ReportStatus).optional(),
      sellerId: uuid.optional(),
      listingId: uuid.optional(),
    })
    .parse(input);
  const rows = await tx.report.findMany({
    where: {
      status: q.status,
      listingId: q.listingId,
      listing: { sellerId: q.sellerId },
      createdAt: range(q),
    },
    select: { ...receipt, listing: { select: { title: true } } },
    orderBy: newest,
    ...windowOf(q),
  });
  return page(
    rows.map(({ listing, ...row }) => ({ ...row, title: listing.title })),
    q.limit,
  );
}
export async function report(tx: Tx, id: string, adminId: string) {
  const { listing, ...row } = found(
    await tx.report.findFirst({
      where: { id, listing: { sellerId: { not: adminId } } },
      select: {
        ...receipt,
        description: true,
        evidenceId: true,
        listing: { select: card },
        reporter: { select: { id: true, publicName: true } },
      },
    }),
  );
  return { ...row, listing: toCard(listing) };
}
export async function outcome(tx: Tx, id: string, reporterId: string) {
  return found(
    await tx.report.findFirst({ where: { id, reporterId }, select: receipt }),
  );
}
