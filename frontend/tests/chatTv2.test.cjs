const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  chatDrafts,
  validateChatPhoto,
} = require("../src/features/chat/domain/useCases.ts");

const signal = new AbortController().signal;
test("chat retries only after explicit submit and reuses the failed message ID", async () => {
  const writes = [];
  let ids = 0;
  const draft = chatDrafts(
    "alice",
    () => "id-" + ++ids,
    async (account, room, data) => {
      writes.push([account, room, data]);
      if (writes.length === 1) throw new Error("offline");
    },
    async () => {
      throw new Error("unexpected upload");
    },
  );
  draft.edit("chat1", { text: " Bàn còn không? ", photo: null });
  draft.edit("chat2", { text: "giữ riêng nội dung", photo: null });
  assert.equal((await draft.submit("chat1", true, signal)).phase, "failed");
  assert.equal(writes.length, 1);
  assert.equal(draft.get("chat1").text, " Bàn còn không? ");
  assert.equal((await draft.submit("chat1", true, signal)).phase, "idle");
  assert.deepEqual(writes[0], writes[1]);
  assert.equal(draft.get("chat2").text, "giữ riêng nội dung");
  await assert.rejects(draft.submit("chat2", false, signal), /chỉ đọc/);
  assert.equal(writes.length, 2);
});

test("an image draft rejects oversized files and preserves unsent text", async () => {
  const photo = { uri: "demo.jpg", mimeType: "image/jpeg", sizeBytes: 1024 };
  assert.throws(
    () => validateChatPhoto({ ...photo, sizeBytes: 5 * 1024 * 1024 + 1 }),
    /5 MB/,
  );
  assert.throws(
    () => validateChatPhoto({ ...photo, mimeType: "image/svg+xml" }),
    /JPEG/,
  );
  let uploaded = 0;
  const outgoing = [];
  const draft = chatDrafts(
    "alice",
    () => "photo-message",
    async (_account, _room, data) => {
      outgoing.push(data);
      if (outgoing.length === 1) throw new Error("lost response");
    },
    async () => {
      uploaded++;
      return "asset";
    },
  );
  draft.edit("thread", { photo, text: " Bản soạn giữ lại " });
  draft.edit("thread", { photo: null, text: draft.get("thread").text });
  assert.equal(uploaded, 0);
  assert.equal(draft.get("thread").text, " Bản soạn giữ lại ");
  draft.edit("thread", { photo, text: " Bản soạn giữ lại " });
  await draft.submit("thread", true, signal);
  await draft.submit("thread", true, signal);
  assert.equal(uploaded, 1);
  assert.deepEqual(
    outgoing,
    Array(2).fill({ clientMessageId: "photo-message", assetId: "asset" }),
  );
  assert.equal(draft.get("thread").text, " Bản soạn giữ lại ");
});
