const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  noticeTitle,
  noticeDestination,
  uniqueNotifications,
} = require("../src/features/notifications/domain/useCases.ts");

test("notification links are restricted to known destinations and valid resource IDs", () => {
  const targetId = "00000000-0000-4000-8000-000000000001";
  assert.equal(noticeTitle("MESSAGE_CREATED"), "Bạn có tin nhắn mới");
  assert.deepEqual(noticeDestination({ type: "MESSAGE_CREATED", targetId }), {
    screen: "conversation",
    id: targetId,
  });
  assert.deepEqual(noticeDestination({ type: "REPORT_REJECTED", targetId }), {
    screen: "report",
    id: targetId,
  });
  assert.equal(noticeDestination({ type: "UNKNOWN", targetId }), null);
  assert.equal(
    noticeDestination({
      type: "REPORT_REJECTED",
      targetId: "https://example.test",
    }),
    null,
  );
  const note = { eventId: "same", notificationId: "one" };
  assert.deepEqual(
    uniqueNotifications([note, { ...note, notificationId: "two" }]),
    [note],
  );
});

test("push taps lock only while opening or after successful navigation", async () => {
  const open =
    require("../src/features/notifications/data/push.ts").pushOpener();
  let calls = 0;
  await assert.rejects(
    open("id", async () => {
      throw Error("offline");
    }),
  );
  assert.equal(await open("id", async () => false), false);
  const go = async () => {
    calls++;
    return true;
  };
  await Promise.all([open("id", go), open("id", go)]);
  await open("id", go);
  assert.equal(calls, 1);
});

test("H13.40 account state notices resolve for inbox and push", () => {
  for (const [type, label] of Object.entries({
    USER_DISABLED: "Tài khoản đã bị khóa",
    USER_ENABLED: "Tài khoản đã được mở khóa",
  })) {
    assert.equal(noticeTitle(type), label);
    assert.deepEqual(
      noticeDestination({ type, targetId: crypto.randomUUID() }),
      { screen: "accountStatus" },
    );
    assert.equal(noticeDestination({ type, targetId: "" }), null);
  }
});
