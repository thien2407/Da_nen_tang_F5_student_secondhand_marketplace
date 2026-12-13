const writes = new Map<string, Promise<void>>();
export function writeFavorite(
  account: string,
  listing: string,
  write: () => Promise<void>,
) {
  const key = JSON.stringify([account, listing]);
  const active = writes.get(key);
  if (active) return active;
  const work = Promise.resolve()
    .then(write)
    .finally(() => writes.delete(key));
  writes.set(key, work);
  return work;
}
