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
test("receipt after restart only disables original token", async () => {
  const { processPush } = require("../dist/push");
  const updateMany = jest.fn();
  const job = {
    id: "job",
    attempts: 1,
    ticket: "ticket",
    deviceId: "phone",
    token: "sample",
  };
  const db = {
    $transaction: (work) =>
      work({
        $executeRaw: async () => 1,
        $queryRaw: async () => [job],
        pushDevice: { updateMany },
      }),
  };
  const provider = jest.fn(async () => ({
    ticket: { status: "error", details: { error: "DeviceNotRegistered" } },
  }));
  await processPush(db, provider);
  expect(provider).toHaveBeenCalledWith("getReceipts", { ids: ["ticket"] });
  expect(updateMany).toHaveBeenCalledWith(
    expect.objectContaining({
      where: expect.objectContaining({ id: "phone", expoPushToken: "sample" }),
    }),
  );
});
