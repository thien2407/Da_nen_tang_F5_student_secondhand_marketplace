import { randomUUID } from "node:crypto";
import { AccountStatus, type PrismaClient } from "@prisma/client";
import { z } from "zod";
import { type Tx, check } from "../auth/service";
import { type Context, notify, change, type Publish } from "./events";
import { currentRestriction, active } from "./access";
import { record } from "./audit";
import { listingCount } from "./catalog";
import {
  dates,
  range,
  text,
  paging,
  newest,
  windowOf,
  page,
  found,
  conflict,
  uuid,
  reason,
} from "./shared";

const selection = (at: Date) => ({
  id: true as const,
  publicName: true as const,
  status: true as const,
  role: true as const,
  createdAt: true as const,
  restrictions: {
    where: active(at),
    select: {
      id: true as const,
      violationType: true as const,
      severity: true as const,
      reason: true as const,
      endsAt: true as const,
    },
    take: 1,
    orderBy: newest,
  },
});
function user<T extends { restrictions: unknown[] }>(row: T) {
  const { restrictions, ...user } = row;
  return { ...user, restriction: restrictions[0] ?? null };
}
export async function users(tx: Tx, input: unknown) {
  const q = userQuery.parse(input);
  const now = new Date();
  const rows = await tx.account.findMany({
    where: userFilters(q, now),
    select: selection(now),
    orderBy: newest,
    ...windowOf(q),
  });
  return page(rows.map(user), q.limit);
}
const userQuery = z.strictObject({
  ...dates,
  ...paging,
  status: z.enum(AccountStatus).optional(),
  q: text(100).optional(),
  restricted: z.stringbool({ truthy: ["true"], falsy: ["false"] }).optional(),
});
function userFilters(q: z.infer<typeof userQuery>, at: Date) {
  const search = { contains: q.q, mode: "insensitive" as const };
  return {
    createdAt: range(q),
    status: q.status,
    OR: q.q
      ? [
          { publicName: search },
          { email: search },
          ...(uuid.safeParse(q.q).success ? [{ id: q.q }] : []),
        ]
      : undefined,
    restrictions:
      q.restricted === undefined
        ? undefined
        : q.restricted
          ? { some: active(at) }
          : { none: active(at) },
  };
}
export async function account(tx: Tx, id: string) {
  const row = found(
    await tx.account.findUnique({
      where: { id },
      select: selection(new Date()),
    }),
  );
  const listings = await tx.listing.count({ where: { sellerId: id } });
  const reports = await tx.report.count({
    where: { listing: { sellerId: id } },
  });
  return { ...user(row), listings, reports };
}
export async function dashboard(tx: Tx, input: unknown) {
  const createdAt = range(z.strictObject(dates).parse(input));
  const [users, listings, reports, pending, restricted] = await Promise.all([
    tx.account.count({ where: { createdAt } }),
    listingCount(tx, createdAt),
    tx.report.count({ where: { createdAt } }),
    tx.report.count({ where: { createdAt, status: "PENDING" } }),
    tx.account.count({
      where: { createdAt, restrictions: { some: active(new Date()) } },
    }),
  ]);
  return { users, listings, reports, pending, restricted };
}
