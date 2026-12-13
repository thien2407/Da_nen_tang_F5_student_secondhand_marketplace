import { randomUUID } from "node:crypto";
import { CategoryStatus, ListingStatus, type Prisma } from "@prisma/client";
import { z } from "zod";
import { check, type Tx } from "../auth/service";
import { canRestore, lockListing } from "../availability/policy";
import { record } from "./audit";
import { sellerNotice, type Context } from "./events";
import {
  uuid,
  reason,
  conflict,
  found,
  paging,
  dates,
  page,
  newest,
  windowOf,
  range,
  text,
} from "./shared";
export function listingCount(tx: Tx, createdAt: Prisma.DateTimeFilter) {
  return tx.listing.count({ where: { createdAt } });
}
export const card = {
  id: true,
  title: true,
  priceVnd: true,
  status: true,
  version: true,
  categoryId: true,
  createdAt: true,
  seller: { select: { id: true, publicName: true } },
} as const;
export function toCard<T extends { priceVnd: bigint }>(row: T) {
  const { priceVnd, ...rest } = row;
  return { ...rest, priceVnd: Number(priceVnd) };
}
export async function listings(tx: Tx, input: unknown) {
  const q = listingQuery.parse(input);
  const rows = await tx.listing.findMany({
    where: {
      sellerId: q.sellerId,
      status: q.status,
      title: { contains: q.q, mode: "insensitive" },
      createdAt: range(q),
    },
    select: card,
    orderBy: newest,
    ...windowOf(q),
  });
  return page(rows.map(toCard), q.limit);
}
const listingQuery = z.strictObject({
  ...paging,
  ...dates,
  sellerId: uuid.optional(),
  q: text(100).optional(),
  status: z.enum(ListingStatus).optional(),
});
export async function listing(tx: Tx, id: string) {
  const { photos, ...row } = found(
    await tx.listing.findUnique({
      where: { id },
      select: {
        ...card,
        previousStatus: true,
        description: true,
        photos: { select: { assetId: true }, orderBy: { position: "asc" } },
      },
    }),
  );
  return { ...toCard(row), photoIds: photos.map((p) => p.assetId) };
}
