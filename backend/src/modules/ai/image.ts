import sharp from "sharp";
import multer from "multer";
import type { Request, Response } from "express";
import { AiFailure } from "./timeout";
const upload = multer({
  limits: { files: 1, fields: 1, fileSize: 5 * 1024 * 1024, fieldSize: 16 },
}).single("image");
export async function readImage(req: Request, res: Response) {
  await new Promise<void>((resolve, reject) =>
    upload(req, res, (error) =>
      error
        ? reject(new AiFailure(error.code === "LIMIT_FILE_SIZE" ? 413 : 400))
        : resolve(),
    ),
  );
  if (req.body?.consent !== "true" || !req.file) throw new AiFailure(400);
  try {
    const image = sharp(req.file.buffer, {
      limitInputPixels: 24000000,
      failOn: "warning",
    });
    const meta = await image.metadata();
    if (
      !["jpeg", "png", "webp"].includes(meta.format) ||
      req.file.mimetype !== "image/" + meta.format ||
      (meta.pages ?? 1) > 1
    )
      throw new Error();
    const bytes = await image
      .rotate()
      .resize({
        width: 1280,
        height: 1280,
        fit: "inside",
        withoutEnlargement: true,
      })
      .jpeg({ quality: 85 })
      .toBuffer();
    return { mimeType: "image/jpeg", data: bytes.toString("base64") };
  } catch {
    throw new AiFailure(422);
  }
}
