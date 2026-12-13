import { v2 as cloudinary } from "cloudinary";
import type { MediaPurpose } from "@prisma/client";
import { randomUUID } from "node:crypto";

type Scope = { ownerId: string; purpose: MediaPurpose };
type Asset = Scope & { providerAssetId: string; format: string };
const delivery = { type: "authenticated", resource_type: "image" } as const;

export const cloudStorage = {
  async upload(bytes: Buffer, publicId: string) {
    const file =
      "data:application/octet-stream;base64," + bytes.toString("base64");
    const result = await cloudinary.uploader.upload(file, {
      ...delivery,
      public_id: publicId,
      overwrite: false,
      allowed_formats: ["jpg", "png", "webp"],
    });
    return {
      providerAssetId: result.public_id,
      format: result.format,
      sizeBytes: result.bytes,
      width: result.width,
      height: result.height,
    };
  },
  read(asset: Asset) {
    return cloudinary.utils.private_download_url(
      asset.providerAssetId,
      asset.format,
      {
        ...delivery,
        expires_at: Math.floor(Date.now() / 1000) + 300,
      },
    );
  },
  async remove(asset: Asset) {
    const response = await cloudinary.uploader.destroy(asset.providerAssetId, {
      ...delivery,
      invalidate: true,
    });
    if (!["ok", "not found"].includes(response.result))
      throw new Error("Media deletion failed");
  },
};

// Scope comes from the authorized service, asset metadata from the repository.
export function mediaService(storage = cloudStorage) {
  function check(scope: Scope, asset: Asset) {
    if (scope.ownerId !== asset.ownerId || scope.purpose !== asset.purpose)
      throw new Error("Forbidden media");
  }
  return {
    async upload(scope: Scope, bytes: Buffer) {
      if (!bytes.length) throw new Error("Empty image");
      const result = await storage.upload(
        bytes,
        "marketplace/" + scope.purpose + "/" + randomUUID(),
      );
      return { ...scope, ...result };
    },
    read(scope: Scope, asset: Asset) {
      check(scope, asset);
      return storage.read(asset);
    },
    async remove(scope: Scope, asset: Asset) {
      check(scope, asset);
      await storage.remove(asset);
    },
  };
}
