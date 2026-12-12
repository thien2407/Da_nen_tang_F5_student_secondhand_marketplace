import { Prisma, PrismaClient, ProductCondition } from "@prisma/client";
import { z } from "zod";
import { check, route } from "../auth/service";
import type { Request, Response } from "express";

const schema = z.strictObject({
  q: z.string().trim().max(160).optional(),
  categoryId: z.uuid().optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
  condition: z.nativeEnum(ProductCondition).optional(),
  school: z.uuid().optional(),
  area: z.uuid().optional(),
  sort: z.enum(["newest", "price_asc", "price_desc"]).default("newest"),
  // filters
});
const card = {
  id: true,
  title: true,
  priceVnd: true,
  condition: true,
  categoryId: true,
  areaId: true,
  createdAt: true,
  status: true,
  version: true,
  photos: {
    orderBy: { position: "asc" },
    select: { assetId: true, isCover: true },
  },
} satisfies Prisma.ListingSelect;
type Item = Prisma.ListingGetPayload<{ select: typeof card }>;
function present({ photos, areaId, priceVnd, ...fields }: Item) {
  return {
    ...fields,
    priceVnd: Number(priceVnd),
    area: areaId,
    coverId: photos.find((p) => p.isCover)?.assetId,
  };
}
const seller = { id: true, publicName: true };
export function catalog(db: PrismaClient) {
  async function page(req: Request, res: Response, sellerId?: string) {
    const input = schema.parse(req.query);
    const where: Prisma.ListingWhereInput = {
      status: "ACTIVE",
      sellerId,
      seller: { status: "ACTIVE" },
    };
    if (input.q)
      where.title = {
        contains: input.q.replace(/[\\%_]/g, "\\$&"),
        mode: "insensitive",
      };
    where.categoryId = input.categoryId;
    const { minPrice, maxPrice } = input;
    check(
      minPrice === undefined || maxPrice === undefined || minPrice <= maxPrice,
    );
    if (minPrice !== undefined || maxPrice !== undefined)
      where.priceVnd = { gte: minPrice, lte: maxPrice };
    where.condition = input.condition;
    if (input.school)
      where.seller = { status: "ACTIVE", schoolId: input.school };
    where.areaId = input.area;
    // conditions
    const orderBy: Prisma.ListingOrderByWithRelationInput[] = [
      { createdAt: "desc" },
      { id: "desc" },
    ];
    if (input.sort !== "newest")
      orderBy.unshift({
        priceVnd: input.sort === "price_asc" ? "asc" : "desc",
      });
    // paging
    const rows = await db.listing.findMany({
      where,
      select: card,
      orderBy,
      take: 20,
    });
    res.json({
      data: { items: rows.map(present) },
      meta: { nextCursor: null },
      requestId: res.locals.requestId,
    });
  }
  return {
    feed: route((req, res) => page(req, res)),
    categories: route(async () => ({
      items: await db.category.findMany({
        where: { status: "ACTIVE" },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      }),
    })),
    areas: route(async () => ({
      items: await db.area.findMany({
        where: { active: true },
        select: { id: true, name: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
    })),
    // handlers
  };
}
