const express = require("express");
const request = require("supertest");
jest.mock("../dist/modules/auth/service", () => {
  const original = jest.requireActual("../dist/modules/auth/service");
  return {
    ...original,
    actor: jest.fn(async (_db, _key, req) => {
      const accountId = req.get("x-test-account");
      if (!accountId)
        throw new original.Problem(
          401,
          "UNAUTHENTICATED",
          "Test session required",
        );
      return { id: "session:" + accountId, accountId };
    }),
  };
});
const { favoritesRouter } = require("../dist/modules/favorites/controller");
const {
  notificationsRouter,
} = require("../dist/modules/notifications/controller");
const { chatRouter } = require("../dist/modules/chat/controller");

const alice = "00000000-0000-4000-8000-000000000001";
const bob = "00000000-0000-4000-8000-000000000002";
const product = "00000000-0000-4000-8000-000000000003";
const noticeId = "00000000-0000-4000-8000-000000000004";
const operationId = "00000000-0000-4000-8000-000000000005";
const chatId = "00000000-0000-4000-8000-000000000006";

function appFor(router) {
  const app = express();
  app.use(express.json(), (_req, res, next) => {
    res.locals.requestId = "test";
    next();
  });
  app.use(router);
  return app;
}

function fixture() {
  const favorites = new Map();
  const ops = new Map();
  let revision = 0n;
  const alerts = [
    {
      id: noticeId,
      recipientId: alice,
      eventId: operationId,
      type: "LISTING_WARNED",
      targetId: product,
      readAt: null,
      createdAt: new Date(0),
    },
    {
      id: product,
      recipientId: bob,
      eventId: chatId,
      type: "MESSAGE_CREATED",
      targetId: chatId,
      readAt: null,
      createdAt: new Date(0),
    },
  ];
  const filterNotices = (where) =>
    alerts.filter(
      (n) =>
        n.recipientId === where.recipientId &&
        (where.id === undefined || n.id === where.id) &&
        (where.type === undefined || n.type === where.type) &&
        (where.readAt === undefined || n.readAt === where.readAt),
    );
  const messages = [];
  const members = new Map();
  const tx = {
    $executeRaw: async () => {},
    $queryRaw: async () => {},
    favorite: {
      findMany: async ({ where, take }) =>
        [...favorites.values()]
          .sort((a, b) => {
            const comparison =
              a.revision < b.revision ? -1 : a.revision > b.revision ? 1 : 0;
            return where.present === true ? -comparison : comparison;
          })
          .filter(
            (row) =>
              row.accountId === where.accountId &&
              (where.present === undefined || row.present === where.present) &&
              (where.revision?.gt === undefined ||
                row.revision > where.revision.gt) &&
              (where.revision?.lt === undefined ||
                row.revision < where.revision.lt) &&
              (where.revision?.lte === undefined ||
                row.revision <= where.revision.lte),
          )
          .slice(0, take),
      aggregate: async ({ where }) => ({
        _max: {
          revision: [...favorites.values()]
            .filter((row) => row.accountId === where.accountId)
            .reduce(
              (max, row) => (row.revision > max ? row.revision : max),
              0n,
            ),
        },
      }),
      findUnique: async ({ where }) => {
        const { accountId, listingId } = where.accountId_listingId;
        return favorites.get(accountId + listingId) ?? null;
      },
      upsert: async ({ create, update }) => {
        const id = create.accountId + create.listingId;
        const prior = favorites.get(id);
        const result = {
          ...(prior ? { ...prior, ...update } : create),
          version: (prior?.version ?? 0) + 1,
          revision: ++revision,
        };
        favorites.set(id, result);
        return result;
      },
    },
    operation: {
      findUnique: async ({ where }) => {
        const { accountId, operationId } = where.accountId_operationId;
        return ops.get(accountId + operationId) ?? null;
      },
      create: async ({ data }) => {
        ops.set(data.accountId + data.operationId, data);
        return data;
      },
      findMany: async ({ where, take }) =>
        [...ops.values()]
          .filter(
            (row) =>
              row.accountId === where.accountId &&
              row.revision > where.revision.gt &&
              row.revision <= where.revision.lte,
          )
          .slice(0, take),
    },
    listing: { findUnique: async () => ({ status: "ACTIVE", sellerId: bob }) },
    notification: {
      createMany: async ({ data }) => {
        for (const record of data) {
          if (
            !alerts.some(
              (x) =>
                x.recipientId === record.recipientId &&
                x.eventId === record.eventId,
            )
          )
            alerts.push({
              ...record,
              id: record.eventId,
              createdAt: new Date(0),
              readAt: null,
            });
        }
      },
      findUniqueOrThrow: async ({ where }) =>
        alerts.find(
          (x) =>
            x.recipientId === where.recipientId_eventId.recipientId &&
            x.eventId === where.recipientId_eventId.eventId,
        ),
      findMany: async ({ where, take }) => filterNotices(where).slice(0, take),
      count: async ({ where }) => filterNotices(where).length,
      findFirst: async ({ where }) => filterNotices(where)[0] ?? null,
      updateMany: async ({ where, data }) => {
        const rows = filterNotices(where);
        rows.forEach((row) => {
          row.readAt = data.readAt;
        });
        return { count: rows.length };
      },
    },
    chat: {
      findUnique: async () => ({
        listingId: product,
        buyerId: alice,
        sellerId: bob,
      }),
      findUniqueOrThrow: async () => ({
        listingId: product,
        buyerId: alice,
        sellerId: bob,
      }),
    },
    membership: {
      findUnique: async ({ where }) =>
        members.get(where.chatId_accountId.accountId) ?? null,
      updateMany: async ({ where, data }) => {
        const prior = members.get(where.accountId);
        if (!prior)
          members.set(where.accountId, { ...data, accountId: where.accountId });
      },
    },
    mediaAsset: {
      findFirst: async ({ where }) =>
        where.id === noticeId && where.ownerId === alice
          ? { mimeType: "image/webp", sizeBytes: 120 }
          : null,
    },
    account: { findUnique: async () => ({ status: "ACTIVE" }) },
    restriction: { findFirst: async () => null },
    message: {
      findUnique: async ({ where }) =>
        messages.find(
          (m) =>
            m.senderId === where.senderId_clientMessageId.senderId &&
            m.clientMessageId ===
              where.senderId_clientMessageId.clientMessageId,
        ) ?? null,
      create: async ({ data }) => {
        const row = {
          ...data,
          id: data.clientMessageId,
          createdAt: new Date(0),
        };
        messages.push(row);
        return row;
      },
      count: async ({ where }) =>
        messages.filter((m) => m.senderId !== where.senderId.not).length,
      findMany: async () => [
        {
          id: product,
          chatId,
          senderId: bob,
          clientMessageId: noticeId,
          type: "TEXT",
          text: "Bàn học còn bán",
          createdAt: new Date(0),
        },
      ],
    },
  };
  return {
    $transaction: async (work) => work(tx),
    tx,
    messages,
    members,
    alerts,
  };
}

test("favorite receipt replays before checking version, and another account cannot see it", async () => {
  const api = request(appFor(favoritesRouter(fixture(), "test")));
  const write = (data) =>
    api
      .put("/listings/" + product + "/favorite")
      .set("x-test-account", alice)
      .send(data);
  const input = { present: true, operationId, version: 0 };
  const first = await write(input).expect(200);
  expect(first.body.data).toEqual({ present: true, version: 1, revision: "1" });
  const replay = await write(input).expect(200);
  expect(replay.body.data).toEqual(first.body.data);
  await write({ ...input, present: false })
    .expect(409)
    .expect((res) => expect(res.body.code).toBe("IDEMPOTENCY_CONFLICT"));
  await write({ ...input, operationId: chatId })
    .expect(409)
    .expect((res) => expect(res.body.fields.current.version).toBe(1));
  await write({ present: false, operationId: chatId, version: 1 }).expect(200);
  const delta = await api
    .get("/favorites/changes")
    .set("x-test-account", alice)
    .expect(200);
  expect(
    delta.body.data.items.map((row) => [row.revision, row.present]),
  ).toEqual([
    ["1", true],
    ["2", false],
  ]);
  expect(delta.body.data.items[1].deletedAt).toBeTruthy();
  await api
    .get("/favorites/changes")
    .set("x-test-account", bob)
    .expect(200)
    .expect((res) => expect(res.body.data.items).toEqual([]));
});

test("notification read markers belong to the recipient and stay stable on retry", async () => {
  const api = request(appFor(notificationsRouter(fixture(), "test")));
  await api.get("/notifications").expect(401);
  await api
    .patch("/notifications/" + noticeId + "/read")
    .set("x-test-account", bob)
    .expect(404);
  const read = () =>
    api
      .patch("/notifications/" + noticeId + "/read")
      .set("x-test-account", alice)
      .expect(200);
  const first = await read();
  expect((await read()).body.data).toEqual(first.body.data);
  await api
    .get("/notifications?unreadOnly=true")
    .set("x-test-account", alice)
    .expect(200)
    .expect((res) => expect(res.body.data.items).toEqual([]));
  await api
    .patch("/notifications/read-all")
    .set("x-test-account", bob)
    .expect(200)
    .expect((res) =>
      expect(res.body.data).toEqual({ updatedCount: 1, unreadCount: 0 }),
    );
});

test("chat history is scoped to participants", async () => {
  const route = "/conversations/" + chatId + "/messages";
  const api = request(appFor(chatRouter(fixture(), "test")));
  await api
    .get(route)
    .set("x-test-account", alice)
    .expect(200)
    .expect((res) =>
      expect(res.body.data.items[0]).toMatchObject({
        conversationId: chatId,
        text: "Bàn học còn bán",
      }),
    );
  await api.get(route).set("x-test-account", product).expect(403);
});

test("chat sends and publishes after commit once and routes its notice to the other member", async () => {
  const fake = fixture();
  let inTransaction = false;
  const original = fake.$transaction;
  fake.$transaction = async (work) => {
    inTransaction = true;
    try {
      return await original(work);
    } finally {
      inTransaction = false;
    }
  };
  const events = [];
  const api = request(
    appFor(
      chatRouter(fake, "test", async (event) => {
        expect(inTransaction).toBe(false);
        events.push(event);
      }),
    ),
  );
  const send = (input, account = alice) =>
    api
      .post("/conversations/" + chatId + "/messages")
      .set("x-test-account", account)
      .send(input);
  const input = { clientMessageId: operationId, text: "Còn bàn không?" };
  const receipt = await send(input).expect(200);
  expect((await send(input).expect(200)).body.data).toEqual(receipt.body.data);
  await send({ ...input, text: "Khác nội dung" }).expect(409);
  await send({ ...input, clientMessageId: noticeId, assetId: noticeId }).expect(
    400,
  );
  await send({ clientMessageId: noticeId, assetId: noticeId }, bob).expect(400);
  await send({ clientMessageId: noticeId, assetId: noticeId }).expect(200);
  expect(fake.messages).toHaveLength(2);
  expect(
    fake.alerts.filter(
      (x) => x.eventId === operationId && x.recipientId === bob,
    ),
  ).toHaveLength(1);
  expect(events).toHaveLength(6);
  expect(events[0]).toMatchObject({
    name: "message.created",
    accountIds: [alice, bob],
  });
  expect(events[1]).toMatchObject({
    name: "notification.created",
    accountIds: [bob],
  });
  expect(events[2]).toMatchObject({
    name: "conversation.unread.changed",
    accountIds: [bob],
    payload: { recipientId: bob, unreadCount: 1 },
  });
});

test("hiding a chat updates only that participant and preserves the first timestamp", async () => {
  const fake = fixture();
  const api = request(appFor(chatRouter(fake, "test")));
  const hide = () =>
    api
      .patch("/conversations/" + chatId + "/hide")
      .set("x-test-account", alice);
  const first = await hide().expect(200);
  await hide()
    .expect(200)
    .expect((res) => expect(res.body.data).toEqual(first.body.data));
  expect(fake.members.has(bob)).toBe(false);
});

test("favorites delta walks the same bounded revision window and rejects another account's cursor", async () => {
  const api = request(appFor(favoritesRouter(fixture(), "test")));
  const put = (data) =>
    api
      .put("/listings/" + product + "/favorite")
      .set("x-test-account", alice)
      .send(data);
  await put({ present: true, operationId, version: 0 }).expect(200);
  await put({ present: false, operationId: chatId, version: 1 }).expect(200);
  const page = await api
    .get("/favorites/changes?limit=1")
    .set("x-test-account", alice)
    .expect(200);
  expect(page.body.data.items.map((r) => r.revision)).toEqual(["1"]);
  expect(page.body.meta.nextCursor).toBeTruthy();
  await put({ present: true, operationId: noticeId, version: 2 }).expect(200);
  const next = () =>
    api
      .get("/favorites/changes")
      .query({ limit: 1, cursor: page.body.meta.nextCursor });
  await next().set("x-test-account", bob).expect(400);
  const last = await next().set("x-test-account", alice).expect(200);
  expect(last.body.data.items.map((r) => r.revision)).toEqual(["2"]);
  expect(last.body.meta.nextCursor).toBeNull();
});

test("persist recipient notice without realtime", async () => {
  const db = fixture();
  const api = request(appFor(chatRouter(db, "test")));
  const inbox = request(appFor(notificationsRouter(db, "test")));
  const count = async () =>
    (
      await inbox
        .get("/notifications/unread-count")
        .set("x-test-account", bob)
        .expect(200)
    ).body.data.unreadCount;
  const before = await count();
  for (let i = 0; i < 2; i++)
    await api
      .post("/conversations/" + chatId + "/messages")
      .set("x-test-account", alice)
      .send({ clientMessageId: operationId, text: "Xin chào" })
      .expect(200);
  expect(await count()).toBe(before + 1);
});

test("FE22.01 transient transaction expiry does not publish a false receipt", async () => {
  const fake = fixture();
  const publish = jest.fn();
  fake.$transaction = async (_work, options) => {
    expect(options).toEqual({timeout:10000,maxWait:2000});
    throw Object.assign(new Error("expiry"),{code:"P2028"});
  };
  await request(appFor(chatRouter(fake, "test", publish)))
    .post("/conversations/"+chatId+"/messages").set("x-test-account",alice)
    .send({clientMessageId:operationId,text:"hello"}).expect(503);
  expect(publish).not.toHaveBeenCalled();
});
