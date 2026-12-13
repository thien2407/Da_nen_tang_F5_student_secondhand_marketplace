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
const pageInput = z.strictObject({
  ...pageFields,
  viewed: z
    .string()
    .max(1850)
    .transform((v) => v.split(","))
    .pipe(z.array(uuid).max(50))
    .optional(),
});
const deltaInput = z.strictObject({
  ...pageFields,
  afterRevision: decimal.default("0"),
});
const mutationInput = z
  .strictObject({
    deviceId: z
      .string()
      .regex(/^[a-f0-9]{32}$/)
      .optional(),
    sequence: z
      .number()
      .int()
      .positive()
      .max(Number.MAX_SAFE_INTEGER)
      .optional(),
    present: z.boolean(),
    operationId: uuid,
    version: z.number().int().min(0).max(2147483647),
  })
  .refine((v) => (v.deviceId === undefined) === (v.sequence === undefined));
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
  unavailableViewed?: string[],
  soldViewed?: string[],
) {
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  const nextCursor =
    last && rows.length > limit ? encode(scope, last.revision, upper) : null;
  return res.json({
    data: { items },
    meta: { nextCursor, unavailableViewed, soldViewed },
    requestId: res.locals.requestId,
  });
}

export function favoritesService(db: PrismaClient, secret: string) {
  const list = route(async (req, res) => {
    const { accountId } = await actor(db, secret, req);
    const input = pageInput.parse(req.query);
    const scope = pageScope(accountId, "favorites", input.limit);
    const cursor = decode(input.cursor, scope);
    let soldViewed: string[] | undefined;
    let unavailableViewed: string[] | undefined;
    const rows = await favoriteRepository(db, accountId).read(async (tx) => {
      if (input.viewed) {
        const visible = await tx.$queryRaw<
          { id: string; availability: string }[]
        >`SELECT * FROM public.vku_viewed_availability(${input.viewed}::uuid[])`;
        const ids = new Set(
          visible.filter((r) => r.availability === "ACTIVE").map((r) => r.id),
        );
        soldViewed = visible
          .filter((r) => r.availability === "SOLD")
          .map((r) => r.id);
        unavailableViewed = input.viewed.filter((id) => !ids.has(id));
      }
      const saved = await tx.favorite.findMany({
        where: {
          accountId,
          present: true,
          revision: cursor ? { lt: BigInt(cursor.next) } : undefined,
        },
        orderBy: [{ revision: "desc" }, { listingId: "desc" }],
        take: input.limit + 1,
      });
      if (!saved.length) return [];
      const states = await tx.$queryRaw<
        { listingId: string; availability: string }[]
      >`SELECT * FROM public.vku_saved_availability WHERE "listingId"=ANY(${saved.map((r) => r.listingId)}::uuid[])`;
      const lookup = new Map(states.map((r) => [r.listingId, r.availability]));
      const active = await tx.listing.findMany({
        where: {
          id: {
            in: saved
              .filter((r) => lookup.get(r.listingId) === "ACTIVE")
              .map((r) => r.listingId),
          },
          status: "ACTIVE",
        },
        select: { id: true, title: true, priceVnd: true },
      });
      const cards = new Map(
        active.map((r) => [r.id, { ...r, priceVnd: Number(r.priceVnd) }]),
      );
      return saved.map((r) => ({
        snapshot: cards.get(r.listingId) ?? null,
        ...favorite(r),
        availability: lookup.get(r.listingId) ?? "UNAVAILABLE",
      }));
    });
    return sendPage(
      res,
      rows,
      input.limit,
      scope,
      null,
      unavailableViewed,
      soldViewed,
    );
  });

  const changes = route(async (req, res) => {
    const { accountId } = await actor(db, secret, req);
    const input = deltaInput.parse(req.query);
    const scope = pageScope(
      accountId,
      "changes",
      input.afterRevision,
      input.limit,
    );
    const cursor = decode(input.cursor, scope);
    const after = BigInt(cursor?.next ?? input.afterRevision);
    const { entries, upper } = await favoriteRepository(db, accountId).read(
      async (tx) => {
        const latest =
          cursor?.upper ??
          (
            await tx.favorite.aggregate({
              where: { accountId },
              _max: { revision: true },
            })
          )._max.revision?.toString() ??
          "0";
        const range = { gt: after, lte: BigInt(latest) };
        const [current, journal] = await Promise.all([
          tx.favorite.findMany({
            where: { accountId, revision: range },
            orderBy: { revision: "asc" },
            take: input.limit + 1,
          }),
          tx.operation.findMany({
            where: { accountId, revision: range },
            orderBy: { revision: "asc" },
            take: input.limit + 1,
          }),
        ]);
        const unique = new Map(
          current.map((row) => [row.revision, favorite(row)]),
        );
        for (const op of journal) {
          if (!unique.has(op.revision))
            unique.set(op.revision, {
              listingId: op.listingId,
              ...journalEntry.parse(op.result),
            });
        }
        const entries = [...unique.keys()]
          .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
          .map((revision) => unique.get(revision)!);
        return { upper: latest, entries };
      },
    );
    return sendPage(res, entries, input.limit, scope, upper);
  });

  const setFavorite = route(async (req: Request, res: Response) => {
    const session = await actor(db, secret, req);
    const { accountId } = session;
    const listingId = uuid.parse(req.params.id);
    const input = mutationInput.parse(req.body);
    const repository = favoriteRepository(db, accountId);
    const result = await repository.write(async (tx) => {
      const previous = await tx.operation.findUnique({
        where: {
          accountId_operationId: { accountId, operationId: input.operationId },
        },
      });
      if (previous) {
        check(
          previous.listingId === listingId &&
            previous.present === input.present &&
            previous.baseVersion === input.version &&
            (previous.deviceId.includes("-") ||
              (previous.deviceId === input.deviceId &&
                previous.sequence === BigInt(input.sequence!))),
          409,
          "IDEMPOTENCY_CONFLICT",
          "Mã thao tác đã được dùng với nội dung khác.",
        );
        const payload = journalEntry.parse(previous.result);
        return {
          receipt: {
            present: payload.present,
            version: payload.version,
            revision: payload.revision,
          },
        };
      }
      if (input.deviceId && input.sequence) {
        const duplicate = await tx.operation.findFirst({
          where: {
            accountId,
            deviceId: input.deviceId,
            sequence: BigInt(input.sequence),
          },
          select: { operationId: true },
        });
        check(
          !duplicate,
          409,
          "IDEMPOTENCY_CONFLICT",
          "Thứ tự đồng bộ đã được dùng.",
        );
      }
      const current = await tx.favorite.findUnique({
        where: repository.key(listingId),
      });
      if ((current?.version ?? 0) !== input.version)
        return {
          conflict: current
            ? favorite(current)
            : {
                listingId,
                present: false,
                version: 0,
                revision: "0",
                deletedAt: null,
              },
        };
      if (input.present || !current) {
        const listing = await tx.listing.findUnique({
          where: { id: listingId },
          select: { status: true },
        });
        check(
          listing?.status === "ACTIVE",
          404,
          "NOT_FOUND",
          "Tin không còn khả dụng.",
        );
      }
      const deletedAt = input.present
        ? null
        : (current?.deletedAt ?? new Date());
      const changes = { present: input.present, deletedAt };
      const row = await tx.favorite.upsert({
        where: repository.key(listingId),
        create: { accountId, listingId, ...changes },
        update: changes,
      });
      const state = favorite(row);
      const receipt = {
        present: state.present,
        version: state.version,
        revision: state.revision,
      };
      await tx.operation.create({
        data: {
          accountId,
          listingId,
          operationId: input.operationId,
          present: input.present,
          baseVersion: input.version,
          deviceId: input.deviceId ?? session.id,
          sequence:
            input.sequence === undefined
              ? row.revision
              : BigInt(input.sequence),
          revision: row.revision,
          result: { ...receipt, deletedAt: state.deletedAt },
        },
      });
      return { receipt };
    });
    if (result.conflict) {
      res.locals.errorCode = "VERSION_CONFLICT";
      return res.status(409).json({
        code: "VERSION_CONFLICT",
        message: "Yêu thích đã thay đổi trên thiết bị khác.",
        fields: { current: result.conflict },
        requestId: res.locals.requestId,
      });
    }
    return result.receipt;
  });

  return { list, changes, setFavorite };
}
