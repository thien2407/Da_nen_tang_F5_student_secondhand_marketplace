import { serviceQuery } from "../../db/service";
import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import {
  MediaPurpose,
  type PrismaClient,
  type MediaAsset,
} from "@prisma/client";
import { mediaService } from "../../infrastructure/media";
import { actor, route, check } from "../auth/service";

const parse = multer({
  limits: { files: 1, fileSize: 5 * 1024 * 1024, fields: 1 },
}).single("file");
function asset(row: MediaAsset) {
  return {
    ...row,
    format: row.mimeType === "image/jpeg" ? "jpg" : row.mimeType.slice(6),
  };
}
export function mediaRouter(
  db: PrismaClient,
  secret: string,
  provider = mediaService(),
) {
  const router = Router();
  router.post(
    "/media/images",
    parse,
    route(async (req) => {
      const { accountId: ownerId } = await actor(db, secret, req);
      const purpose = z.nativeEnum(MediaPurpose).parse(req.body.purpose);
      const bytes = req.file?.buffer;
      check(bytes && bytes.length > 0);
      const format = bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
        ? "jpg"
        : bytes
              .subarray(0, 8)
              .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
          ? "png"
          : bytes.toString("ascii", 0, 4) === "RIFF" &&
              bytes.toString("ascii", 8, 12) === "WEBP"
            ? "webp"
            : null;
      check(
        format &&
          req.file?.mimetype ===
            "image/" + (format === "jpg" ? "jpeg" : format),
      );
      const uploaded = await provider.upload({ ownerId, purpose }, bytes);
      const { format: ext, ...data } = uploaded;
      try {
        const row = await serviceQuery(db, "media", (tx) =>
          tx.mediaAsset.create({
            data: {
              ...data,
              status: "READY",
              mimeType: "image/" + (ext === "jpg" ? "jpeg" : ext),
            },
          }),
        );
        return { assetId: row.id, purpose };
      } catch (err) {
        await provider.remove(uploaded, uploaded);
        throw err;
      }
    }),
  );
  router.get(
    "/media/images/:id",
    route(async (req, res) => {
      const row = await serviceQuery(db, "media", (tx) =>
        tx.mediaAsset.findFirst({
          where: {
            id: z.uuid().parse(req.params.id),
            deletedAt: null,
            status: "READY",
          },
          include: {
            photos: {
              where: {
                listing: { status: "ACTIVE", seller: { status: "ACTIVE" } },
              },
            },
            avatars: { where: { status: "ACTIVE" }, select: { id: true } },
          },
        }),
      );
      check(row, 404, "NOT_FOUND", "Không tìm thấy ảnh.");
      if (!row.photos.length && !row.avatars.length) {
        const s = await actor(db, secret, req);
        const allowed =
          row.ownerId === s.accountId ||
          (row.purpose === "CHAT" &&
            await serviceQuery(db, "media", async tx => {
              const [rowAccess] = await tx.$queryRaw<{allowed:boolean}[]>
                `SELECT EXISTS(SELECT 1 FROM "Message" m JOIN "Chat" c ON c.id=m."chatId"
                WHERE m."assetId"=${row.id}::uuid AND ${s.accountId}::uuid IN (c."buyerId",c."sellerId")) AS allowed`;
              return rowAccess?.allowed === true;
            })) ||
          (row.purpose === "REPORT_EVIDENCE" &&
            s.account.role === "ADMIN" &&
            (await serviceQuery(db, "media", async (tx) => {
              const [report] = await tx.$queryRaw<{ linked: boolean }[]>
                `SELECT EXISTS (SELECT 1 FROM "Report" WHERE "evidenceId"=${row.id}::uuid) AS linked`;
              return report?.linked === true;
            })));
        check(allowed, 403, "FORBIDDEN", "Ảnh riêng tư.");
        res.set("Cache-Control", "private, no-store");
      }
      if (
        process.env.APP_ENV === "development" &&
        process.env.SEED_DEMO === "true" &&
        row.providerAssetId.startsWith("data:image/svg+xml;base64,")
      ) {
        res
          .set("Content-Security-Policy", "default-src 'none'; sandbox")
          .type("image/svg+xml")
          .send(Buffer.from(row.providerAssetId.slice(26), "base64"));
        return;
      }
      const link = provider.read(row, asset(row));
      const response = await fetch(link, {
        signal: AbortSignal.timeout(15000),
      });
      check(response.ok, 502, "MEDIA_ERROR", "Không tải được ảnh.");
      res
        .set("Cache-Control", "private, no-store")
        .type(row.mimeType)
        .send(Buffer.from(await response.arrayBuffer()));
    }),
  );
  router.delete(
    "/media/images/:id",
    route(async (req) => {
      const { accountId: ownerId } = await actor(db, secret, req);
      const id = z.uuid().parse(req.params.id);
      const row = await serviceQuery(db, "media", (tx) =>
        tx.mediaAsset.findFirst({
          where: { id, ownerId, deletedAt: null },
        }),
      );
      check(row, 404, "NOT_FOUND", "Không tìm thấy ảnh.");
      const claimed = await serviceQuery(db, "media", (tx) =>
        tx.mediaAsset.updateMany({
          where: {
            id,
            ownerId,
            photos: { none: {} },
            avatars: { none: {} },
            messages: { none: {} },
            reports: { none: {} },
          },
          data: { status: "PENDING_DELETE" },
        }),
      );
      check(claimed.count, 409, "CONFLICT", "Ảnh đang được sử dụng.");
      await provider.remove(row, asset(row));
      await serviceQuery(db, "media", (tx) =>
        tx.mediaAsset.update({
          where: { id },
          data: { deletedAt: new Date(), status: "DELETED" },
        }),
      );
      return { assetId: id };
    }),
  );
  return router;
}

export async function purgeMedia(db: PrismaClient, provider = mediaService()) {
  const rows = await serviceQuery(db, "media", (tx) =>
    tx.mediaAsset.findMany({
      where: {
        deletedAt: null,
        OR: [
          { status: "PENDING_DELETE" },
          {
            createdAt: { lt: new Date(Date.now() - 86400000) },
            photos: { none: {} },
            avatars: { none: {} },
            messages: { none: {} },
            reports: { none: {} },
          },
        ],
      },
      take: 100,
    }),
  );
  for (const row of rows) {
    const claimed = await serviceQuery(db, "media", (tx) =>
      tx.mediaAsset.updateMany({
        where: {
          id: row.id,
          deletedAt: null,
          ...(row.status === "PENDING_DELETE"
            ? {}
            : {
                photos: { none: {} },
                avatars: { none: {} },
                messages: { none: {} },
                reports: { none: {} },
              }),
        },
        data: { status: "PENDING_DELETE" },
      }),
    );
    if (!claimed.count) continue;
    await provider.remove(row, asset(row));
    await serviceQuery(db, "media", (tx) =>
      tx.mediaAsset.update({
        where: { id: row.id },
        data: { status: "DELETED", deletedAt: new Date() },
      }),
    );
  }
}
