type Snapshot = {
  id: string;
  title: string;
  priceVnd?: number;
  description?: string;
  at: number;
  savedAt?: number;
  sold?: boolean;
};
export const lifetime = 30 * 86400000;
type Change = Snapshot | Map<string, string> | { touch: string };
export function recentViews(
  rows: Snapshot[],
  change?: Change,
  now = Date.now(),
): Snapshot[] {
  const valid = rows.filter(
    (row) => Number.isFinite(row.at) && row.at > now - lifetime,
  );
  if (!change) return valid;
  if (change instanceof Map) {
    return valid
      .filter(
        (row) => !["UNAVAILABLE", "DELETED"].includes(change.get(row.id) ?? ""),
      )
      .map((row) => {
        const status = change.get(row.id);
        if (status === "SOLD")
          return {
            id: row.id,
            at: row.at,
            savedAt: row.savedAt ?? row.at,
            sold: true,
            title: "Tin đã bán",
          };
        if (status === "ACTIVE" && row.sold)
          return {
            ...row,
            sold: false,
            title: "Tin đã mở bán lại · Mở để cập nhật",
          };
        return row;
      });
  }
  if ("touch" in change) {
    const found = valid.find((row) => row.id === change.touch);
    if (!found) return valid;
    return [
      { ...found, at: now, savedAt: found.savedAt ?? found.at },
      ...valid.filter((row) => row !== found),
    ];
  }
  if (!(change.at > now - lifetime)) return valid;
  return [change, ...valid.filter((row) => row.id !== change.id)];
}
export function viewedHistory(
  account: string,
  item?: Change,
): Promise<Snapshot[]> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("vku-viewed", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("history");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("history", "readwrite");
      const store = tx.objectStore("history"),
        read = store.get(account);
      let rows: Snapshot[] = [];
      read.onsuccess = () => {
        const original: Snapshot[] = read.result ?? [];
        rows = recentViews(original, item);
        if (item || original.length !== rows.length) store.put(rows, account);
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
export function historyHint(total: number, matches: number, online: boolean) {
  if (matches) return "";
  if (total) return "Không tìm thấy sản phẩm phù hợp.";
  return online
    ? "Bạn chưa xem sản phẩm nào."
    : "Chưa có lịch sử trên thiết bị này.";
}
