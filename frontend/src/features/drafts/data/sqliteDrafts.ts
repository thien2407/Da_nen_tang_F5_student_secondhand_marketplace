import type { SQLiteDatabase } from "expo-sqlite";
import type {
  Draft,
  DraftInput,
  DraftRepository,
} from "../domain/DraftRepository";
type DB = Pick<SQLiteDatabase, "runAsync" | "getAllAsync" | "getFirstAsync">;
type Row = {
  id: string;
  account_id: string;
  title?: string;
  description?: string;
  area?: string;
  category_id?: string;
  condition?: DraftInput["condition"];
  price_vnd?: number;
  price_text?: string;
  photo_paths: string;
  cover_index: number | null;
  created_at: string;
  updated_at: string;
  schema_version: 1;
};
function decode(row: Row): Draft {
  return {
    id: row.id,
    accountId: row.account_id,
    title: row.title ?? undefined,
    description: row.description ?? undefined,
    priceVnd: row.price_vnd ?? undefined,
    priceText: row.price_text ?? undefined,
    area: row.area ?? undefined,
    condition: row.condition ?? undefined,
    categoryId: row.category_id ?? undefined,
    photoPaths: JSON.parse(row.photo_paths),
    coverIndex: row.cover_index,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    schemaVersion: row.schema_version,
  };
}
export function sqliteDrafts(
  db: DB,
  validate: (d: DraftInput) => void,
  clean: (account: string, id?: string) => void,
) {
  async function find(account: string, id: string) {
    const row = await db.getFirstAsync<Row>(
      "SELECT * FROM drafts WHERE account_id=? AND id=?",
      account,
      id,
    );
    return row ? decode(row) : null;
  }
  async function save(d: DraftInput) {
    validate(d);
    if (d.photoPaths.length && d.coverIndex === null)
      throw Error("Thiếu ảnh bìa");
    if (new Set(d.photoPaths).size !== d.photoPaths.length)
      throw Error("Ảnh trùng");
    const now = new Date().toISOString();
    await db.runAsync(
      "INSERT INTO drafts(id,account_id,title,description,price_vnd,price_text,category_id,condition,area,photo_paths,cover_index,created_at,updated_at,schema_version) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(account_id,id) DO UPDATE SET title=excluded.title,description=excluded.description,price_vnd=excluded.price_vnd,price_text=excluded.price_text,category_id=excluded.category_id,condition=excluded.condition,area=excluded.area,photo_paths=excluded.photo_paths,cover_index=excluded.cover_index,updated_at=excluded.updated_at",
      d.id,
      d.accountId,
      d.title ?? null,
      d.description ?? null,
      d.priceVnd ?? null,
      d.priceText ?? null,
      d.categoryId ?? null,
      d.condition ?? null,
      d.area ?? null,
      JSON.stringify(d.photoPaths),
      d.coverIndex,
      now,
      now,
      d.schemaVersion,
    );
    const result = await find(d.accountId, d.id);
    if (!result) throw Error("Không thể đọc lại nháp");
    return result;
  }
  async function remove(account: string, id: string) {
    await db.runAsync(
      "DELETE FROM drafts WHERE account_id=? AND id=?",
      account,
      id,
    );
    clean(account, id);
  }
  async function clearForDeletion(account: string) {
    await db.runAsync("DELETE FROM drafts WHERE account_id=?", account);
    clean(account);
  }
  async function list(account: string) {
    return (
      await db.getAllAsync<Row>(
        "SELECT * FROM drafts WHERE account_id=? ORDER BY updated_at DESC,id",
        account,
      )
    ).map(decode);
  }
  async function preparePublish(
    account: string,
    id: string,
    source: string,
    key: string,
  ) {
    await db.runAsync(
      "INSERT INTO draft_publish(account_id,draft_id,source,request_key) SELECT account_id,id,?,? FROM drafts WHERE account_id=? AND id=? ON CONFLICT DO NOTHING",
      source,
      key,
      account,
      id,
    );
    const row = await db.getFirstAsync<{
      request_key: string;
      uploads: string;
    }>(
      "SELECT request_key,uploads FROM draft_publish WHERE account_id=? AND draft_id=? AND source=?",
      account,
      id,
      source,
    );
    if (!row) throw Error("Không tìm thấy nháp đã lưu.");
    return {
      key: row.request_key,
      uploads: JSON.parse(row.uploads) as Record<string, string>,
    };
  }
  async function rememberUpload(
    account: string,
    id: string,
    key: string,
    path: string,
    assetId: string,
  ) {
    const changed = await db.runAsync(
      "UPDATE draft_publish SET uploads=json_patch(uploads,json_object(?,?)) WHERE account_id=? AND draft_id=? AND request_key=?",
      path,
      assetId,
      account,
      id,
      key,
    );
    if (!changed.changes) throw Error("Bản nháp không còn tồn tại.");
  }
  return {
    preparePublish,
    rememberUpload,
    save,
    find,
    remove,
    clearForDeletion,
    list,
  } satisfies DraftRepository;
}

export function storageMessage(error: unknown) {
  return /QuotaExceededError|SQLITE_FULL|no space|disk is full|ENOSPC/i.test(String(error))
    ? "Bộ nhớ đầy. Giải phóng dung lượng và thử lại."
    : "Chưa lưu được nháp. Vui lòng thử lại.";
}
export function recoverPhotos(d: Draft, exists: (path: string) => boolean) {
  const paths = d.photoPaths.filter(exists);
  const cover = d.coverIndex === null ? undefined : d.photoPaths[d.coverIndex];
  return {
    paths,
    cover: cover && paths.includes(cover) ? cover : (paths[0] ?? ""),
    missing: paths.length !== d.photoPaths.length,
  };
}

export function restoredImages(
  d: Draft,
  owner: string,
  key: string,
  exists: (path: string) => boolean,
) {
  if (d.accountId !== owner || d.id !== key)
    throw Error("Nháp không thuộc phiên hiện tại.");
  const photos = recoverPhotos(d, exists);
  return {
    ...photos,
    uris: Object.fromEntries(photos.paths.map((path) => [path, path])),
  };
}
