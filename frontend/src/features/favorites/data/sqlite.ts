import type { SQLiteDatabase } from "expo-sqlite";
import type {
  FavoriteServerState,
  FavoritesStore,
  ListingSnapshot,
} from "../domain/useCases";

type Db = Pick<
  SQLiteDatabase,
  "runAsync" | "getFirstAsync" | "getAllAsync" | "execAsync"
>;
type NativeDb = Db & Pick<SQLiteDatabase, "withExclusiveTransactionAsync">;
type Queue = {
  seq: number;
  operation_id: string;
  listing_id: string;
  present: number;
  base_version: number | null;
  retry_count: number;
  next_retry: number;
  last_error: string | null;
};

export const favoritesSchema = `
CREATE TABLE IF NOT EXISTS tv2_installation(singleton INTEGER PRIMARY KEY CHECK(singleton=1),device TEXT NOT NULL);
INSERT OR IGNORE INTO tv2_installation VALUES(1,lower(hex(randomblob(16))));
CREATE TABLE IF NOT EXISTS tv2_sync_order(account_id TEXT PRIMARY KEY,head_op TEXT NOT NULL,device_seq INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS tv2_availability(account_id TEXT,listing_id TEXT,state TEXT NOT NULL,PRIMARY KEY(account_id,listing_id));
CREATE TABLE IF NOT EXISTS tv2_cover_access(account_id TEXT, uri TEXT,last_used INTEGER NOT NULL,PRIMARY KEY(account_id,uri));
CREATE TABLE IF NOT EXISTS tv2_viewed (
 account_id TEXT NOT NULL, listing_id TEXT NOT NULL, snapshot TEXT NOT NULL,
 seen_at TEXT NOT NULL, PRIMARY KEY (account_id, listing_id)
);
CREATE TABLE IF NOT EXISTS tv2_favorite_cache (
 account_id TEXT NOT NULL, listing_id TEXT NOT NULL, present INTEGER NOT NULL CHECK(present IN (0,1)),
 version INTEGER NOT NULL, server_revision TEXT NOT NULL, deleted_at TEXT, snapshot TEXT,
 PRIMARY KEY(account_id, listing_id)
);
CREATE TABLE IF NOT EXISTS tv2_favorite_outbox (
 seq INTEGER PRIMARY KEY AUTOINCREMENT, account_id TEXT NOT NULL, operation_id TEXT NOT NULL,
 listing_id TEXT NOT NULL, present INTEGER NOT NULL CHECK(present IN (0,1)),
 created_at TEXT NOT NULL, base_version INTEGER, retry_count INTEGER NOT NULL DEFAULT 0,
 next_retry INTEGER NOT NULL DEFAULT 0, last_error TEXT,
 UNIQUE(account_id, operation_id)
);
CREATE INDEX IF NOT EXISTS tv2_outbox_account_seq ON tv2_favorite_outbox(account_id,seq);
CREATE TABLE IF NOT EXISTS tv2_favorite_checkpoint (
 account_id TEXT PRIMARY KEY, revision TEXT NOT NULL
);`;

const snapshotJson = (snapshot: ListingSnapshot | undefined) =>
  snapshot ? JSON.stringify(snapshot) : null;
const newer = (left: string, right: string) =>
  left.length === right.length ? left > right : left.length > right.length;
const viewRetention = 30 * 24 * 60 * 60 * 1000;

async function apply(tx: Db, account: string, value: FavoriteServerState) {
  await tx.runAsync(
    `INSERT INTO tv2_favorite_cache(account_id,listing_id,present,version,server_revision,deleted_at)
     VALUES (?,?,?,?,?,?)
     ON CONFLICT(account_id,listing_id) DO UPDATE SET present=excluded.present,version=excluded.version,
       server_revision=excluded.server_revision,deleted_at=excluded.deleted_at
     WHERE length(excluded.server_revision)>length(tv2_favorite_cache.server_revision)
       OR (length(excluded.server_revision)=length(tv2_favorite_cache.server_revision)
           AND (excluded.server_revision>tv2_favorite_cache.server_revision
            OR (excluded.server_revision=tv2_favorite_cache.server_revision
                AND tv2_favorite_cache.deleted_at IS NULL AND excluded.deleted_at IS NOT NULL)))`,
    account,
    value.listingId,
    Number(value.present),
    value.version,
    value.revision,
    value.deletedAt,
  );
}

async function checkpoint(db: Db, account: string) {
  const row = await db.getFirstAsync<{ revision: string }>(
    "SELECT revision FROM tv2_favorite_checkpoint WHERE account_id=?",
    account,
  );
  return row?.revision ?? "0";
}

export function sqliteFavorites(db: NativeDb) {
  const store: FavoritesStore = {
    checkpoint: (account) => checkpoint(db, account),
    async applyPage(account, items) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        let revision = await checkpoint(tx, account);
        for (const value of items) {
          await apply(tx, account, value);
          if (newer(value.revision, revision)) revision = value.revision;
        }
        await tx.runAsync(
          "INSERT INTO tv2_favorite_checkpoint(account_id,revision) VALUES (?,?) ON CONFLICT(account_id) DO UPDATE SET revision=excluded.revision",
          account,
          revision,
        );
      });
    },
    async claim(account, now) {
      let result = null as Awaited<ReturnType<FavoritesStore["claim"]>>;
      await db.withExclusiveTransactionAsync(async (tx) => {
        const item = await tx.getFirstAsync<Queue>(
          "SELECT * FROM tv2_favorite_outbox WHERE account_id=? ORDER BY seq LIMIT 1",
          account,
        );
        if (!item || item.next_retry < 0 || item.next_retry > now) return;
        // Only the FIFO head can be claimed. Preserve its number across retries and restarts.
        await tx.runAsync(
          "INSERT INTO tv2_sync_order VALUES (?, ?, 1) ON CONFLICT(account_id) DO UPDATE SET head_op=excluded.head_op,device_seq=device_seq+1 WHERE head_op<>excluded.head_op",
          account,
          item.operation_id,
        );
        const order = await tx.getFirstAsync<{
          device: string;
          device_seq: number;
        }>(
          "SELECT device,device_seq FROM tv2_sync_order CROSS JOIN tv2_installation WHERE account_id=?",
          account,
        );
        if (!order) throw Error("Thiếu thông tin đồng bộ");
        const cached =
          item.base_version === null
            ? await tx.getFirstAsync<{ version: number }>(
                "SELECT version FROM tv2_favorite_cache WHERE account_id=? AND listing_id=?",
                account,
                item.listing_id,
              )
            : null;
        const version = item.base_version ?? cached?.version ?? 0;
        if (item.base_version === null)
          await tx.runAsync(
            "UPDATE tv2_favorite_outbox SET base_version=? WHERE account_id=? AND operation_id=?",
            version,
            account,
            item.operation_id,
          );
        result = {
          operationId: item.operation_id,
          listingId: item.listing_id,
          present: !!item.present,
          deviceId: order.device,
          sequence: order.device_seq,
          baseVersion: version,
          retryCount: item.retry_count,
        };
      });
      return result;
    },
    async acknowledge(account, operationId, value) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        await apply(tx, account, value);
        await tx.runAsync(
          "DELETE FROM tv2_favorite_outbox WHERE account_id=? AND operation_id=?",
          account,
          operationId,
        );
      });
    },
    async discardMissing(account, item) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        await tx.runAsync(
          "DELETE FROM tv2_favorite_outbox WHERE account_id=? AND operation_id=?",
          account,
          item.operationId,
        );
        // A favorite 404 can mean SOLD. Only refreshAvailability can classify viewed items.
        await tx.runAsync(
          "UPDATE tv2_favorite_cache SET snapshot=NULL,present=0 WHERE account_id=? AND listing_id=?",
          account,
          item.listingId,
        );
      });
    },
    async reject(account, operationId, failure) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        if (failure.current) await apply(tx, account, failure.current);
        await tx.runAsync(
          "UPDATE tv2_favorite_outbox SET retry_count=retry_count+1,next_retry=?,last_error=? WHERE account_id=? AND operation_id=?",
          failure.retryAt ?? -1,
          failure.code,
          account,
          operationId,
        );
      });
    },
  };
  return {
    ...store,
    async nextRetryAt(account: string) {
      const row = await db.getFirstAsync<{ next_retry: number }>(
        "SELECT next_retry FROM tv2_favorite_outbox WHERE account_id=? ORDER BY seq LIMIT 1",
        account,
      );
      return row && row.next_retry >= 0 ? row.next_retry : null;
    },
    async removeListingSnapshot(account: string, listingId: string) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        await tx.runAsync(
          "DELETE FROM tv2_viewed WHERE account_id=? AND listing_id=?",
          account,
          listingId,
        );
        await tx.runAsync(
          "UPDATE tv2_favorite_cache SET snapshot=NULL WHERE account_id=? AND listing_id=?",
          account,
          listingId,
        );
      });
    },
    async touchCover(account: string, uri: string, now = Date.now()) {
      await db.runAsync(
        "INSERT OR REPLACE INTO tv2_cover_access VALUES(?,?,?)",
        account,
        uri,
        now,
      );
    },
    async forgetCover(account: string, uri: string) {
      await db.runAsync(
        "DELETE FROM tv2_cover_access WHERE account_id=? AND uri=?",
        account,
        uri,
      );
    },
    async coverIndex() {
      const rows = await db.getAllAsync<{
        account_id: string;
        uri: string;
        last_used: number;
        pinned: number;
      }>(`
 WITH pins AS (SELECT c.account_id,json_extract(c.snapshot,'$.cachedUri') uri FROM tv2_favorite_cache c WHERE c.snapshot IS NOT NULL AND (c.present=1 OR EXISTS(SELECT 1 FROM tv2_favorite_outbox o WHERE o.account_id=c.account_id AND o.listing_id=c.listing_id AND o.present=1)))
 SELECT account_id,uri,max(last_used) last_used,max(pinned) pinned FROM (
 SELECT account_id,uri,last_used,0 pinned FROM tv2_cover_access UNION ALL SELECT account_id,uri,0,1 FROM pins WHERE uri IS NOT NULL
 ) GROUP BY account_id,uri`);
      return new Map(
        rows.map((r) => [
          r.account_id + "|" + r.uri,
          { lastUsed: r.last_used, pinned: !!r.pinned },
        ]),
      );
    },
    async saveViewed(
      account: string,
      snapshot: ListingSnapshot,
      now = Date.now(),
    ) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        await tx.runAsync(
          `INSERT INTO tv2_viewed(account_id,listing_id,snapshot,seen_at) VALUES(?,?,?,?)
         ON CONFLICT(account_id,listing_id) DO UPDATE SET snapshot=excluded.snapshot,seen_at=excluded.seen_at`,
          account,
          snapshot.id,
          JSON.stringify(snapshot),
          new Date(now).toISOString(),
        );
        if (snapshot.cachedUri)
          await tx.runAsync(
            "INSERT OR REPLACE INTO tv2_cover_access VALUES(?,?,?)",
            account,
            snapshot.cachedUri,
            now,
          );
        if (snapshot.description !== undefined)
          await tx.runAsync(
            "UPDATE tv2_favorite_cache SET snapshot=? WHERE account_id=? AND listing_id=?",
            JSON.stringify(snapshot),
            account,
            snapshot.id,
          );
      });
    },
    async viewed(account: string, now = Date.now()) {
      const cutoff = new Date(now - viewRetention).toISOString();
      await db.runAsync(
        "DELETE FROM tv2_viewed WHERE account_id=? AND seen_at<=?",
        account,
        cutoff,
      );
      const rows = await db.getAllAsync<{
        snapshot: string;
        state: string | null;
      }>(
        "SELECT v.snapshot,a.state FROM tv2_viewed v LEFT JOIN tv2_availability a ON a.account_id=v.account_id AND a.listing_id=v.listing_id WHERE v.account_id=? ORDER BY v.seen_at DESC,v.listing_id",
        account,
      );
      return rows.map((row) => {
        const snapshot = JSON.parse(row.snapshot) as ListingSnapshot;
        return row.state === "SOLD"
          ? { ...snapshot, availability: "SOLD" as const }
          : snapshot;
      });
    },
    async enqueue(
      account: string,
      operationId: string,
      listingId: string,
      present: boolean,
      snapshot?: ListingSnapshot,
    ) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        await tx.runAsync(
          "INSERT INTO tv2_favorite_outbox(account_id,operation_id,listing_id,present,created_at) VALUES(?,?,?,?,?)",
          account,
          operationId,
          listingId,
          Number(present),
          new Date().toISOString(),
        );
        if (snapshot) {
          const viewed =
            snapshot.description === undefined
              ? await tx.getFirstAsync<{ snapshot: string }>(
                  "SELECT snapshot FROM tv2_viewed WHERE account_id=? AND listing_id=? AND seen_at>? AND json_type(snapshot,'$.description')='text'",
                  account,
                  listingId,
                  new Date(Date.now() - viewRetention).toISOString(),
                )
              : null;
          await tx.runAsync(
            `INSERT INTO tv2_favorite_cache(account_id,listing_id,present,version,server_revision,snapshot)
           VALUES(?,?,0,0,'0',?) ON CONFLICT(account_id,listing_id) DO UPDATE SET snapshot=excluded.snapshot WHERE json_type(excluded.snapshot,'$.description')='text' OR json_type(tv2_favorite_cache.snapshot,'$.description') IS NOT 'text'`,
            account,
            listingId,
            viewed?.snapshot ?? snapshotJson(snapshot),
          );
        }
      });
    },
    async acceptServer(account: string, operationId: string) {
      await db.runAsync(
        "DELETE FROM tv2_favorite_outbox WHERE account_id=? AND operation_id=? AND last_error IS NOT NULL AND next_retry=-1",
        account,
        operationId,
      );
    },
    async retry(account: string, operationId: string, replacementId: string) {
      await db.runAsync(
        `UPDATE tv2_favorite_outbox SET
           operation_id=CASE WHEN last_error IN ('VERSION_CONFLICT','IDEMPOTENCY_CONFLICT') THEN ? ELSE operation_id END,
           base_version=CASE WHEN last_error IN ('VERSION_CONFLICT','IDEMPOTENCY_CONFLICT') THEN NULL ELSE base_version END,
           retry_count=0,next_retry=0,last_error=NULL
         WHERE account_id=? AND operation_id=? AND last_error IS NOT NULL`,
        replacementId,
        account,
        operationId,
      );
    },
    async refreshAvailability(
      account: string,
      states: ReadonlyMap<string, string>,
      signal: AbortSignal,
    ) {
      if (signal.aborted) return;
      await db.withExclusiveTransactionAsync(async (tx) => {
        for (const [id, state] of states) {
          await tx.runAsync(
            "INSERT OR REPLACE INTO tv2_availability VALUES (?,?,?)",
            account,
            id,
            state,
          );
          if (state !== "ACTIVE") {
            await tx.runAsync(
              "UPDATE tv2_favorite_cache SET snapshot=NULL WHERE account_id=? AND listing_id=?",
              account,
              id,
            );
            if (state === "SOLD") continue;
            await tx.runAsync(
              "DELETE FROM tv2_viewed WHERE account_id=? AND listing_id=?",
              account,
              id,
            );
          }
        }
      });
    },
    async clearMissingCover(account: string, id: string, uri: string) {
      await db.withExclusiveTransactionAsync(async (tx) => {
        for (const table of ["tv2_favorite_cache", "tv2_viewed"]) {
          await tx.runAsync(
            `UPDATE ${table} SET snapshot=json_remove(snapshot,'$.cachedUri') WHERE account_id=? AND listing_id=? AND json_extract(snapshot,'$.cachedUri')=?`,
            account,
            id,
            uri,
          );
        }
      });
    },
    async hydrate(
      account: string,
      load: (id: string) => Promise<ListingSnapshot>,
      signal: AbortSignal,
    ) {
      const missing = await db.getAllAsync<{
        listing_id: string;
        snapshot: string | null;
      }>(
        "SELECT listing_id,snapshot FROM tv2_favorite_cache WHERE account_id=? AND present=1 AND (json_type(snapshot,'$.description') IS NOT 'text' OR (coalesce(json_extract(snapshot,'$.photoIds[0]'),json_extract(snapshot,'$.coverId')) IS NOT NULL AND json_extract(snapshot,'$.cachedUri') IS NULL)) AND NOT EXISTS (SELECT 1 FROM tv2_availability a WHERE a.account_id=tv2_favorite_cache.account_id AND a.listing_id=tv2_favorite_cache.listing_id AND state!='ACTIVE') UNION SELECT listing_id,snapshot FROM tv2_viewed WHERE account_id=? AND NOT EXISTS (SELECT 1 FROM tv2_availability a WHERE a.account_id=tv2_viewed.account_id AND a.listing_id=tv2_viewed.listing_id AND state!='ACTIVE') AND coalesce(json_extract(snapshot,'$.photoIds[0]'),json_extract(snapshot,'$.coverId')) IS NOT NULL AND json_extract(snapshot,'$.cachedUri') IS NULL",
        account,
        account,
      );
      for (const { listing_id: id, snapshot } of missing) {
        if (signal.aborted) return;
        try {
          const item = await load(id);
          if (signal.aborted) return;
          if (item.id === id) {
            await db.runAsync(
              "UPDATE tv2_viewed SET snapshot=? WHERE listing_id=? AND account_id=? AND snapshot IS ?",
              snapshotJson(item),
              id,
              account,
              snapshot,
            );
            await db.runAsync(
              "UPDATE tv2_favorite_cache SET snapshot=? WHERE listing_id=? AND account_id=? AND present=1 AND snapshot IS ?",
              snapshotJson(item),
              id,
              account,
              snapshot,
            );
          }
        } catch (e) {
          if ((e as { status?: number }).status !== 404) throw e;
        }
      }
    },
    async items(account: string) {
      type Row = {
        listing_id: string;
        present: number;
        snapshot: string | null;
        availability: string | null;
        seq: number | null;
        blocked: number;
        last_error: string | null;
        operation_id: string | null;
      };
      const rows = await db.getAllAsync<Row>(
        `WITH ids AS (
           SELECT listing_id FROM tv2_favorite_cache WHERE account_id=?
           UNION SELECT listing_id FROM tv2_favorite_outbox WHERE account_id=?
         )
         SELECT ids.listing_id,a.state AS availability,coalesce(o.present,c.present,0) AS present,c.snapshot,o.seq,
            f.next_retry=-1 AS blocked, COALESCE(f.last_error,o.last_error) AS last_error,
            COALESCE(f.operation_id,o.operation_id) AS operation_id
         FROM ids LEFT JOIN tv2_favorite_cache c ON c.account_id=? AND c.listing_id=ids.listing_id
         LEFT JOIN tv2_availability a ON a.account_id=c.account_id AND a.listing_id=c.listing_id LEFT JOIN tv2_favorite_outbox o ON o.seq=(
           SELECT max(q.seq) FROM tv2_favorite_outbox q WHERE q.account_id=? AND q.listing_id=ids.listing_id
         )
         LEFT JOIN tv2_favorite_outbox f ON f.seq=(
           SELECT min(q.seq) FROM tv2_favorite_outbox q
           WHERE q.account_id=o.account_id AND q.listing_id=ids.listing_id AND q.last_error IS NOT NULL
         )
         WHERE (coalesce(o.present,c.present,0)=1 AND coalesce(a.state,'ACTIVE')!='DELETED') OR o.seq IS NOT NULL
         ORDER BY o.seq DESC, ids.listing_id`,
        account,
        account,
        account,
        account,
      );
      return rows.map((row) => ({
        listingId: row.listing_id,
        availability: row.availability,
        present: !!row.present,
        snapshot: row.snapshot
          ? (JSON.parse(row.snapshot) as ListingSnapshot)
          : null,
        status: row.last_error
          ? ("ERROR" as const)
          : row.seq
            ? ("PENDING" as const)
            : ("SYNCED" as const),
        blocked: !!row.blocked,
        error: row.last_error,
        operationId: row.operation_id,
      }));
    },
  };
}
