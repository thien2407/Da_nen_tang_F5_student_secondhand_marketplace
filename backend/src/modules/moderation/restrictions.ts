import { randomUUID } from "node:crypto";
import { AccountStatus, type PrismaClient } from "@prisma/client";
import { z } from "zod";
import { type Tx, check } from "../auth/service";
import { type Context, notify, change, jobRead, type Publish } from "./events";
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
const violationType = text(100);
const severity = text(50);
const justification = { violationType, severity, reason };
const limit = z.strictObject({
  ...justification,
  endsAt: z.iso.datetime().transform((value) => new Date(value)),
});
function validUntil(at: Date, endsAt: Date) {
  check(endsAt > at, 400, "VALIDATION_ERROR", "Hạn kết thúc phải ở tương lai.");
}
// The same gate is used for text, images and starting conversations.
export async function requireUnrestricted(tx: Tx, accountId: string) {
  check(
    !(await currentRestriction(tx, accountId)),
    403,
    "FORBIDDEN",
    "Bạn đang bị hạn chế đăng tin và gửi tin nhắn.",
  );
}
async function target(
  tx: Tx,
  id: string,
  expected: "ACTIVE" | "DISABLED" = "ACTIVE",
) {
  await tx.$queryRaw`SELECT id FROM "Account" WHERE id=${id}::uuid FOR UPDATE`;
  const account = found(
    await tx.account.findUnique({
      where: { id },
      select: { role: true as const, status: true as const },
    }),
  );
  check(
    account.role === "USER",
    403,
    "FORBIDDEN",
    "Chỉ áp dụng cho tài khoản người dùng.",
  );
  conflict(
    account.status === expected,
    "Trạng thái tài khoản không cho phép thao tác này.",
  );
  return account.status;
}
export async function restrict(
  ctx: Context,
  accountId: string,
  input: unknown,
) {
  const body = limit.parse(input);
  await target(ctx.tx, accountId);
  const at = new Date();
  validUntil(at, body.endsAt);
  conflict(
    !(await currentRestriction(ctx.tx, accountId, at)),
    "Tài khoản đang bị hạn chế.",
  );
  const { id } = await ctx.tx.restriction.create({
    data: { accountId, ...body, createdAt: at },
  });
  await accountChange(ctx, accountId, "USER_RESTRICTED", body.reason, null, {
    ...body,
    restrictionId: id,
  });
  return { id, ...body };
}
export async function setStatus(ctx: Context, id: string, input: unknown) {
  const { status, reason: why } = z
    .strictObject({ status: z.enum(["DISABLED", "ACTIVE"]), reason })
    .parse(input);
  const disabled = status === "DISABLED";
  const { tx } = ctx;
  const old = await target(tx, id, disabled ? "ACTIVE" : "DISABLED");
  await tx.account.update({ where: { id }, data: { status }, select: { id: true } });
  if (disabled) {
    const revokedAt = new Date();
    await tx.session.updateMany({
      where: { accountId: id, revokedAt: null },
      data: { revokedAt },
    });
    await tx.pushDevice.updateMany({
      where: { accountId: id, revokedAt: null },
      data: { enabled: false, revokedAt },
    });
  }
  await accountChange(
    ctx,
    id,
    disabled ? "USER_DISABLED" : "USER_ENABLED",
    why,
    { status: old },
    { status },
  );
  return { id, status };
}
export async function restore(ctx: Context, accountId: string, input: unknown) {
  const { restrictionId: id, reason: why } = z
    .strictObject({ restrictionId: uuid, reason })
    .parse(input);
  await target(ctx.tx, accountId);
  const restoredAt = new Date();
  const old = await ctx.tx.restriction.findFirst({
    where: { id, accountId, ...active(restoredAt) },
  });
  conflict(old);
  await ctx.tx.restriction.update({ where: { id }, data: { restoredAt } });
  await accountChange(
    ctx,
    accountId,
    "USER_RESTORED",
    why,
    { ...old, restrictionId: id },
    { restoredAt },
  );
  return { id };
}
// Authorization uses endsAt directly, independently of this idempotent job.
export async function expireRestrictions(
  db: PrismaClient,
  publish?: Publish,
  at = new Date(),
) {
  const due = await jobRead(db, (tx) => tx.restriction.findMany({
    where: { restoredAt: null, endsAt: { lte: at } },
    orderBy: { endsAt: "asc" },
    take: 200,
  }));
  for (const r of due) {
    const original = await jobRead(db, (tx) => tx.audit.findFirst({
      where: {
        targetId: r.accountId,
        action: "USER_RESTRICTED",
        after: { path: ["restrictionId"], equals: r.id },
      },
      select: { actorId: true as const },
    }));
    await change(
      db,
      original?.actorId ?? r.accountId,
      async (ctx) => {
        const taken = await ctx.tx.restriction.updateMany({
          where: { id: r.id, restoredAt: null },
          data: { restoredAt: r.endsAt },
        });
        if (!taken.count) return;
        // Never reactivate a disabled, deleted or pending account.
        if (original)
          await record(
            ctx.tx,
            original.actorId,
            "USER_RESTORED",
            r.accountId,
            "Tự động hết hạn theo quyết định ban đầu",
            { ...r, restrictionId: r.id },
            { restoredAt: r.endsAt },
          );
        const account = await ctx.tx.account.findUnique({
          where: { id: r.accountId },
          select: { status: true as const },
        });
        if (
          account?.status === "ACTIVE" &&
          !(await currentRestriction(ctx.tx, r.accountId, at))
        )
          await accountNotice(ctx, r.accountId, "USER_RESTORED");
      },
      publish,
    );
  }
}
type AccountAction =
  "USER_RESTRICTED" | "USER_RESTORED" | "USER_DISABLED" | "USER_ENABLED";
async function accountNotice(ctx: Context, id: string, action: AccountAction) {
  await notify(ctx, id, action, id);
  ctx.events.push({
    eventId: randomUUID(),
    name: "account.status.changed",
    recipientId: id,
    targetId: id,
  });
}
async function accountChange(
  ctx: Context,
  id: string,
  action: AccountAction,
  why: string,
  before: Record<string, unknown> | null,
  after: Record<string, unknown>,
) {
  await record(ctx.tx, ctx.actorId, action, id, why, before, after);
  await accountNotice(ctx, id, action);
}
