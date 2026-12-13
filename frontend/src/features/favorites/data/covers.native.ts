import { File, Paths, Directory } from "expo-file-system";
import { appConfig } from "../../../core/config/environment";
import { damagedCover, trimFavoritePhotoCache } from "./photoCache";

import type { sqliteFavorites } from "./sqlite";
type Index = Pick<
  ReturnType<typeof sqliteFavorites>,
  "touchCover" | "coverIndex" | "forgetCover"
>;
let tail: Promise<unknown> = Promise.resolve();
export function cacheCover(store: Index, accountId: string, key?: string) {
  const next = tail.catch(() => {}).then(() => load(store, accountId, key));
  tail = next;
  return next;
}
async function load(store: Index, accountId: string, key?: string) {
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
  await store.touchCover(accountId, file.uri);
  const index = await store.coverIndex();
  const photos = dir.list().filter((f) => f instanceof File);
  await trimFavoritePhotoCache({
    entries: async () =>
      photos.map((f) => ({
        accountId: f.name.split("_")[0],
        key: f.name,
        bytes: f.size ?? 0,
        ...(index.get(f.name.split("_")[0] + "|" + f.uri) ?? {
          lastUsed: 0,
          pinned: false,
        }),
      })),
    remove: async (owner, name) => {
      const old = new File(dir, name);
      if (old.exists) old.delete();
      await store.forgetCover(owner, old.uri);
    },
  });
  return file.exists ? file.uri : undefined;
}

export function invalidateCover(store: Index, account: string, uri: string) {
  const next = tail
    .catch(() => {})
    .then(async () => {
      const dir = new Directory(Paths.cache, "market-covers");
      if (!dir.exists) return;
      const file = damagedCover(
        dir.list().filter((f) => f instanceof File),
        account,
        uri,
      );
      if (file?.exists) {
        file.delete();
        await store.forgetCover(account, uri);
      }
    });
  tail = next;
  return next;
}
