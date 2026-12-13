import { File, Paths, Directory } from "expo-file-system";
import { appConfig } from "../../../core/config/environment";
import { trimFavoritePhotoCache } from "./photoCache";

export async function cacheCover(accountId: string, key?: string) {
  if (!key || ![accountId, key].every((s) => /^[a-f0-9-]{36}$/i.test(s)))
    return;
  const dir = new Directory(Paths.cache, "market-covers");
  dir.create({ idempotent: true, intermediates: true });
  const file = new File(dir, accountId + "_" + key + ".jpg");
  if (!file.exists)
    await File.downloadFileAsync(
      appConfig.apiOrigin + "/api/v1/media/images/" + key,
      file,
      { idempotent: true },
    );
  const photos = dir.list().filter((f) => f instanceof File);
  await trimFavoritePhotoCache({
    entries: async () =>
      photos.map((f) => ({
        accountId: f.name.split("_")[0],
        key: f.name,
        bytes: f.size ?? 0,
        lastUsed: f.modificationTime ?? 0,
        pinned: false,
      })),
    remove: async (_, name) => {
      const old = new File(dir, name);
      if (old.exists) old.delete();
    },
  });
  return file.exists ? file.uri : undefined;
}
