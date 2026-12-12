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

test("process exits without closing SQLite after save", async () => {
  const fs = require("node:fs"),
    file = require("node:path").join(
      require("node:os").tmpdir(),
      randomUUID() + ".sqlite",
    );
  try {
    require("node:child_process").execFileSync(
      process.execPath,
      [
        "-e",
        `const {DatabaseSync}=require('node:sqlite'),{draftSchema}=require('../src/features/drafts/data/draftSchema.ts'),{sqliteDrafts}=require('../src/features/drafts/data/sqliteDrafts.ts'),{checkDraft}=require('../src/features/drafts/domain/DraftRepository.ts');(${setup})(${JSON.stringify(file)}).repo.save(${JSON.stringify(input)}).then(()=>process.exit(0))`,
      ],
      { cwd: __dirname },
    );
    const { repo, db } = setup(file);
    assert.equal(
      (await repo.find(input.accountId, input.id)).title,
      input.title,
    );
    db.close();
  } finally {
    fs.rmSync(file, { force: true });
  }
});

test("restore photo order, cover and missing image fallback", async () => {
  const { db, repo } = setup();
  const d = await repo.save({
    ...input,
    photoPaths: ["b", "a"],
    coverIndex: 1,
  });
  assert.deepEqual(
    recoverPhotos(d, () => true),
    { paths: ["b", "a"], cover: "a", missing: false },
  );
  assert.deepEqual(
    recoverPhotos(d, (p) => p !== "a"),
    { paths: ["b"], cover: "b", missing: true },
  );
  db.close();
});

test("full SQLite keeps the last committed version", async () => {
  const { db, repo } = setup();
  await repo.save(input);
  db.exec("PRAGMA max_page_count=1");
  await assert.rejects(
    repo.save({ ...input, title: "x".repeat(200000) }),
    (e) => storageMessage(e).includes("đầy"),
  );
  assert.equal((await repo.find(input.accountId, input.id)).title, input.title);
  db.close();
});

test("independent editing and deletion scoped by account", async () => {
  const { db, repo, cleaned } = setup();
  const other = randomUUID(),
    id = randomUUID();
  await repo.save(input);
  await repo.save({ ...input, id });
  await repo.save({ ...input, accountId: other });
  await repo.save({ ...input, id, title: "new" });
  await repo.remove(input.accountId, input.id);
  assert.deepEqual(cleaned, [[input.accountId, input.id]]);
  assert.equal((await repo.find(input.accountId, id)).title, "new");
  await repo.clearForDeletion(input.accountId);
  assert.equal((await repo.list(input.accountId)).length, 0);
  assert.equal((await repo.list(other)).length, 1);
  db.close();
});

test("duplicate photo paths cannot replace saved content", async () => {
  const { db, repo } = setup();
  await repo.save(input);
  await assert.rejects(
    repo.save({ ...input, photoPaths: ["a", "a"], coverIndex: 0 }),
  );
  assert.deepEqual((await repo.find(input.accountId, input.id)).photoPaths, []);
  db.close();
});
