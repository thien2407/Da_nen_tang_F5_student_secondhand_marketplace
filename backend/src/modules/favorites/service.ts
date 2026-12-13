import { createHash } from "node:crypto";
import type { Favorite, PrismaClient } from "@prisma/client";
import type { Request, Response } from "express";
import { z } from "zod";
import { actor, check, route } from "../auth/service";
import { favoriteRepository } from "./repository";

const uuid = z.uuid();
const decimal = z
  .string()
  .regex(/^(0|[1-9]\d{0,18})$/)
  .refine((value) => BigInt(value) <= 9223372036854775807n);
const pageFields = {
  cursor: z.string().max(500).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};
const pageInput = z.strictObject(pageFields);
const deltaInput = z.strictObject({
  ...pageFields,
  afterRevision: decimal.default("0"),
});
const mutationInput = z.strictObject({
  present: z.boolean(),
  operationId: uuid,
  version: z.number().int().min(0).max(2147483647),
});
const confirmation = z.strictObject({
  present: z.boolean(),
  version: z.number().int().positive(),
  revision: decimal,
});
const journalEntry = confirmation.extend({
  deletedAt: z.iso.datetime().nullable(),
});

const tokenShape = z.strictObject({
  scope: z.string(),
  next: decimal,
  upper: decimal.nullable(),
});

function decode(cursor: string | undefined, scope: string) {
  if (!cursor) return null;
  let data: unknown;
  try {
    data = JSON.parse(Buffer.from(cursor, "base64url").toString());
  } catch {
    check(false);
  }
  const token = tokenShape.parse(data);
  check(token.scope === scope);
  return token;
}

function encode(scope: string, next: string, upper: string | null) {
  return Buffer.from(JSON.stringify({ scope, next, upper })).toString(
    "base64url",
  );
}

function pageScope(accountId: string, ...options: (string | number)[]) {
  return createHash("sha256")
    .update(JSON.stringify([accountId, ...options]))
    .digest("hex");
}

function favorite(row: Favorite) {
  return {
    listingId: row.listingId,
    present: row.present,
    version: row.version,
    revision: row.revision.toString(),
    deletedAt: row.deletedAt?.toISOString() ?? null,
  };
}

function sendPage<T extends { revision: string }>(
  res: Response,
  rows: T[],
  limit: number,
  scope: string,
  upper: string | null,
) {
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  const nextCursor =
    last && rows.length > limit ? encode(scope, last.revision, upper) : null;
  return res.json({
    data: { items },
    meta: { nextCursor },
    requestId: res.locals.requestId,
  });
}

export function favoritesService(db: PrismaClient, secret: string) {
  const list = route(async (req, res) => {
    const { accountId } = await actor(db, secret, req);
    const input = pageInput.parse(req.query);
    const scope = pageScope(accountId, "favorites", input.limit);
    const cursor = decode(input.cursor, scope);
    const rows = await favoriteRepository(db, accountId).read((tx) =>
      tx.favorite.findMany({
        where: {
          accountId,
          present: true,
          revision: cursor ? { lt: BigInt(cursor.next) } : undefined,
        },
        orderBy: [{ revision: "desc" }, { listingId: "desc" }],
        take: input.limit + 1,
      }),
    );
    return sendPage(res, rows.map(favorite), input.limit, scope, null);
  });

  return { list };
}
