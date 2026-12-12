const test = require("node:test");
const assert = require("node:assert/strict");
const accountId = "6ee04bd2-5e9b-4e2a-85da-365081d7d29d";
const id = "466d88a1-45c9-4c30-bd4f-0d0d5700223e";

test("draft permits partial values and checks cover bounds", async () => {
  const { checkDraft } = await import("../src/features/drafts/domain/DraftRepository.ts");
  const draft = { id, accountId, photoPaths: [], coverIndex: null, schemaVersion: 1 };
  assert.doesNotThrow(() => checkDraft(draft));
  assert.throws(() => checkDraft({ ...draft, coverIndex: 0 }));
  assert.throws(() => checkDraft({ ...draft, accountId: " " }));
  assert.throws(() => checkDraft({ ...draft, photoPaths: Array(6).fill("img.jpg") }));
  assert.doesNotThrow(() => checkDraft({ ...draft, photoPaths: ["b.jpg","a.jpg"], coverIndex: 1 }));
});


test("a scoped repository cannot read or delete a different account's draft", async () => {
  const { draftsFor } = await import("../src/features/drafts/domain/DraftRepository.ts");
  const calls = [];
  const repo = draftsFor(accountId, {
    async find(...args) { calls.push(args); return null; },
    async remove(...args) { calls.push(args); },
    async save(data) { return data; },
  });
  assert.equal(await repo.find(id), null);
  await repo.remove(id);
  assert.deepEqual(calls, [[accountId, id], [accountId, id]]);
  const saved = await repo.save({ id, accountId: id, photoPaths: [], coverIndex: null, schemaVersion: 1 });
  assert.equal(saved.accountId, accountId);
});


test("SQLite supports multiple drafts, scoped deletion, ordered photos and atomic validation", async () => {
  const { DatabaseSync } = require("node:sqlite");
  const { draftSchema } = await import("../src/features/drafts/data/draftSchema.ts");
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(draftSchema);
    db.exec(draftSchema);
    const put = db.prepare("INSERT INTO drafts(account_id,id,photo_paths,cover_index,created_at,updated_at,schema_version) VALUES(?,?,?,?,?,?,1)");
    const instant = "2026-12-12T01:00:00Z";
    const photos = JSON.stringify(["b.jpg","a.jpg"]);
    put.run(accountId,id,photos,1,instant,instant);
    put.run(accountId,accountId,"[]",null,instant,instant);
    put.run(id,id,"[]",null,instant,instant);
    assert.throws(() => put.run(accountId,id,"[]",null,instant,instant));
    const change = db.prepare("UPDATE drafts SET photo_paths=?,cover_index=? WHERE account_id=? AND id=?");
    for (const [paths,cover] of [["[]",0],[photos,2],[photos,-1],['[null]',null],['{}',null],['["a","b","c","d","e","f"]',null]]) {
      assert.throws(() => change.run(paths,cover,accountId,id));
    }
    db.prepare("DELETE FROM drafts WHERE account_id=? AND id=?").run(accountId,accountId);
    const get = db.prepare("SELECT * FROM drafts WHERE account_id=? AND id=?");
    assert.equal(get.get(accountId,id).photo_paths,photos);
    assert.equal(get.get(accountId,id).cover_index,1);
    assert.equal(get.get(id,id).photo_paths,"[]");
    assert.equal(get.get(accountId,accountId),undefined);
  } finally { db.close(); }
});
