type Database = { execAsync(sql: string): Promise<void> };
type Storage<T> = { openDatabase(): Promise<T> };

export async function initialize<T extends Database>(
  storage: Storage<T> | null,
  schema: string,
  migrate?: (db: T) => Promise<void>,
) {
  if (!storage) return null;
  const db = await storage.openDatabase();
  await db.execAsync("PRAGMA foreign_keys=ON;");
  await db.execAsync("BEGIN IMMEDIATE;");
  try {
    await db.execAsync(schema);
    await migrate?.(db);
    await db.execAsync("COMMIT;");
    return db;
  } catch (error) {
    await db.execAsync("ROLLBACK;");
    throw error;
  }
}
