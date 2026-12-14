import type {
  Draft,
  DraftInput,
  DraftRepository,
} from "../domain/DraftRepository";

type Row = {
  draft: Draft;
  publish?: { source: string; key: string; uploads: Record<string, string> };
};

function access<T>(
  account: string,
  id: string | null,
  mode: IDBTransactionMode,
  work: (store: IDBObjectStore, rows: Row[]) => T,
) {
  return new Promise<T>((resolve, reject) => {
    const open = indexedDB.open("vku-listing-drafts", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("drafts");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("drafts", mode);
      const store = tx.objectStore("drafts");
      const req = store.getAll(
        id === null
          ? IDBKeyRange.bound([account], [account, []], false, true)
          : [account, id],
      );
      let result: T;
      req.onsuccess = () => {
        try {
          const rows: Row[] = req.result;
          if (
            rows.some(
              (r) =>
                r.draft.accountId !== account ||
                (id !== null && r.draft.id !== id),
            )
          )
            throw Error("Sai tài khoản hoặc bản nháp");
          for (const row of rows)
            if (row.draft.revision === undefined)
              row.draft = { ...row.draft, revision: 1 };
          result = work(store, rows);
        } catch (error) {
          tx.abort();
          reject(error);
        }
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
      tx.oncomplete = () => {
        db.close();
        resolve(result);
      };
    };
  });
}

function requireCurrent(row: Row | undefined, expected: number | undefined) {
  if (!row)
    throw Object.assign(Error("Nháp đã bị xóa hoặc đã đăng ở tab khác"), {
      name: "DraftGone",
    });
  if (row.draft.revision !== expected)
    throw Object.assign(Error("Nháp đã thay đổi ở tab khác"), {
      name: "DraftConflict",
    });
}
export function webDrafts(
  validate: (input: DraftInput) => void,
): DraftRepository {
  return {
    list: (account) =>
      access(account, null, "readonly", (_, rows) =>
        rows
          .map((r) => r.draft)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      ),
    find: (account, id) =>
      access(account, id, "readonly", (_, rows) => rows[0]?.draft ?? null),
    save: async (input, expected = 0) => {
      validate(input);
      if (
        (input.photoPaths.length && input.coverIndex === null) ||
        new Set(input.photoPaths).size !== input.photoPaths.length ||
        input.photoPaths.some((p) => !p.startsWith("data:image/jpeg;base64,"))
      )
        throw Error("Ảnh nháp không hợp lệ");
      const { accountId, id } = input;
      return access(accountId, id, "readwrite", (store, [previous]) => {
        if (previous || expected) requireCurrent(previous, expected);
        const now = new Date().toISOString();
        const draft = {
          ...input,
          revision: expected + 1,
          createdAt: previous?.draft.createdAt ?? now,
          updatedAt: now,
        };
        const same =
          previous &&
          Object.entries(input).every(
            ([key, value]) =>
              JSON.stringify(previous.draft[key as keyof DraftInput]) ===
              JSON.stringify(value),
          );
        store.put({ draft, publish: same ? previous?.publish : undefined }, [
          accountId,
          id,
        ]);
        return draft;
      });
    },
    remove: (account, id, expected) =>
      access(account, id, "readwrite", (store, [row]) => {
        requireCurrent(row, expected);
        store.delete([account, id]);
      }),
    clearForDeletion: (account) =>
      access(account, null, "readwrite", (store, rows) => {
        for (const row of rows) store.delete([account, row.draft.id]);
      }),
    preparePublish: (account, id, source, key, expected) =>
      access(account, id, "readwrite", (store, [row]) => {
        requireCurrent(row, expected);
        if (row.publish?.source !== source) {
          row.publish = { source, key, uploads: {} };
          store.put(row, [account, id]);
        }
        return { key: row.publish.key, uploads: row.publish.uploads };
      }),
    rememberUpload: (account, id, key, path, assetId) =>
      access(account, id, "readwrite", (store, [row]) => {
        if (
          !row?.publish ||
          row.publish.key !== key ||
          !row.draft.photoPaths.includes(path)
        )
          throw Error("Bản nháp đã thay đổi");
        row.publish.uploads[path] = assetId;
        store.put(row, [account, id]);
      }),
  };
}
