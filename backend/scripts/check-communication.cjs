// Disposable loopback database only. No provider calls.
const { PrismaClient } = require("@prisma/client");
const { randomUUID: uuid, randomBytes } = require("node:crypto");
const { once } = require("node:events");
const jwt = require("jsonwebtoken"),
  request = require("supertest"),
  assert = require("node:assert/strict");
const { createApp } = require("../dist/app"),
  { communication } = require("../dist/communication"),
  { realtime } = require("../dist/realtime");
const { mediaRouter } = require("../dist/modules/listings/media");
const { io } = require("socket.io-client");
const url = new URL(process.env.TEST_DATABASE_URL);
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.pathname, "/marketplace_test");
assert.equal(url.href, process.env.DATABASE_URL);
const db = new PrismaClient({ datasourceUrl: url.href, log: ["error"] }),
  secret = uuid();
async function main(runtime) {
  async function user() {
    const id = uuid();
    await db.account.create({
      data: {
        id,
        email: id + "@example.test",
        publicName: "Test",
        passwordHash: uuid(),
        verifiedAt: new Date(),
      },
    });
    const s = await db.session.create({
      data: {
        accountId: id,
        refreshHash: uuid(),
        expiresAt: new Date(Date.now() + 3600000),
      },
    });
    return { id, token: jwt.sign({ sid: s.id }, secret, { subject: id }) };
  }
  const [a, b, c] = await Promise.all([user(), user(), user()]);
  const asset = async (ownerId, purpose) =>
    (
      await db.mediaAsset.create({
        data: {
          ownerId,
          purpose,
          status: "READY",
          providerAssetId: uuid(),
          mimeType: "image/png",
          sizeBytes: 1,
          width: 1,
          height: 1,
        },
      })
    ).id;
  const area = await db.area.create({ data: { name: uuid(), city: "Test" } });
  const category = await db.category.create({ data: { name: uuid() } });
  const { id: listingId } = await db.listing.create({
    data: {
      sellerId: b.id,
      title: uuid(),
      description: "Test",
      condition: "GOOD",
      areaId: area.id,
      categoryId: category.id,
      priceVnd: 1000,
      status: "ACTIVE",
      photos: {
        create: {
          assetId: await asset(b.id, "LISTING"),
          isCover: true,
          position: 0,
        },
      },
    },
  });
  // Exercise a slow local transaction without delaying unrelated requests.
  const transaction = runtime.$transaction.bind(runtime);
  let delayed = false;
  runtime.$transaction = (work, options) => {
    if (delayed || options?.timeout !== 10000) return transaction(work, options);
    delayed = true;
    return transaction(async tx => {
      await tx.$executeRaw`SELECT pg_sleep(5.1)`;
      return work(tx);
    }, options);
  };
  const live = realtime(runtime, secret, "http://localhost");
  const app = createApp(require("../dist/infrastructure/logger").logger, {
    ...communication(runtime, secret, live.publish),
    media: mediaRouter(runtime, secret, {
      read: () => "data:image/png;base64,AA==",
    }),
  });
  const server = app.listen(0, "127.0.0.1");
  live.io.attach(server);
  await once(server, "listening");
  const client = io("http://127.0.0.1:" + server.address().port, {
    auth: { token: b.token },
    reconnection: false,
  });
  async function call(who, path, method = "get", body, status = 200) {
    const result = await request(server)
      [method]("/api/v1" + path)
      .set("Authorization", "Bearer " + who.token)
      .send(body);
    assert.equal(
      result.status,
      status,
      path + " " + JSON.stringify(result.body),
    );
    return result.body.data;
  }
  try {
    await once(client, "connect", { signal: AbortSignal.timeout(5000) });
    const fav = "/listings/" + listingId + "/favorite";
    const set = { present: true, version: 0, operationId: uuid(), deviceId:uuid().replaceAll("-",""),sequence:23 };
    const f = await call(a, fav, "put", set);
    assert.deepEqual(await call(a, fav, "put", set), f);
    const stored=await db.operation.findFirstOrThrow({where:{accountId:a.id,operationId:set.operationId}});
    assert.equal(stored.deviceId,set.deviceId);assert.equal(stored.sequence,23n);
    await request(server).put("/api/v1"+fav).set("Authorization","Bearer "+a.token).send({...set,sequence:undefined}).expect(400);
    await request(server).put("/api/v1"+fav).set("Authorization","Bearer "+a.token).send({...set,operationId:uuid(),version:f.version}).expect(409);
    assert.equal(
      (await call(a, "/favorites")).items[0].snapshot.priceVnd,
      1000,
    );
    assert.equal((await call(c, "/favorites")).items.length, 0);
    await call(a, fav, "put", {
      operationId: uuid(),
      present: false,
      version: f.version,
    });
    assert.equal(
      (await call(a, "/favorites/changes?afterRevision=0")).items.at(-1)
        .present,
      false,
    );
    const checkViewed = async (sold=false) => {
      const res = await request(server)
        .get("/api/v1/favorites?viewed=" + listingId)
        .set("Authorization", "Bearer " + c.token)
        .expect(200);
      assert.deepEqual(res.body.meta.soldViewed,sold?[listingId]:[]);
      return res.body.meta.unavailableViewed;
    };
    assert.deepEqual(await checkViewed(), []);
    const open = () => call(a, "/conversations", "post", { listingId });
    const { conversationId: id } = await open(),
      chat = "/conversations/" + id;
    const events = [];
    client.on("message.created", (e) => events.push(e));
    const msg = { clientMessageId: uuid(), text: "Hello" };
    const [sent, concurrent] = await Promise.all([
      call(a, chat + "/messages", "post", msg),
      call(a, chat + "/messages", "post", msg),
    ]);
    assert.deepEqual(sent, concurrent);
    assert.equal(await db.message.count({where:{senderId:a.id,clientMessageId:msg.clientMessageId}}),1);
    assert.equal(await db.notification.count({where:{eventId:sent.messageId,recipientId:b.id}}),1);
    await call(a, chat + "/messages","post",{...msg,text:"changed"},409);
    assert.equal(delayed, true);
    assert.deepEqual(await call(a, chat + "/messages", "post", msg), sent);
    await call(b, chat + "/read", "patch", { messageId: sent.messageId });
    await call(a, chat + "/hide", "patch", {});
    assert.equal((await open()).conversationId, id);
    assert.equal((await call(a, "/conversations")).items[0].conversationId, id);
    await call(c, chat + "/messages", "get", undefined, 404);
    const summary = (await call(b, "/conversations")).items[0];
    assert.equal(summary.preview, msg.text);
    assert.equal(summary.context.name, "Test");
    assert.equal(summary.context.price, "1000");
    assert.equal(summary.context.buying, false);
    assert.ok(summary.context.coverId);
    assert.equal((await call(c, "/conversations")).items.length, 0);
    const image = await asset(a.id, "CHAT");
    await call(a, chat + "/messages", "post", {
      clientMessageId: uuid(),
      assetId: image,
    });
    assert.equal(
      (await call(b, "/conversations")).items[0].preview,
      "Ảnh đính kèm",
    );
    await call(b, "/media/images/" + image);
    await call(c, "/media/images/" + image, "get", undefined, 403);
    const receipts = [];
    client.on("notification.read.changed", (e) => receipts.push(e.unreadCount));
    const inbox = await call(b, "/notifications");
    assert.equal(inbox.items.length, 2);
    await call(
      b,
      "/notifications/" + inbox.items[0].notificationId + "/read",
      "patch",
    );
    await call(b, "/notifications/read-all", "patch");
    assert.equal((await call(b, "/notifications/unread-count")).unreadCount, 0);
    assert.deepEqual(receipts, [1, 0]);
    const device = await call(b, "/devices", "post", {
      installationId: randomBytes(32).toString("hex"),
      expoPushToken: "ExpoPushToken[test]",
      platform: "ANDROID",
    });
    process.env.EXPO_PUSH_ENABLED = "true";
    assert.equal(events.length, 2);
    await call(b, chat + "/hide", "patch", {});
    assert.equal((await call(b, "/conversations")).items.length, 0);
    assert.equal((await call(a, "/conversations")).items.length, 1);
    await call(a, chat + "/messages", "post", {
      clientMessageId: uuid(),
      text: "reopen",
    });
    assert.equal((await call(b, "/conversations")).items[0].conversationId, id);
    assert.equal((await call(b, chat + "/messages")).items.length, 3);
    delete process.env.EXPO_PUSH_ENABLED;
    const { processPush } = require("../dist/push");
    const where = { deviceId: device.deviceId };
    const job = () => db.pushOutbox.findFirstOrThrow({ where });
    const due = () =>
      db.pushOutbox.updateMany({ where, data: { dueAt: new Date(0) } });
    assert.equal((await job()).status, "PENDING");
    await processPush(runtime, async () => {
      throw Error("offline");
    });
    assert.equal((await job()).status, "RETRY_WAIT");
    await due();
    let sentCount = 0;
    const fake = async (path) => {
      if (path === "send") {
        sentCount++;
        return { status: "ok", id: "ticket" };
      }
      return { ticket: { status: "ok" } };
    };
    await Promise.all([processPush(runtime, fake), processPush(runtime, fake)]);
    assert.equal((await job()).status, "ACCEPTED");
    assert.equal(sentCount, 1);
    await due();
    await processPush(runtime, fake);
    assert.equal((await job()).status, "DELIVERED");
    assert.equal(sentCount, 1);
    await call(b, "/devices/" + device.deviceId, "delete");
    // H13.39 automatic expiry uses the same committed notification as the admin route.
    const { expireRestrictions } = require("../dist/modules/moderation/restrictions");
    const onModeration = require("../dist/moderationEvents").moderationEvents(runtime,live.publish);
    const restored=[];
    client.on("notification.created", e=>restored.push(e));
    await db.restriction.create({data:{accountId:b.id,violationType:"test",severity:"low",reason:"local",endsAt:new Date(Date.now()+1000)}});
    const deadline=new Date(Date.now()+2500);
    const received=once(client,"notification.created",{signal:AbortSignal.timeout(5000)});
    await expireRestrictions(db,onModeration,deadline);
    await received;
    await expireRestrictions(db,onModeration,deadline);
    const notices=(await call(b,"/notifications")).items.filter(x=>x.type==="USER_RESTORED");
    assert.equal(notices.length,1);
    assert.equal(restored.length,1);
    assert.equal(restored[0].eventId,notices[0].eventId);
    const saved = await call(a, fav, "put", {
      operationId: uuid(),
      present: true,
      version: f.version + 1,
    });
    for (const status of ["SOLD", "HIDDEN", "DELETED"]) {
      await db.listing.update({ where: { id: listingId }, data: { status } });
      const [row] = (await call(a, "/favorites")).items;
      assert.equal(
        row.availability,
        status === "HIDDEN" ? "UNAVAILABLE" : status,
      );
      assert.deepEqual(await checkViewed(status==="SOLD"), [listingId]);
      assert.equal(row.snapshot, null);
      assert.equal(row.revision, saved.revision);
      assert.equal((await call(c, "/favorites")).items.length, 0);
    }
    console.log(
      "PASS PostgreSQL + authenticated REST, media ACL and Socket.IO",
    );
  } finally {
    client.disconnect();
    live.io.close();
    server.close();
  }
}
async function verifyRuntime() {
  const role = "tv2_" + randomBytes(8).toString("hex");
  const password = randomBytes(32).toString("hex");
  await db.$executeRawUnsafe(
    "CREATE ROLE " + role + " LOGIN NOINHERIT PASSWORD '" + password + "'",
  );
  try {
    await db.$executeRawUnsafe(
      "GRANT vku_auth,vku_communication,vku_devices,vku_media TO " +
        role +
        " WITH INHERIT FALSE, SET TRUE",
    );
    const target = new URL(url);
    target.username = role;
    target.password = password;
    const runtime = new PrismaClient({
      datasourceUrl: target.href,
      log: ["error"],
    });
    try {
      await main(runtime);
    } finally {
      await runtime.$disconnect();
    }
  } finally {
    await db.$executeRawUnsafe("DROP ROLE " + role);
  }
}
verifyRuntime()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
