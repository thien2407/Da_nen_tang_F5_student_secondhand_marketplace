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
  const tx = {
    $executeRaw: async () => {},
    $queryRaw: async () => {},
    favorite: {
      findMany: async ({ where, take }) =>
        [...favorites.values()]
          .filter(
            (row) =>
              row.accountId === where.accountId &&
              (where.present === undefined || row.present === where.present) &&
              (!where.revision?.gt || row.revision > where.revision.gt),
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
    },
    account: { findUnique: async () => ({ status: "ACTIVE" }) },
    restriction: { findFirst: async () => null },
    message: {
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
  return { $transaction: async (work) => work(tx) };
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
