import { Router } from "express";
import { z } from "zod";
import {
  PrismaClient,
  ProductCondition,
  type ListingStatus,
} from "@prisma/client";
import { actor, check, route, type Tx } from "../auth/controller";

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
  check(!blocked, 403, "FORBIDDEN", "Tài khoản đang bị hạn chế.");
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

export function listingRouter(db: PrismaClient, secret: string) {
  const router = Router();
  router.post(
    "/listings",
    route(async (req) => {
      const { accountId: sellerId } = await actor(db, secret, req);
      const input = fields.parse(req.body);
      return db.$transaction(async (tx) => {
        await allowed(tx, sellerId);
        // retry
        return tx.listing.create({
          data: { sellerId, ...(await content(tx, sellerId, input)) },
          select: receipt,
        });
      });
    }, 201),
  );
  // endpoints
  return router;
}
