// Run only on empty staging with the runtime login and a fresh backend build.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { serviceQuery } = require("../dist/db/service");
const { expireAccounts } = require("../dist/modules/auth/expiry");
const { purgeMedia } = require("../dist/modules/listings/media");

async function exercise(tx) {
  // Keep every service transaction inside one rollback boundary.
  const db = { $transaction: (work) => work(tx) };
  const run = (role, work) => serviceQuery(db, role, work);
  const email = randomUUID() + "@example.test";
  const id = await run("auth", async (t) => {
    const a = await t.account.create({
      data: { email, publicName: "Fixture", passwordHash: "fixture" },
    });
    const createdAt = new Date();
    await t.accountVerification.create({
      data: {
        accountId: a.id,
        purpose: "EMAIL_VERIFICATION",
        tokenHash: randomUUID(),
        createdAt,
        expiresAt: new Date(+createdAt + 86400000),
      },
    });
    await t.accountVerification.updateMany({
      where: { accountId: a.id },
      data: { revokedAt: new Date() },
    });
    await t.account.update({
      where: { id: a.id },
      data: { verifiedAt: new Date() },
    });
    const s = await t.session.create({
      data: {
        accountId: a.id,
        refreshHash: randomUUID(),
        expiresAt: new Date(Date.now() + 60000),
      },
    });
    const found = await t.session.findFirstOrThrow({
      where: { id: s.id },
      include: { account: true },
    });
    assert.equal(found.account.email, email);
    await t.session.update({
      where: { id: s.id },
      data: { revokedAt: new Date() },
    });
    await t.school.findMany({ take: 1 });
    return a.id;
  });
  console.log("PASS auth and session revocation");
  await run("catalog", async (t) => {
    assert.equal(
      (
        await t.account.findFirstOrThrow({
          where: { id },
          select: { publicName: true },
        })
      ).publicName,
      "Fixture",
    );
    await t.category.findMany({ take: 1 });
    await t.area.findMany({ take: 1 });
    await t.listing.findMany({
      where: { seller: { status: "ACTIVE" } },
      select: { id: true, photos: true },
      take: 1,
    });
    const [r] =
      await t.$queryRaw`SELECT has_column_privilege('"Account"','passwordHash','SELECT') AS secret, has_table_privilege('"Session"','SELECT') AS sessions`;
    assert(!r.secret && !r.sessions);
  });
  console.log("PASS catalog");
  const asset = await run("media", (t) =>
    t.mediaAsset.create({
      data: {
        ownerId: id,
        purpose: "AVATAR",
        providerAssetId: randomUUID(),
        width: 10,
        height: 10,
        sizeBytes: 100,
        status: "READY",
        mimeType: "image/jpeg",
      },
    }),
  );
  await run("auth", (t) =>
    t.account.update({ where: { id }, data: { avatarAssetId: asset.id } }),
  );
  await run("media", async (t) => {
    const row = await t.mediaAsset.findFirstOrThrow({
      where: { id: asset.id },
      include: {
        avatars: { select: { id: true } },
        photos: {
          where: {
            listing: { status: "ACTIVE", seller: { status: "ACTIVE" } },
          },
        },
      },
    });
    assert.equal(row.avatars[0].id, id);
  });
  await purgeMedia(db, {
    remove: async () => assert.fail("unexpected removal"),
  });
  console.log("PASS media references");
  await run("auth", (t) =>
    t.account.update({
      where: { id },
      data: { status: "PENDING_DELETE", deleteAt: new Date(0) },
    }),
  );
  await expireAccounts(db);
  await run("auth", async (t) => {
    assert.equal(
      (await t.account.findUniqueOrThrow({ where: { id } })).status,
      "DELETED",
    );
    assert.equal(await t.session.count({ where: { accountId: id } }), 0);
  });
  console.log("PASS expiry");
  const express = require("express");
  const { authRouter } = require("../dist/modules/auth/controller");
  const { catalogRouter } = require("../dist/modules/catalog/controller");
  let token;
  const mail = async (_, purpose, value) => {
    token = value;
    return "stub";
  };
  const app = express()
    .use(express.json())
    .use(authRouter(db, mail, randomUUID()))
    .use(catalogRouter(db));
  app.use((err, req, res, next) => res.sendStatus(500));
  const api = require("supertest")(app);
  const input = {
    email: randomUUID() + "@example.test",
    password: randomUUID(),
  };
  await api
    .post("/auth/register")
    .send({ ...input, publicName: "Test" })
    .expect(200);
  await api.post("/auth/login").send(input).expect(403);
  await api.post("/auth/verify-email").send({ token }).expect(200);
  const login = await api.post("/auth/login").send(input).expect(200);
  const bearer = "Bearer " + login.body.data.accessToken;
  await api.get("/me").set("Authorization", bearer).expect(200);
  for (const path of ["/categories", "/areas", "/listings", "/schools"])
    await api.get(path).expect(200);
  await api
    .post("/auth/logout")
    .set("Authorization", bearer)
    .send({})
    .expect(200);
  await api.get("/me").set("Authorization", bearer).expect(401);
  console.log(
    "PASS Express registration, verification, login, catalog and logout (mail stub)",
  );
}
module.exports = { exercise };

if (require.main === module) {
  const { PrismaClient } = require("@prisma/client");
  const db = new PrismaClient();
  const rollback = new Error("rollback");
  async function check() {
    assert.equal(process.env.APP_ENV, "staging");
    assert.equal(process.env.SEED_DEMO, "false");
    const [login] = await db.$queryRaw`SELECT current_user AS name`;
    assert.equal(login.name, "vku_app");
    const count = () => serviceQuery(db, "auth", (t) => t.account.count());
    assert.equal(await count(), 0);
    for (const role of ["catalog", "media", "expiry"]) {
      await assert.rejects(
        serviceQuery(
          db,
          role,
          (t) => t.$queryRaw`SELECT "passwordHash" FROM "Account" LIMIT 0`,
        ),
        (e) => e.meta?.code === "42501",
      );
    }
    await assert.rejects(
      serviceQuery(
        db,
        "auth",
        (t) => t.$executeRaw`UPDATE "Account" SET role='ADMIN' WHERE false`,
      ),
      (e) => e.meta?.code === "42501",
    );
    console.log("PASS restricted columns and role changes");
    await assert.rejects(
      db.$transaction(
        async (t) => {
          try {
            await exercise(t);
          } catch (e) {
            console.error(
              "Failed check",
              e.message.match(/expected \d+ .*?got \d+/)?.[0] ??
                e.message.match(
                  /permission denied for (table|column) \w+|SQLSTATE \w+|[A-Z]\d{4}|code: "[0-9A-Z]{5}"|row-level security policy for table "\w+"/,
                )?.[0] ??
                e.stack.match(/\w+\.js:\d+:\d+/)?.[0] ??
                e.code ??
                e.name,
            );
            throw e;
          }
          throw rollback;
        },
        { timeout: 90000 },
      ),
      (e) => e === rollback,
    );
    assert.equal(await count(), 0);
    console.log("PASS rollback");
  }
  check()
    .catch((e) => {
      console.error("Smoke failed", e.code || e.name);
      process.exitCode = 1;
    })
    .finally(() => db.$disconnect());
}
