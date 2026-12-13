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
const moderation = z.strictObject({
  action: z.enum(["WARN", "REMOVE", "RESTORE"]),
  reason,
  version: z.number().int().positive(),
});
export async function moderate(ctx: Context, id: string, input: unknown) {
  const { action, reason: why, version } = moderation.parse(input);
  const { tx, actorId } = ctx;
  await lockListing(tx, id);
  const row = found(
    await tx.listing.findUnique({
      where: { id },
      select: {
        sellerId: true,
        version: true,
        status: true,
        previousStatus: true,
      },
    }),
  );
  conflict(row.version === version && row.status !== "DELETED");
  const next = nextState(row, action);
  const saved = await tx.listing.update({
    where: { id, version },
    data: {
      ...next,
      moderationReason: action === "RESTORE" ? null : why,
      version: { increment: 1 },
    },
    select: { id: true, version: true, status: true },
  });
  const event =
    action === "WARN"
      ? "LISTING_WARNED"
      : action === "REMOVE"
        ? "LISTING_REMOVED"
        : "LISTING_RESTORED";
  await record(tx, actorId, event, id, why, row, { ...next, ...saved });
  await sellerNotice(ctx, row.sellerId, event, id);
  if (action !== "WARN") listingChanged(ctx, saved);
  return saved;
}
function nextState(
  row: { status: ListingStatus; previousStatus: ListingStatus | null },
  action: "WARN" | "REMOVE" | "RESTORE",
) {
  if (action !== "RESTORE") {
    conflict(row.status !== "REMOVED");
    return action === "REMOVE"
      ? { status: ListingStatus.REMOVED, previousStatus: row.status }
      : { status: row.status, previousStatus: row.previousStatus };
  }
  const prev = row.previousStatus;
  conflict(prev && canRestore("ADMIN", row.status, prev, prev));
  return { status: prev, previousStatus: null };
}
// Chat reads the locked Listing status. Clients retain their history.
function listingChanged(ctx: Context, row: { id: string; version: number }) {
  ctx.events.push({
    name: "listing.changed",
    eventId: randomUUID(),
    targetId: row.id,
    version: row.version,
  });
}
// Consumers re-read availability without modifying a user's Favorite revision.
export async function availableListings(tx: Tx, ids: string[]) {
  return tx.listing.findMany({
    where: { id: { in: ids }, status: "ACTIVE", seller: { status: "ACTIVE" } },
    select: { id: true, version: true },
  });
}
export async function categories(tx: Tx, input: unknown) {
  const q = z
    .strictObject({ ...paging, status: z.enum(CategoryStatus).optional() })
    .parse(input);
  const rows = await tx.category.findMany({
    where: { status: q.status },
    orderBy: [{ name: "asc" }, { id: "asc" }],
    ...windowOf(q),
  });
  const used = await usage(
    tx,
    rows.map((c) => c.id),
  );
  return page(
    rows.map((c) => ({ ...c, used: used.has(c.id) })),
    q.limit,
  );
}
const name = text(100).transform((v) =>
  v.normalize("NFC").replace(/\s+/gu, " "),
);
async function unique(tx: Tx, value: string, id?: string) {
  const other = await tx.category.findFirst({
    where: {
      id: id ? { not: id } : undefined,
      name: { equals: value, mode: "insensitive" },
    },
  });
  conflict(!other, "Tên danh mục đã tồn tại.");
}
export async function createCategory(ctx: Context, input: unknown) {
  const data = z.strictObject({ name }).parse(input);
  await unique(ctx.tx, data.name);
  const row = await ctx.tx.category.create({ data });
  await categoryAudit(ctx, "CATEGORY_CREATED", null, row);
  return row;
}
const expected = {
  expectedName: text(100),
  expectedStatus: z.enum(CategoryStatus),
};
export async function editCategory(
  ctx: Context,
  id: string,
  input: unknown,
  remove = false,
) {
  const schema = z.strictObject({
    ...expected,
    name: name.optional(),
    status: z.enum(CategoryStatus).optional(),
  });
  const body = z.strictObject(expected);
  const data = schema.parse(remove ? body.parse(input) : input);
  const { tx } = ctx;
  await tx.$queryRaw`SELECT id FROM "Category" WHERE id=${id}::uuid FOR UPDATE`;
  const old = found(await tx.category.findUnique({ where: { id } }));
  conflict(
    old.status === data.expectedStatus && old.name === data.expectedName,
  );
  if (remove) return deleteCategory(ctx, old);
  check(
    (data.name && data.name !== old.name) ||
      (data.status && data.status !== old.status),
  );
  if (data.name) await unique(tx, data.name, id);
  const row = await tx.category.update({
    where: { id },
    data: { name: data.name, status: data.status },
  });
  await categoryAudit(
    ctx,
    row.status === old.status
      ? "CATEGORY_UPDATED"
      : row.status === "ACTIVE"
        ? "CATEGORY_ENABLED"
        : "CATEGORY_DISABLED",
    old,
    row,
  );
  return row;
}
type Category = { id: string; name: string; status: CategoryStatus };
async function usage(tx: Tx, ids: string[]) {
  if (!ids.length) return new Set<string>();
  const history = await tx.$queryRaw<
    { id: string }[]
  >`SELECT id FROM "CategoryUsage" WHERE id = ANY(${ids}::uuid[]) UNION SELECT "categoryId" AS id FROM "Listing" WHERE "categoryId" = ANY(${ids}::uuid[])`;
  return new Set(history.map((r) => r.id));
}
async function deleteCategory(ctx: Context, old: Category) {
  conflict(
    !(await usage(ctx.tx, [old.id])).size,
    "Danh mục đã từng được sử dụng. Hãy tắt thay vì xóa.",
  );
  await ctx.tx.category.delete({ where: { id: old.id } });
  await categoryAudit(ctx, "CATEGORY_DELETED", old, null);
  return old;
}
const categoryReasons = {
  CATEGORY_CREATED: "Tạo danh mục",
  CATEGORY_UPDATED: "Sửa tên danh mục",
  CATEGORY_ENABLED: "Kích hoạt lại danh mục",
  CATEGORY_DISABLED: "Tắt danh mục",
  CATEGORY_DELETED: "Xóa danh mục chưa sử dụng",
};
function categoryAudit(
  ctx: Context,
  action: keyof typeof categoryReasons,
  before: Category | null,
  after: Category | null,
) {
  return record(
    ctx.tx,
    ctx.actorId,
    action,
    (before ?? after)!.id,
    categoryReasons[action],
    before,
    after,
  );
}

// Seller-facing notices are separate from the private report result.
// Check ownership again here so no caller can use arbitrary IDs to read a notice.
export async function sellerNotices(tx: Tx, sellerId: string, ids: string[]) {
  if (!ids.length) return new Map<string, string>();
  const rows = await tx.audit.findMany({
    where: {
      targetId: { in: ids },
      action: { in: ["LISTING_WARNED", "LISTING_REMOVED", "LISTING_RESTORED"] },
    },
    distinct: ["targetId"],
    orderBy: newest,
    select: { targetId: true, action: true, reason: true },
  });
  const owned = await tx.listing.findMany({
    where: { id: { in: ids }, sellerId },
    select: { id: true },
  });
  const permitted = new Set(owned.map((r) => r.id));
  return new Map(
    rows
      .filter(
        (r) => permitted.has(r.targetId) && r.action !== "LISTING_RESTORED",
      )
      .map((r) => [r.targetId, r.reason]),
  );
}
