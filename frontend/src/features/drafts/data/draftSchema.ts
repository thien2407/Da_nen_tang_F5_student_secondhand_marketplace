// Local schema contract. T054 owns file persistence and real adapter transactions.
const badPath = `EXISTS (
  SELECT 1 FROM json_each(NEW.photo_paths)
  WHERE type <> 'text' OR trim(value) = ''
)`;

export const draftSchema = `
CREATE TABLE IF NOT EXISTS drafts (
  id TEXT NOT NULL,
  account_id TEXT NOT NULL,
  title TEXT,
  description TEXT,
  price_vnd INTEGER,
  price_text TEXT,
  category_id TEXT,
  condition TEXT,
  area TEXT,
  photo_paths TEXT NOT NULL DEFAULT '[]'
    CHECK (json_valid(photo_paths) AND json_type(photo_paths) = 'array'
      AND json_array_length(photo_paths) <= 5),
  cover_index INTEGER CHECK (cover_index IS NULL OR
    (typeof(cover_index) = 'integer' AND cover_index >= 0
      AND cover_index < json_array_length(photo_paths))),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  schema_version INTEGER NOT NULL CHECK (schema_version = 1),
  PRIMARY KEY (account_id, id)
);
CREATE INDEX IF NOT EXISTS drafts_recent ON drafts(account_id, updated_at DESC, id);
CREATE TRIGGER IF NOT EXISTS drafts_insert_paths BEFORE INSERT ON drafts
WHEN ${badPath} BEGIN SELECT RAISE(ABORT, 'Invalid draft photo'); END;
CREATE TRIGGER IF NOT EXISTS drafts_update_paths BEFORE UPDATE OF photo_paths ON drafts
WHEN ${badPath} BEGIN SELECT RAISE(ABORT, 'Invalid draft photo'); END;
CREATE TABLE IF NOT EXISTS draft_publish (
 account_id TEXT NOT NULL, draft_id TEXT NOT NULL, source TEXT NOT NULL,
 request_key TEXT NOT NULL, uploads TEXT NOT NULL DEFAULT '{}',
 PRIMARY KEY (account_id, draft_id, source),
 FOREIGN KEY(account_id,draft_id) REFERENCES drafts(account_id,id) ON DELETE CASCADE
);
CREATE TRIGGER IF NOT EXISTS draft_publish_cleanup AFTER DELETE ON drafts
BEGIN DELETE FROM draft_publish WHERE account_id=OLD.account_id AND draft_id=OLD.id; END;
`;

export async function migrateDraftPrice(
  db: Pick<import("expo-sqlite").SQLiteDatabase, "getAllAsync" | "execAsync">,
) {
  const columns = await db.getAllAsync<{ name: string }>(
    "PRAGMA table_info(drafts)",
  );
  if (!columns.some((column) => column.name === "price_text"))
    await db.execAsync("ALTER TABLE drafts ADD COLUMN price_text TEXT");
}
