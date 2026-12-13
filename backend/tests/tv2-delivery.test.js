const { accountConnections } = require("../dist/modules/chat/connections");
const {
  moderationNoticeBridge,
} = require("../dist/modules/notifications/bridge");
const {
  registerDevice,
  revokeDevice,
  disableInvalidToken,
} = require("../dist/modules/notifications/devices");

test("bridge enriches only the committed recipient and target; transport isolates other accounts", async () => {
  const eventId = "event";
  const targetId = "listing";
  const sessions = {
    a1: { accountId: "alice", sessionId: "a1" },
    a2: { accountId: "alice", sessionId: "a2" },
    b1: { accountId: "bob", sessionId: "b1" },
  };
  const transport = accountConnections(
    async (credential) => sessions[credential],
    async () => true,
  );
  const socket = () => ({ close: jest.fn(), send: jest.fn() });
  const first = socket();
  const second = socket();
  const outside = socket();
  await transport.attach("a1", first);
  await transport.attach("a2", second);
  await transport.attach("b1", outside);
  transport.disconnect("a1");
  const bridge = moderationNoticeBridge(
    async (recipientId, id) =>
      recipientId === "alice" && id === eventId
        ? {
            notificationId: "notice",
            eventId,
            targetId,
            type: "LISTING_WARNED",
            createdAt: "2026-12-13T01:00:00.000Z",
            readAt: null,
          }
        : null,
    transport.publish,
  );
  await bridge({ eventId, targetId: "wrong", recipientId: "alice" });
  await bridge({ eventId, targetId, recipientId: "bob" });
  await bridge({ eventId, targetId, recipientId: "alice" });
  expect(first.close).toHaveBeenCalledTimes(1);
  expect(first.send).not.toHaveBeenCalled();
  expect(outside.send).not.toHaveBeenCalled();
  expect(second.send).toHaveBeenCalledTimes(1);
  expect(second.send).toHaveBeenCalledWith(
    "notification.created",
    expect.objectContaining({
      notificationId: "notice",
      eventId,
      targetId,
      recipientId: "alice",
      type: "LISTING_WARNED",
    }),
  );
});

test("device commands replay, revoke only the old binding and ignore stale provider receipts", async () => {
  const now = new Date("2026-12-13T01:00:00Z");
  const time = (id) => new Date(id === "new" ? 2 : 1);
  const rows = [];
  function match(row, where) {
    return Object.entries(where).every(([key, value]) => {
      if (key === "OR") return value.some((item) => match(row, item));
      if (key === "session") return time(row.sessionId) > value.createdAt.gt;
      if (value && typeof value === "object" && "not" in value)
        return row[key] !== value.not;
      return row[key] === value;
    });
  }
  const tx = {
    $executeRaw: async () => {},
    session: {
      findFirst: async ({ where }) => ({ createdAt: time(where.id) }),
    },
    pushDevice: {
      findFirst: async ({ where }) =>
        rows.find((row) => match(row, where)) ?? null,
      findFirstOrThrow: async ({ where }) =>
        rows.find((row) => match(row, where)),
      updateMany: async ({ where, data }) => {
        const target = rows.filter((row) => match(row, where));
        for (const row of target) Object.assign(row, data);
        return { count: target.length };
      },
      update: async ({ where, data }) =>
        Object.assign(
          rows.find((r) => r.id === where.id),
          data,
        ),
      create: async ({ data }) => {
        const row = { ...data, id: String(rows.length + 1), createdAt: now };
        rows.push(row);
        return row;
      },
    },
  };
  const a = { accountId: "alice", sessionId: "old" };
  const b = { accountId: "bob", sessionId: "new" };
  const input = {
    installationId: "same-installation",
    expoPushToken: "token",
    platform: "ANDROID",
  };
  const same = await registerDevice(tx, a, input, now);
  const other = await registerDevice(
    tx,
    a,
    { ...input, installationId: "second", expoPushToken: "second" },
    now,
  );
  expect(await registerDevice(tx, a, input, now)).toEqual(same);
  expect(same).not.toHaveProperty("expoPushToken");
  const current = await registerDevice(tx, b, input, now);
  expect(rows.find((r) => r.id === other.deviceId).enabled).toBe(true);
  expect(rows.find((r) => r.id === same.deviceId).enabled).toBe(false);
  await expect(registerDevice(tx, a, input, now)).rejects.toThrow();
  await expect(revokeDevice(tx, a, current.deviceId, now)).rejects.toThrow();
  await registerDevice(tx, b, { ...input, expoPushToken: "rotated" }, now);
  expect(
    await disableInvalidToken(
      tx,
      { id: current.deviceId, expoPushToken: "token" },
      now,
    ),
  ).toEqual({ count: 0 });
  const revoked = await revokeDevice(tx, b, current.deviceId, now);
  expect(await revokeDevice(tx, b, current.deviceId, new Date())).toEqual(
    revoked,
  );
});

test("push dispatch limits recipient and disables just the provider-rejected token", async () => {
  const {
    pushNoticeDelivery,
  } = require("../dist/modules/notifications/pushDelivery");
  const send = jest.fn(async ({ token }) =>
    token === "bad"
      ? { status: "unregistered" }
      : { status: "accepted", ticketId: "ticket" },
  );
  const disable = jest.fn(async () => {});
  const dispatch = pushNoticeDelivery({
    activeTargets: async () => [
      {
        id: "first",
        accountId: "alice",
        sessionId: "session1",
        expoPushToken: "bad",
      },
      {
        id: "second",
        accountId: "alice",
        sessionId: "session2",
        expoPushToken: "valid",
      },
      {
        id: "outside",
        accountId: "bob",
        sessionId: "session3",
        expoPushToken: "outside",
      },
    ],
    send,
    disable,
  });
  const result = await dispatch({
    notificationId: "alert",
    recipientId: "alice",
  });
  expect(send).toHaveBeenCalledTimes(2);
  expect(disable).toHaveBeenCalledTimes(1);
  expect(disable).toHaveBeenCalledWith("first", "bad");
  expect(send).toHaveBeenCalledWith({
    token: "valid",
    data: {
      notificationId: "alert",
      accountId: "alice",
      sessionId: "session2",
    },
  });
  expect(result[1].value).toMatchObject({
    deviceId: "second",
    status: "accepted",
  });
});

test("disconnect cancels only the matching in-flight handshake", async () => {
  const hub = accountConnections(
    async (id) => ({ accountId: id, sessionId: id }),
    async () => true,
  );
  const socket = { close: jest.fn(), send: jest.fn() };
  const a = hub.attach("a", socket);
  const b = hub.attach("b", socket);
  hub.disconnect("b");
  await expect(a).resolves.toEqual(expect.any(Function));
  await expect(b).rejects.toThrow();
});
