const test = require("node:test"),
  assert = require("node:assert/strict"),
  { DatabaseSync } = require("node:sqlite"),
  { randomUUID } = require("node:crypto");
const { draftSchema } = require("../src/features/drafts/data/draftSchema.ts"),
  {
    sqliteDrafts,
    storageMessage,
    recoverPhotos,
    restoredImages,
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

test("SQLite persists the original publish request across reopen, isolates accounts and cleans on delete", async () => {
  const fs = require("node:fs"),
    file = require("node:path").join(
      require("node:os").tmpdir(),
      randomUUID() + ".sqlite",
    );
  const { accountId: a, id } = input,
    other = randomUUID(),
    key = randomUUID(),
    path = "file:///draft-a.jpg";
  let conn = setup(file);
  try {
    await conn.repo.save(input);
    await conn.repo.save({ ...input, accountId: other });
    await conn.repo.preparePublish(a, id, "body", key);
    await conn.repo.rememberUpload(a, id, key, path, "photo1");
    conn.db.close();
    conn = setup(file);
    assert.deepEqual(
      await conn.repo.preparePublish(a, id, "body", randomUUID()),
      { key, uploads: { [path]: "photo1" } },
    );
    for (const [account, source] of [
      [other, "body"],
      [a, "changed"],
    ]) {
      const next = await conn.repo.preparePublish(
        account,
        id,
        source,
        randomUUID(),
      );
      assert.notEqual(next.key, key);
      assert.deepEqual(next.uploads, {});
    }
    await conn.repo.remove(a, id);
    await assert.rejects(conn.repo.preparePublish(a, id, "body", key));
    assert.equal(
      conn.db.prepare("select count(*) as n from draft_publish").get().n,
      1,
    );
    await conn.repo.clearForDeletion(other);
    assert.equal(
      conn.db.prepare("select count(*) as n from draft_publish").get().n,
      0,
    );
  } finally {
    conn.db.close();
    fs.rmSync(file, { force: true });
  }
});

test("migrate existing SQLite schema without losing numeric prices and round-trip partial input", async () => {
  const {
    migrateDraftPrice,
  } = require("../src/features/drafts/data/draftSchema.ts");
  const { initialize } = require("../src/core/database/initialize.ts");
  const { repo, db } = setup();
  await repo.save(input);
  db.exec("ALTER TABLE drafts DROP COLUMN price_text");
  const storage = {
    openDatabase: async () => ({
      execAsync: async (q) => db.exec(q),
      getAllAsync: async (q) => db.prepare(q).all(),
    }),
  };
  await initialize(storage, draftSchema, migrateDraftPrice);
  assert.equal((await repo.find(input.accountId, input.id)).priceVnd, 0);
  for (const priceText of ["12.", "00", "1,2", "", "999999999999999999999"]) {
    await repo.save({ ...input, priceVnd: undefined, priceText });
    await initialize(storage, draftSchema, migrateDraftPrice);
    assert.equal(
      (await repo.find(input.accountId, input.id)).priceText,
      priceText,
    );
  }
  db.close();
});

test("account deletion waits for an active write and rejects queued, background and stale requests", async () => {
  const {
    createWriteBarrier,
  } = require("../src/features/drafts/data/writeBarrier.ts");
  const { db, repo, cleaned } = setup(),
    barrier = createWriteBarrier(),
    a = input.accountId,
    b = randomUUID();
  const old = barrier.writer(a),
    second = barrier.writer(a);
  let finish, start;
  const gate = new Promise((resolve) => (finish = resolve)),
    running = new Promise((resolve) => (start = resolve));
  const active = old.run(async () => {
    start();
    await gate;
    await repo.save(input);
  });
  await running;
  const delayed = second.run(() => repo.save({ ...input, title: "stale" }));
  const deletion = barrier.clear(a, () => repo.clearForDeletion(a));
  assert.throws(() => old.check());
  await barrier.writer(b).run(() => repo.save({ ...input, accountId: b }));
  assert.equal(cleaned.length, 0);
  finish();
  await Promise.all([active, assert.rejects(delayed), deletion]);
  assert.deepEqual(cleaned, [[a]]);
  await assert.rejects(old.run(() => repo.save(input)));
  await assert.rejects(barrier.writer(a).run(() => repo.save(input)));
  assert.equal((await repo.list(a)).length, 0);
  assert.equal((await repo.list(b)).length, 1);
  barrier.authenticated(a);
  await assert.rejects(second.run(() => repo.save(input)));
  await barrier.writer(a).run(() => repo.save(input));
  assert.equal((await repo.list(a)).length, 1);
  db.close();
});

test("reopen only owner photos and allow switching surviving covers", () => {
  const d = { ...input, photoPaths: ["a", "b", "lost"], coverIndex: 2 };
  const reopen = (owner, key) =>
    restoredImages(d, owner, key, (path) => path !== "lost");
  const { cover, uris } = reopen(input.accountId, input.id);
  assert.equal(uris[cover], "a");
  assert.equal(uris.b, "b");
  assert.equal(uris.lost, undefined);
  assert.throws(() => reopen(randomUUID(), input.id));
  assert.throws(() => reopen(input.accountId, randomUUID()));
});

test("FE16.07 browser storage quota failures remain visible",()=>{
 assert.match(storageMessage(new Error("QuotaExceededError")),/Bộ nhớ đầy/);
});
