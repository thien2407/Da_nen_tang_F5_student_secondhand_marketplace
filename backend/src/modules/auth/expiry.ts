import { serviceQuery } from "../../db/service";
import type { PrismaClient } from "@prisma/client";
import { randomUUID } from "node:crypto";

export async function expireAccounts(db: PrismaClient, now = new Date()) {
  const due = { status: "PENDING_DELETE" as const, deleteAt: { lte: now } };
  const rows = await serviceQuery(db, "expiry", (tx) =>
    tx.account.findMany({ where: due, select: { id: true } }),
  );
  for (const { id } of rows)
    await serviceQuery(db, "expiry", async (tx) => {
      const claimed = await tx.account.updateMany({
        where: { ...due, id },
        data: {
          status: "DELETED",
          email: randomUUID() + "@deleted.invalid",
          publicName: "Người dùng đã xóa",
          schoolId: null,
          avatarAssetId: null,
          passwordHash: "!",
          verifiedAt: null,
        },
      });
      if (!claimed.count) return;
      await tx.listing.updateMany({
        where: { sellerId: id },
        data: {
          status: "DELETED",
          title: "Tin đã xóa",
          description: "",
          moderationReason: null,
          version: { increment: 1 },
        },
      });
      await tx.photo.deleteMany({ where: { listing: { sellerId: id } } });
      await tx.favorite.deleteMany({ where: { accountId: id } });
      await tx.operation.deleteMany({ where: { accountId: id } });
      await tx.pushDevice.deleteMany({ where: { accountId: id } });
      await tx.session.deleteMany({ where: { accountId: id } });
      await tx.accountVerification.deleteMany({ where: { accountId: id } });
      await tx.notification.deleteMany({ where: { recipientId: id } });
      await tx.mediaAsset.updateMany({
        where: { ownerId: id, deletedAt: null },
        data: { status: "PENDING_DELETE" },
      });
    });
}
