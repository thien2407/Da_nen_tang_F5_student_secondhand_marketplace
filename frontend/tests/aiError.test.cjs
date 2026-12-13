const test = require("node:test");
const assert = require("node:assert/strict");

test("H10.18.03 distinguish service errors, quota, network and timeout", async () => {
  const { aiErrorMessage } =
    await import("../src/features/ai/presentation/aiError.ts");
  assert.match(aiErrorMessage({ status: 503 }), /chưa sẵn sàng/);
  assert.match(aiErrorMessage({ status: 429 }), /hết lượt/);
  assert.match(aiErrorMessage({ status: 504 }), /quá chậm/);
  assert.match(aiErrorMessage({ code: "NETWORK", timedOut: true }), /quá chậm/);
  assert.match(aiErrorMessage({ code: "NETWORK" }), /mạng/);
  assert.doesNotMatch(aiErrorMessage({ status: 500 }), /mạng/);
  assert.doesNotMatch(aiErrorMessage(new Error("private")), /private/);
});
