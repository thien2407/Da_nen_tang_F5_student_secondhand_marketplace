type Snapshot = {
  id: string;
  title: string;
  priceVnd: number;
  description?: string;
  at: number;
};
export function recentViews(rows: Snapshot[], item: Snapshot) {
  return [item, ...rows.filter((x) => x.id !== item.id)].slice(0, 30);
}
export function viewedHistory(
  account: string,
  item?: Snapshot | string,
): Promise<Snapshot[]> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("vku-viewed", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("history");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("history", item ? "readwrite" : "readonly");
      const store = tx.objectStore("history"),
        read = store.get(account);
      let rows: Snapshot[] = [];
      read.onsuccess = () => {
        rows = read.result ?? [];
        if (item) {
          rows =
            typeof item === "string"
              ? rows.filter((x) => x.id !== item)
              : recentViews(rows, item);
          store.put(rows, account);
        }
      };
      tx.oncomplete = () => {
        db.close();
        resolve(rows);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
