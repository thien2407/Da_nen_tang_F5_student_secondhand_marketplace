type Storage = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};
export type Entry = { accountId: string; query: string; searchedAt: string };
export function searchHistory(store: Storage, accountId: string) {
  const key = "search.v1." + accountId;
  async function list(): Promise<Entry[]> {
    const raw = await store.getItem(key);
    if (!raw) return [];
    try {
      return JSON.parse(raw)
        .filter(
          (e: Entry) =>
            e.accountId === accountId && typeof e.query === "string",
        )
        .slice(0, 20);
    } catch {
      return [];
    }
  }
  return {
    list,
    async add(value: string) {
      const query = value.trim();
      if (!query) return;
      const entries = (await list()).filter(
        (e) => e.query.toLowerCase() !== query.toLowerCase(),
      );
      await store.setItem(
        key,
        JSON.stringify(
          [
            { accountId, query, searchedAt: new Date().toISOString() },
            ...entries,
          ].slice(0, 20),
        ),
      );
    },
    async remove(query: string) {
      const entries = await list();
      await store.setItem(
        key,
        JSON.stringify(entries.filter((e) => e.query !== query)),
      );
    },
    clear: () => store.removeItem(key),
  };
}
