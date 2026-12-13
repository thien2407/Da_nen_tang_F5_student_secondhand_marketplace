export type FavoritePhoto = {
  accountId: string;
  key: string;
  bytes: number;
  lastUsed: number;
  pinned: boolean;
};

type CacheIndex = {
  entries: () => Promise<readonly FavoritePhoto[]>;
  remove: (accountId: string, key: string) => Promise<void>;
};

export async function trimFavoritePhotoCache(
  index: CacheIndex,
  limit = 200 * 1024 * 1024,
) {
  if (!Number.isFinite(limit) || limit < 0)
    throw new Error("Giới hạn cache không hợp lệ.");
  const entries = await index.entries();
  let total = entries.reduce((sum, entry) => sum + entry.bytes, 0);
  const candidates = entries
    .filter((entry) => !entry.pinned)
    .sort(
      (a, b) =>
        a.lastUsed - b.lastUsed ||
        a.accountId.localeCompare(b.accountId) ||
        a.key.localeCompare(b.key),
    );
  for (const entry of candidates) {
    if (total <= limit) break;
    await index.remove(entry.accountId, entry.key);
    total -= entry.bytes;
  }
  return { bytes: total, withinLimit: total <= limit };
}

type StoredPhoto = FavoritePhoto & { uri: string };
type PhotoStorage = CacheIndex & {
  find: (accountId: string, key: string) => Promise<StoredPhoto | null>;
  touch: (accountId: string, key: string, lastUsed: number) => Promise<void>;
  save: (entry: StoredPhoto) => Promise<void>;
};

export function favoritePhotoCache(storage: PhotoStorage, now = Date.now) {
  let tail: Promise<unknown> = Promise.resolve();
  function serialize<T>(work: () => Promise<T>) {
    const next = tail.catch(() => {}).then(work);
    tail = next;
    return next;
  }
  return {
    get(accountId: string, key: string) {
      return serialize(async () => {
        const photo = await storage.find(accountId, key);
        if (photo) await storage.touch(accountId, key, now());
        return photo?.uri ?? null;
      });
    },
    remember(photo: Omit<StoredPhoto, "lastUsed">) {
      return serialize(async () => {
        if (!Number.isSafeInteger(photo.bytes) || photo.bytes < 0)
          throw new Error("Dung lượng ảnh không hợp lệ.");
        await storage.save({ ...photo, lastUsed: now() });
        return trimFavoritePhotoCache(storage);
      });
    },
  };
}

// Only invalidate the exact cover in the current account's cache directory.
export function damagedCover<T extends { name: string; uri: string }>(
  files: T[],
  account: string,
  uri: string,
) {
  return files.find(
    (f) =>
      f.uri === uri &&
      f.name.startsWith(account + "_") &&
      /^[0-9a-f-]{36}_[0-9a-f-]{36}\.jpg$/i.test(f.name),
  );
}
