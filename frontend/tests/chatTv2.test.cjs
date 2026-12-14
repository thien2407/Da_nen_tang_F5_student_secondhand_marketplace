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

test("same session remount retains retry ID and uploaded photo until logout", async () => {
  const {
    chatDrafts,
    clearChatDrafts,
  } = require("../src/features/chat/domain/useCases.ts");
  let n = 0,
    uploads = 0;
  const ids = [];
  const init = () =>
    chatDrafts(
      "owner",
      () => String(++n),
      async (a, c, d) => {
        ids.push(d.clientMessageId);
        throw Error("lost");
      },
      async () => {
        uploads++;
        return "asset";
      },
      "s",
    );
  const signal = new AbortController().signal;
  for (const text of ["hello", "hello ", "changed"]) {
    const d = init();
    d.edit("c", { text, photo: null });
    await d.submit("c", true, signal);
  }
  const photo = { uri: "file://a", sizeBytes: 15, mimeType: "image/jpeg" };
  for (const text of ["a", "b"]) {
    const d = init();
    d.edit("c", { photo, text });
    await d.submit("c", true, signal);
  }
  assert.deepEqual(ids, ["1", "1", "2", "3", "3"]);
  assert.equal(uploads, 1);
  clearChatDrafts("owner", "s");
  assert.equal(init().get("c").text, "");
});

require("node:test").test(
  "FE22.01 retry preserves message identity after an uncertain commit",
  async () => {
    const a = require("node:assert/strict");
    const { chatDrafts } =
      await import("../src/features/chat/domain/useCases.ts");
    const calls = [];
    const drafts = chatDrafts(
      "A",
      () => String(calls.length),
      async (_, chat, body) => {
        calls.push([chat, body]);
        if (calls.length === 1) throw { status: 503 };
      },
    );
    const signal = new AbortController().signal;
    drafts.edit("X", { text: "Xin chào", photo: null });
    a.equal((await drafts.submit("X", true, signal)).phase, "failed");
    a.equal(drafts.get("Y").text, "");
    await drafts.submit("X", true, signal);
    a.deepEqual(calls[0], calls[1]);
    a.equal(drafts.get("X").text, "");
  },
);

require("node:test").test(
  "FE24.03 refresh permissions and chat only for this session on restriction and expiry",
  async () => {
    const { followCommunication } =
      await import("../src/features/chat/data/realtime.ts");
    let emit;
    const calls = [];
    const stop = followCommunication(
      {
        subscribe(cb) {
          emit = cb;
          return () => {};
        },
      },
      "A",
      new AbortController().signal,
      Object.fromEntries(
        ["notifications", "inbox", "thread", "rights"].map((key) => [
          key,
          async () => calls.push(key),
        ]),
      ),
    );
    for (const type of ["USER_RESTRICTED", "USER_RESTORED"]) {
      for (const recipientId of ["B", "A", "A"])
        emit({
          name: "notification.created",
          payload: { eventId: type, type, recipientId },
        });
    }
    require("node:assert/strict").deepEqual(
      calls,
      Array(2).fill(["notifications", "inbox", "thread", "rights"]).flat(),
    );
    stop();
  },
);
