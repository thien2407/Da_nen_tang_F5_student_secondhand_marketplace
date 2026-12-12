import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import {
  MediaPurpose,
  type PrismaClient,
  type MediaAsset,
} from "@prisma/client";
import { mediaService } from "../../infrastructure/media";
import { actor, route, check } from "../auth/controller";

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
        const row = await db.mediaAsset.create({
          data: {
            ...data,
            status: "READY",
            mimeType: "image/" + (ext === "jpg" ? "jpeg" : ext),
          },
        });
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
      const row = await db.mediaAsset.findFirst({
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
          avatars: { where: { status: "ACTIVE" } },
        },
      });
      check(row, 404, "NOT_FOUND", "Không tìm thấy ảnh.");
      if (!row.photos.length && !row.avatars.length) {
        const s = await actor(db, secret, req);
        check(row.ownerId === s.accountId, 403, "FORBIDDEN", "Ảnh riêng tư.");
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
  // remove
  return router;
}
