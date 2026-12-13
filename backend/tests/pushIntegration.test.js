const { withPush } = require("../dist/push");
const old = process.env.EXPO_PUSH_ENABLED;
const notice = {
  name: "notification.created",
  payload: { recipientId: "recipient", notificationId: "notice" },
};
afterEach(() => {
  if (old === undefined) delete process.env.EXPO_PUSH_ENABLED;
  else process.env.EXPO_PUSH_ENABLED = old;
  jest.restoreAllMocks();
  jest.useRealTimers();
});
test("push stays disabled by default without affecting socket delivery", async () => {
  delete process.env.EXPO_PUSH_ENABLED;
  const publish = jest.fn();
  const send = jest
    .spyOn(global, "fetch")
    .mockRejectedValue(new Error("no live calls"));
  await withPush({}, publish)(notice);
  expect(publish).toHaveBeenCalledWith(notice);
  expect(send).not.toHaveBeenCalled();
});
test("Expo ticket receipt disables the original token only", async () => {
  jest.useFakeTimers();
  process.env.EXPO_PUSH_ENABLED = "true";
  const updateMany = jest.fn();
  const db = {
    $transaction: async (work) =>
      work({
        $executeRaw: async () => {},
        pushDevice: {
          findMany: async () => [
            {
              id: "phone",
              accountId: "recipient",
              sessionId: "s",
              expoPushToken: "sample",
            },
          ],
          updateMany,
        },
      }),
  };
  const mock = jest
    .spyOn(global, "fetch")
    .mockRejectedValue(new Error("unexpected call"))
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: { status: "ok", id: "ticket" } }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          ticket: {
            status: "error",
            details: { error: "DeviceNotRegistered" },
          },
        },
      }),
    });
  await withPush(db, async () => {})(notice);
  await jest.advanceTimersByTimeAsync(900001);
  expect(mock).toHaveBeenCalledTimes(2);
  expect(updateMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: expect.objectContaining({ id: "phone", expoPushToken: "sample" }),
    }),
  );
});
