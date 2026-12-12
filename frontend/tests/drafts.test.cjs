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
