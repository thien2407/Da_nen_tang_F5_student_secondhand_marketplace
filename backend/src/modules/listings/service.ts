import { serviceQuery } from "../../db/service";
import {
  editable,
  currentVersion,
  ownerCanChange,
  accountCanWrite,
} from "../availability/policy";
import { withActor } from "../../db/withActor";
import { createHash } from "node:crypto";

import { z } from "zod";
import {
  PrismaClient,
  ProductCondition,
  type ListingStatus,
} from "@prisma/client";
import { actor, check, route, type Tx } from "../auth/service";

const uuid = z.uuid();
const fields = z.strictObject({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  priceVnd: z.number().int().nonnegative(),
  categoryId: uuid,
  area: uuid,
  condition: z.nativeEnum(ProductCondition),
  photoIds: z.array(uuid).min(1).max(5),
  coverId: uuid,
});
const receipt = { id: true, status: true, version: true } as const;
async function allowed(tx: Tx, accountId: string) {
  const blocked = await tx.restriction.findFirst({
    where: {
      accountId,
      restoredAt: null,
      OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }],
    },
  });
  const account = await tx.account.findUniqueOrThrow({
    where: { id: accountId },
    select: { status: true },
  });
  check(
    accountCanWrite(account.status, !!blocked),
    403,
    "FORBIDDEN",
    "Tài khoản đang bị hạn chế.",
  );
}
async function content(
  tx: Tx,
  sellerId: string,
  input: z.infer<typeof fields>,
) {
  const { area, photoIds, coverId, ...data } = input;
  check(
    photoIds.includes(coverId) && new Set(photoIds).size === photoIds.length,
  );
  check(
    await tx.category.findFirst({
      where: { id: data.categoryId, status: "ACTIVE" },
    }),
  );
  check(await tx.area.findFirst({ where: { id: area, active: true } }));
  const count = await tx.mediaAsset.count({
    where: {
      id: { in: photoIds },
      purpose: "LISTING",
      ownerId: sellerId,
      deletedAt: null,
      status: "READY",
    },
  });
  check(count === photoIds.length, 403, "FORBIDDEN", "Ảnh không khả dụng.");
  return {
    ...data,
    areaId: area,
    photos: {
      create: photoIds.map((assetId, position) => ({
        assetId,
        position,
        isCover: assetId === coverId,
      })),
    },
  };
}

export function listingsService(db: PrismaClient, secret: string) {
  const include = {
    seller: { select: { id: true, publicName: true } },
    photos: { orderBy: { position: "asc" as const } },
  };
  type Row = import("@prisma/client").Prisma.ListingGetPayload<{
    include: typeof include;
  }>;
  function view(row: Row) {
    const {
      photos,
      areaId,
      priceVnd,
      sellerId,
      previousStatus,
      requestKey,
      requestHash,
      ...other
    } = row;
    void sellerId;
    void requestKey;
    void requestHash;
    void previousStatus;
    return {
      ...other,
      area: areaId,
      priceVnd: Number(priceVnd),
      photoIds: photos.map((p) => p.assetId),
      coverId: photos.find((p) => p.isCover)?.assetId,
    };
  }
  async function owned(
    tx: Tx,
    id: string | undefined,
    sellerId: string,
    version?: number,
  ) {
    if (version !== undefined)
      await tx.$queryRaw`SELECT id FROM "Listing" WHERE id=${uuid.parse(id)}::uuid AND "sellerId"=${sellerId}::uuid FOR UPDATE`;
    const owner = await tx.listing.findUnique({
      where: { id: uuid.parse(id) },
      select: { sellerId: true },
    });
    if (owner)
      check(
        owner.sellerId === sellerId,
        403,
        "FORBIDDEN",
        "Bạn không sở hữu tin.",
      );
    const row = await tx.listing.findUnique({
      where: { id: uuid.parse(id) },
      include,
    });
    check(
      row && row.status !== "DELETED",
      404,
      "NOT_FOUND",
      "Không tìm thấy tin.",
    );
    check(row.sellerId === sellerId, 403, "FORBIDDEN", "Bạn không sở hữu tin.");
    if (version !== undefined)
      check(
        currentVersion(row.version, version),
        409,
        "CONFLICT",
        "Tin đã thay đổi.",
      );
    return row;
  }
  async function transition(
    tx: Tx,
    id: string | undefined,
    sellerId: string,
    version: number,
    status: ListingStatus,
  ) {
    const row = await owned(tx, id, sellerId, version);
    check(
      ownerCanChange(row.status, status),
      409,
      "CONFLICT",
      "Không thể chuyển trạng thái này.",
    );
    if (status === "ACTIVE") await allowed(tx, sellerId);
    return tx.listing.update({
      where: { id: row.id, version, sellerId },
      data: { status, version: { increment: 1 } },
      select: receipt,
    });
  }
  return {
    postListings: route(async (req) => {
      const { accountId: sellerId } = await actor(db, secret, req);
      const input = fields.parse(req.body);
      return withActor(db, sellerId, async (tx) => {
        await allowed(tx, sellerId);
        const key = z
          .string()
          .trim()
          .min(1)
          .max(200)
          .parse(req.get("Idempotency-Key"));
        const requestHash = createHash("sha256")
          .update(JSON.stringify(input))
          .digest("hex");
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${sellerId + key},0))`;
        const existing = await tx.listing.findFirst({
          where: { sellerId, requestKey: key },
        });
        if (existing) {
          check(
            existing.requestHash === requestHash,
            409,
            "CONFLICT",
            "Mã gửi đã được sử dụng.",
          );
          return { id: existing.id, status: "ACTIVE", version: 1 };
        }
        return tx.listing.create({
          data: {
            sellerId,
            requestKey: key,
            requestHash,
            ...(await content(tx, sellerId, input)),
          },
          select: receipt,
        });
      });
    }, 201),
    patchListingsId: route(async (req) => {
      const { accountId } = await actor(db, secret, req);
      const { version, ...patch } = fields
        .partial()
        .extend({ version: z.number().int().positive() })
        .parse(req.body);
      check(Object.keys(patch).length > 0);
      return withActor(db, accountId, async (tx) => {
        await allowed(tx, accountId);
        const row = await owned(tx, req.params.id, accountId, version);
        check(editable(row.status), 409, "CONFLICT", "Không thể sửa tin.");
        const input = fields.parse({
          ...fields.strip().parse(view(row)),
          ...patch,
        });
        const data = await content(tx, accountId, input);
        await tx.photo.deleteMany({ where: { listingId: row.id } });
        return tx.listing.update({
          where: { id: row.id, version },
          data: { ...data, version: { increment: 1 } },
          select: receipt,
        });
      });
    }),
    getMeListings: route(async (req) => {
      const { accountId: sellerId } = await actor(db, secret, req);
      const status = z
        .enum(["ACTIVE", "SOLD", "HIDDEN", "REMOVED"])
        .optional()
        .parse(req.query.status);
      const cursor = uuid.optional().parse(req.query.cursor);
      const rows = await withActor(db, sellerId, (tx) =>
        tx.listing.findMany({
          where: { sellerId, status: status ?? { not: "DELETED" } },
          include,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
        }),
      );
      return { items: rows.map(view) };
    }),
    getMeListingsId: route(async (req) => {
      const { accountId } = await actor(db, secret, req);
      return withActor(db, accountId, async (tx) =>
        view(await owned(tx, req.params.id, accountId)),
      );
    }),
    getCategories: route(async () => ({
      items: await serviceQuery(db, "catalog", (tx) =>
        tx.category.findMany({
          where: { status: "ACTIVE" },
          select: { id: true, name: true },
        }),
      ),
    })),
    getAreas: route(async () => ({
      items: await serviceQuery(db, "catalog", (tx) =>
        tx.area.findMany({
          where: { active: true },
          select: { id: true, name: true },
          orderBy: { sortOrder: "asc" },
        }),
      ),
    })),
    deleteListingsId: route(async (req) => {
      const { accountId } = await actor(db, secret, req);
      return withActor(db, accountId, (tx) =>
        transition(
          tx,
          req.params.id,
          accountId,
          z.coerce.number().int().positive().parse(req.query.version),
          "DELETED",
        ),
      );
    }),
    patchListingsIdStatus: route(async (req) => {
      const { accountId } = await actor(db, secret, req);
      const { status, version } = z
        .strictObject({
          status: z.enum(["ACTIVE", "HIDDEN", "SOLD"]),
          version: z.number().int().positive(),
        })
        .parse(req.body);
      return withActor(db, accountId, (tx) =>
        transition(tx, req.params.id, accountId, version, status),
      );
    }),
  };
}
