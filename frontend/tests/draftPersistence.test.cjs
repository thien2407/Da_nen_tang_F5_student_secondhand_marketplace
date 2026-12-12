const test = require("node:test"),
  assert = require("node:assert/strict"),
  { DatabaseSync } = require("node:sqlite"),
  { randomUUID } = require("node:crypto");
const { draftSchema } = require("../src/features/drafts/data/draftSchema.ts"),
  {
    sqliteDrafts,
    storageMessage,
    recoverPhotos,
  } = require("../src/features/drafts/data/sqliteDrafts.ts"),
  { checkDraft } = require("../src/features/drafts/domain/DraftRepository.ts");
const input = {
  id: randomUUID(),
  accountId: randomUUID(),
  title: "Sách",
  priceVnd: 0,
  photoPaths: [],
  coverIndex: null,
  schemaVersion: 1,
};
function setup(path = ":memory:") {
  const db = new DatabaseSync(path);
  db.exec(draftSchema);
  const cleaned = [];
  const repo = sqliteDrafts(
    {
      runAsync: async (q, ...a) => db.prepare(q).run(...a),
      getFirstAsync: async (q, ...a) => db.prepare(q).get(...a),
      getAllAsync: async (q, ...a) => db.prepare(q).all(...a),
    },
    checkDraft,
    (...args) => cleaned.push(args),
  );
  return { db, repo, cleaned };
}
test("offline partial form", async () => {
  const { db, repo } = setup();
  await repo.save(input);
  assert.equal((await repo.list(input.accountId))[0].priceVnd, 0);
  db.close();
});
