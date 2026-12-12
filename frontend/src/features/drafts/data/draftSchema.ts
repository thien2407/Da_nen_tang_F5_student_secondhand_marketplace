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
`;
