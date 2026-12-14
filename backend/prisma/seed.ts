import { PrismaClient } from "@prisma/client";
import assert from "node:assert/strict";
import { serverConfig } from "../src/config/environment";

const directory: {
  schools: { name: string; shortName: string; city: string }[];
  areas: { name: string; city: string; sortOrder: number }[];
} = require("../scripts/reference-draft.json");

const cover = (n: number) =>
  '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><rect width="320" height="240" fill="hsl(' +
  ((n * 19) % 360) +
  ',45%,35%)"/><text x="40" y="135" font-size="36" fill="white">VKU ' +
  n +
  "</text></svg>";
const db = new PrismaClient();
const id = (n: number) =>
  "feed0000-0000-4000-8000-" + String(n).padStart(12, "0");

async function seed() {
  assert(
    serverConfig(process.env).stage === "development" &&
      process.env.SEED_DEMO === "true",
    "Explicit development seed opt-in required",
  );
  await db.$transaction(
    async (tx) => {
      const existing = await tx.school.findMany();
      for (const school of directory.schools) {
        if (
          !existing.some(
            (s) => s.shortName === school.shortName || s.name === school.name,
          )
        ) {
          await tx.school.create({
            data:
              school.shortName === "VKU" ? { ...school, id: id(1) } : school,
          });
        }
      }
      const campus = await tx.school.findFirstOrThrow({
        where: { shortName: "VKU" },
      });
      const accounts = ["Người bán", "Người mua", "Quản trị", "Đã khóa"];
      await tx.account.createMany({
        data: accounts.map((publicName, i) => ({
          id: id(i + 2),
          email: "demo" + i + "@example.test",
          schoolId: campus.id,
          publicName,
          passwordHash: "!disabled-fixture",
          verifiedAt: new Date(),
          role: i === 2 ? ("ADMIN" as const) : ("USER" as const),
          status: i === 3 ? ("DISABLED" as const) : ("ACTIVE" as const),
        })),
        skipDuplicates: true,
      });
      assert.equal(
        await tx.account.count({ where: { id: { in: [2, 3, 4, 5].map(id) } } }),
        4,
      );
      assert.equal(
        (await tx.account.findUniqueOrThrow({ where: { id: id(4) } })).role,
        "ADMIN",
      );

      await tx.category.createMany({
        data: [
          { id: id(6), name: "Sách mẫu" },
          { id: id(3001), name: "Nội thất" },
          { id: id(3002), name: "Điện tử" },
          { id: id(3003), name: "Thời trang" },
        ],
        skipDuplicates: true,
      });
      await tx.area.createMany({
        data: directory.areas,
        skipDuplicates: true,
      });
      const gate = await tx.area.findFirstOrThrow({
        where: { city: "Đà Nẵng", name: "Cổng trường VKU" },
      });
      const states = [
        "ACTIVE",
        "SOLD",
        "HIDDEN",
        "REMOVED",
        "DELETED",
      ] as const;
      async function listings(
        rows: { n: number; status: (typeof states)[number] }[],
      ) {
        await tx.listing.createMany({
          data: rows.map(({ n, status }) => ({
            id: id(n),
            sellerId: id(2),
            categoryId: id(6),
            areaId: gate.id,
            condition: "GOOD" as const,
            title: "Giáo trình " + n,
            description: "Dữ liệu thử",
            priceVnd: n * 1000,
            status,
            previousStatus: status === "REMOVED" ? ("ACTIVE" as const) : null,
          })),
          skipDuplicates: true,
        });
        await tx.mediaAsset.createMany({
          data: rows.map(({ n }) => ({
            id: id(1000 + n),
            ownerId: id(2),
            purpose: "LISTING" as const,
            providerAssetId:
              "data:image/svg+xml;base64," +
              Buffer.from(cover(n)).toString("base64"),
            mimeType: "image/svg+xml",
            width: 320,
            height: 240,
            sizeBytes: Buffer.byteLength(cover(n)),
            status: "READY",
          })),
          skipDuplicates: true,
        });
        await tx.photo.createMany({
          data: rows.map(({ n }) => ({
            listingId: id(n),
            assetId: id(1000 + n),
            position: 0,
            isCover: true,
          })),
          skipDuplicates: true,
        });
      }
      await listings(states.map((status, i) => ({ n: 10 + i, status })));
      for (const [i, status] of states.entries())
        assert.equal(
          (await tx.listing.findUniqueOrThrow({ where: { id: id(10 + i) } }))
            .status,
          status,
        );

      await tx.chat.createMany({
        data: [
          { id: id(20), listingId: id(10), buyerId: id(3), sellerId: id(2) },
        ],
        skipDuplicates: true,
      });
      await tx.membership.createMany({
        data: [2, 3].map((n) => ({ chatId: id(20), accountId: id(n) })),
        skipDuplicates: true,
      });
      await tx.message.createMany({
        data: [
          {
            id: id(21),
            chatId: id(20),
            senderId: id(3),
            clientMessageId: id(22),
            type: "TEXT",
            text: "Sách còn không?",
          },
        ],
        skipDuplicates: true,
      });
      await tx.report.createMany({
        data: [
          { id: id(23), listingId: id(10), reporterId: id(3), reason: "R01" },
        ],
        skipDuplicates: true,
      });
      await tx.notification.createMany({
        data: [
          {
            id: id(24),
            recipientId: id(2),
            eventId: id(25),
            type: "CHAT",
            targetId: id(20),
          },
        ],
        skipDuplicates: true,
      });
      assert.equal(await tx.message.count({ where: { chatId: id(20) } }), 1);
      await tx.report.findUniqueOrThrow({ where: { id: id(23) } });
      await tx.notification.findUniqueOrThrow({ where: { id: id(24) } });

      const feed = Array.from({ length: 100 }, (_, i) => ({
        n: 100 + i,
        status: "ACTIVE" as const,
      }));
      await listings(feed);
      assert.equal(
        await tx.mediaAsset.count({
          where: {
            id: { in: feed.map((row) => id(1000 + row.n)) },
            providerAssetId: { startsWith: "data:image/svg+xml;base64," },
          },
        }),
        100,
      );
      assert.equal(
        await tx.listing.count({
          where: {
            id: { in: feed.map((row) => id(row.n)) },
            status: "ACTIVE",
            photos: { some: { isCover: true } },
          },
        }),
        100,
      );
    },
    { timeout: 30000 },
  );
}

seed()
  .catch(() => {
    console.error("Demo seed failed. Check development opt-in and migrations.");
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
