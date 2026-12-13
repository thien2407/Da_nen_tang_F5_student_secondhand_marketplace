import { serviceQuery } from "../../db/service";
import { createHash } from "node:crypto";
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
  cursor: z.string().max(500).optional(),
});
export const card = {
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
export function present({ photos, areaId, priceVnd, ...fields }: Item) {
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
        contains: input.q
          .normalize("NFC")
          .toLocaleLowerCase("vi")
          .replace(/[\\%_]/g, "\\$&"),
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
    const signature = JSON.stringify({ ...input, cursor: undefined, sellerId });
    const scope = createHash("sha256").update(signature).digest("hex");
    if (input.cursor) {
      let decoded: unknown;
      try {
        decoded = JSON.parse(Buffer.from(input.cursor, "base64url").toString());
      } catch {
        check(false);
      }
      const token = z
        .object({
          id: z.uuid(),
          time: z.iso.datetime(),
          price: z.string().regex(/^\d{1,19}$/),
          scope: z.literal(scope),
        })
        .parse(decoded);
      const time = new Date(token.time);
      const older: Prisma.ListingWhereInput = {
        OR: [
          { createdAt: { lt: time } },
          { createdAt: time, id: { lt: token.id } },
        ],
      };
      const price = BigInt(token.price);
      where.AND =
        input.sort === "newest"
          ? older
          : {
              OR: [
                {
                  priceVnd:
                    input.sort === "price_asc" ? { gt: price } : { lt: price },
                },
                { priceVnd: price, ...older },
              ],
            };
    }
    const rows = await serviceQuery(db, "catalog", (tx) =>
      tx.listing.findMany({
        where,
        select: card,
        orderBy,
        take: 21,
      }),
    );
    const more = rows.length > 20;
    if (more) rows.pop();
    const last = rows.at(-1);
    const nextCursor =
      more && last
        ? Buffer.from(
            JSON.stringify({
              id: last.id,
              time: last.createdAt.toISOString(),
              price: String(last.priceVnd),
              scope,
            }),
          ).toString("base64url")
        : null;
    res.json({
      data: { items: rows.map(present) },
      meta: { nextCursor },
      requestId: res.locals.requestId,
    });
  }
  return {
    feed: route((req, res) => page(req, res)),
    categories: route(async () => ({
      items: await serviceQuery(db, "catalog", (tx) =>
        tx.category.findMany({
          where: { status: "ACTIVE" },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        }),
      ),
    })),
    areas: route(async () => ({
      items: await serviceQuery(db, "catalog", (tx) =>
        tx.area.findMany({
          where: { active: true },
          select: { id: true, name: true },
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        }),
      ),
    })),
    detail: route(async (req) => {
      const id = z.uuid().parse(req.params.id);
      const row = await serviceQuery(db, "catalog", async (tx) => {
        const active = await tx.listing.findFirst({
          where: {
            id,
            status: "ACTIVE",
            seller: { status: "ACTIVE" },
          },
          select: { ...card, description: true, seller: { select: seller } },
        });
        if (active) return active;
        const [marker] = await tx.$queryRaw<
          { sold: boolean }[]
        >`SELECT public.vku_public_sold(${id}::uuid) AS sold`;
        check(!marker?.sold, 404, "LISTING_SOLD", "Tin đã bán.");
        return null;
      });
      check(row, 404, "NOT_FOUND", "Tin không còn khả dụng.");
      return { ...present(row), photoIds: row.photos.map((p) => p.assetId) };
    }),
    profile: route(async (req) => {
      const row = await serviceQuery(db, "catalog", (tx) =>
        tx.account.findFirst({
          where: { id: z.uuid().parse(req.params.id), status: "ACTIVE" },
          select: seller,
        }),
      );
      check(row, 404, "NOT_FOUND", "Hồ sơ không khả dụng.");
      return row;
    }),
    inventory: route(async (req, res) => {
      const id = z.uuid().parse(req.params.id);
      check(
        await serviceQuery(db, "catalog", (tx) =>
          tx.account.findFirst({
            where: { id, status: "ACTIVE" },
            select: { id: true },
          }),
        ),
        404,
        "NOT_FOUND",
        "Hồ sơ không khả dụng.",
      );
      return page(req, res, id);
    }),
    // handlers
  };
}
