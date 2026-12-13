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
