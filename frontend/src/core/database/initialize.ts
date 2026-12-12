type Database = { execAsync(sql: string): Promise<void> };
type Storage = { openDatabase(): Promise<Database> };

export async function initialize(storage: Storage | null, schema: string) {
  if (!storage) return null;
  const db = await storage.openDatabase();
  await db.execAsync("PRAGMA foreign_keys=ON;");
  await db.execAsync("BEGIN IMMEDIATE;");
  try {
    await db.execAsync(schema);
    await db.execAsync("COMMIT;");
    return db;
  } catch (error) {
    await db.execAsync("ROLLBACK;");
    throw error;
  }
}
