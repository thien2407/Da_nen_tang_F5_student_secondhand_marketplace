import type { PrismaClient, Prisma } from "@prisma/client";
import { serviceQuery } from "../../db/service";
import { card, present } from "../catalog/service";
import type { filters } from "./filters";
import { extractFacts, sellerFacts, type Facts } from "./facts";
export type Card = ReturnType<typeof present> & Facts;
type Filters = ReturnType<typeof filters>["result"];
function match(f: Partial<Filters>, ids?: string[]): Prisma.ListingWhereInput {
  return {
    id: ids ? { in: ids } : undefined,
    status: "ACTIVE",
    seller: { status: "ACTIVE", schoolId: f.schoolId },
    title: f.keyword
      ? {
          contains: f.keyword.normalize("NFC").replace(/[\\%_]/g, "\\$&"),
          mode: "insensitive",
        }
      : undefined,
    priceVnd: { gte: f.minPrice, lte: f.maxPrice },
    categoryId: f.categoryId,
    condition: f.condition,
    areaId: f.areaId,
  };
}
export function store(db: PrismaClient) {
  return {
    async refs(scope: "all" | "areas" = "all") {
      const [schools, categories, areas] = await Promise.all([
        scope === "areas"
          ? []
          : serviceQuery(db, "auth", (t) =>
              t.school.findMany({
                where: { active: true },
                select: { id: true, name: true, shortName: true },
              }),
            ),
        scope === "areas"
          ? []
          : serviceQuery(db, "catalog", (t) =>
              t.category.findMany({
                where: { status: "ACTIVE" },
                select: { id: true, name: true },
              }),
            ),
        serviceQuery(db, "catalog", (t) =>
          t.area.findMany({
            where: { active: true },
            select: { id: true, name: true },
          }),
        ),
      ]);
      return { schools, categories, areas };
    },
    async count(f: Partial<Filters>) {
      return serviceQuery(db, "catalog", (tx) =>
        tx.listing.count({ where: match(f) }),
      );
    },
    async find(f: Partial<Filters>, ids?: string[]) {
      const orderBy: Prisma.ListingOrderByWithRelationInput[] = [
        { createdAt: "desc" },
        { id: "desc" },
      ];
      if (f.sort && f.sort !== "newest")
        orderBy.unshift({ priceVnd: f.sort === "price_asc" ? "asc" : "desc" });
      const rows = await serviceQuery(db, "catalog", (t) =>
        t.listing.findMany({
          select: { ...card, description: true },
          take: 5,
          orderBy,
          where: match(f, ids),
        }),
      );
      return rows.map(({ description, ...row }) => ({
        ...present(row),
        [sellerFacts]: extractFacts(description ?? ""),
      }));
    },
  };
}
export type Store = ReturnType<typeof store>;
