const assert = require("node:assert/strict");
const { randomUUID, randomBytes } = require("node:crypto");
const { PrismaClient } = require("@prisma/client");
const request = require("supertest");
const { createApp } = require("../dist/app");
const { authRouter } = require("../dist/modules/auth/controller");
const { expireAccounts } = require("../dist/modules/auth/expiry");
const url = new URL(process.env.TEST_DATABASE_URL);
assert(
  ["localhost", "127.0.0.1"].includes(url.hostname),
  "Only disposable local test databases",
);
const db = new PrismaClient({ datasourceUrl: url.href });
const secret = randomBytes(32).toString("hex");
const sent = [];
let failMail = false;
const mail = async (email, purpose, token) => {
  if (failMail) throw Error("simulated rejection");
  sent.push({ email, purpose, token });
  return randomUUID();
};
const { listingRouter } = require("../dist/modules/listings/controller");
const { mediaRouter } = require("../dist/modules/listings/media");
const app = createApp(
  { info() {} },
  {
    auth: authRouter(db, mail, secret),
    listings: listingRouter(db, secret),
    media: mediaRouter(db, secret),
  },
);
const email = randomUUID() + "@example.test",
  password = randomUUID();
const credentials = { email, password };
function call(method, path, body, token) {
  const r = request(app)[method]("/api/v1" + path);
  if (token) r.set("Authorization", "Bearer " + token);
  return body ? r.send(body) : r;
}
const post = (path, body, token) => call("post", "/auth/" + path, body, token);
async function test() {
  // H10.21.02 rejected delivery must leave no stranded account.
  failMail = true;
  await post("register", { ...credentials, publicName: "Demo" }).expect(500);
  assert.equal(await db.account.count({ where: { email } }), 0);
  failMail = false;
  const fresh = await post("register", { ...credentials, publicName: "Demo" }).expect(200);
  assert.equal(fresh.body.data.pendingVerification, undefined);
  assert.match(fresh.body.data.verificationRef, /^[a-f0-9]{64}$/);
  // H10.21.03 only a matching retry may rotate an unverified link.
  const first = sent.at(-1).token;
  const pending = await post("register", { ...credentials, password: randomUUID(), publicName: "Other" }).expect(200);
  assert.equal(pending.body.data.pendingVerification, true);
  assert.equal(sent.length, 1);
  const retry = await post("register", { ...credentials, publicName: "Other" }).expect(200);
  assert.equal(retry.body.data.pendingVerification, true);
  assert.equal(sent.length, 2);
  assert.notEqual(sent.at(-1).token, first);
  assert.equal((await db.account.findUnique({ where: { email } })).publicName, "Demo");
  assert.equal((await post("verify-email", { token: first }).expect(400)).body.code,"VERIFICATION_REPLACED");
  await post("login", credentials).expect(403);
  let verify = sent.at(-1).token;
  await post("reset-password", {
    token: verify,
    newPassword: randomUUID(),
  }).expect(400);
  const { createHash } = require("node:crypto");
  const where = {
    tokenHash: createHash("sha256").update(verify).digest("hex"),
  };
  const boundary = new Date();
  await db.accountVerification.update({
    where,
    data: { createdAt: new Date(+boundary - 86400000), expiresAt: boundary },
  });
  assert.equal((await post("verify-email", { token: verify }).expect(400)).body.code,"VERIFICATION_EXPIRED");
  const ref = (await post("resend-verification", { email }).expect(200)).body.data.verificationRef;
  assert.match(ref, /^[a-f0-9]{64}$/);
  assert.equal((await post("verify-email", { token: ref }).expect(400)).body.code,"VERIFICATION_INVALID");
  verify = sent.at(-1).token;
  // H16.04.01 Mismatched manual entry cannot consume another account's token.
  const mismatch = await post("verify-email", { token: verify, email: "other-" + randomUUID() + "@example.test" }).expect(400);
  assert.equal(mismatch.body.code, "VERIFICATION_INVALID");
  assert.equal((await db.account.findUnique({where:{email}})).verifiedAt, null);
  // H10.21.04 a failed replacement must not burn a working link.

  failMail = true;
  await post("resend-verification", { email }).expect(200);
  failMail = false;
  assert.equal((await post("verify-email", { token: verify }).expect(200)).body.data.verificationRef, ref);
  assert.equal((await post("verify-email", { token: verify }).expect(400)).body.code,"VERIFICATION_USED");
  const beforeDuplicate = sent.length;
  const repeat = await post("register", { ...credentials, publicName: "Other" }).expect(200);
  assert.deepEqual(repeat.body.data, { accepted: true, alreadyVerified: true });
  const wrong = await post("register", { ...credentials, password: randomUUID(), publicName: "Other" }).expect(200);
  assert.deepEqual(wrong.body.data, repeat.body.data);
  const blocked = await post("register", { email: email.toUpperCase(), password, publicName: "Demo" }).expect(429);
  assert.equal(blocked.body.code, "RATE_LIMITED");
  assert.ok(Number(blocked.headers["retry-after"]) > 0);
  assert.equal(await db.account.count({where:{email}}), 1);
  const limited = request(createApp({info() {}}, {auth: authRouter(db, mail, secret)}));
  for (let n=0; n<30; n++)
    await limited.post("/api/v1/auth/register").send({}).expect(400);
  await limited.post("/api/v1/auth/register").send({}).expect(429);
  console.log("PASS H16.05.04 new, pending, verified both passwords, email and source limits");
  assert.equal(sent.length, beforeDuplicate);
  const { accessToken, refreshToken, accountId } = (
    await post("login", credentials).expect(200)
  ).body.data;
  assert.ok(accessToken && refreshToken);
  const profile = await call("get", "/me", null, accessToken).expect(200);
  assert.equal(profile.body.data.id, accountId);
  assert.equal(profile.body.data.passwordHash, undefined);
  const rotated = (await post("refresh", { refreshToken }).expect(200)).body
    .data;
  await post("refresh", { refreshToken }).expect(401);
  await post("logout", {}, rotated.accessToken).expect(200);
  await call("get", "/me", null, accessToken).expect(401);
  const web = await post("login", credentials)
    .set("X-Platform", "web")
    .expect(200);
  assert.match(web.headers["set-cookie"][0], /HttpOnly/);
  assert.equal(web.body.data.refreshToken, undefined);
  await post("login", { email, password: randomUUID() }).expect(401);
  const recoveryResponse = await post("forgot-password", { email }).expect(200);
  assert.match(recoveryResponse.body.data.recoveryRef, /^[a-f0-9]{64}$/);
  assert.notEqual(recoveryResponse.body.data.recoveryRef, ref);
  failMail = true;
  await post("forgot-password", { email }).expect(200);
  failMail = false;
  const activeReset = await db.accountVerification.findFirst({
    where: { tokenHash: createHash("sha256").update(sent.at(-1).token).digest("hex") },
  });
  assert.equal(activeReset.revokedAt, null);
  const reset = sent.at(-1).token;
  assert.equal(recoveryResponse.body.data.recoveryRef,
    createHash("sha256").update("recovery-ref:" + reset).digest("hex"));
  const limit = new Date();
  await db.accountVerification.update({
    where: { tokenHash: createHash("sha256").update(reset).digest("hex") },
    data: { createdAt: new Date(+limit - 900000), expiresAt: limit },
  });
  await post("reset-password", {
    token: reset,
    newPassword: randomUUID(),
  }).expect(400);
  await call("get", "/me").expect(401);
  await call("get", "/schools").expect(200);
  await call(
    "patch",
    "/me",
    { role: "ADMIN" },
    web.body.data.accessToken,
  ).expect(400);
  await call("get", "/me", null, randomUUID()).expect(401);
  const owner = web.body.data.accessToken;
  const scope = { ownerId: accountId, purpose: "LISTING" };
  const ids = Array.from({ length: 6 }, () => randomUUID());
  await db.mediaAsset.createMany({
    data: ids.map((id) => ({
      ...scope,
      id,
      providerAssetId: randomUUID(),
      mimeType: "image/png",
      sizeBytes: 20,
      width: 2,
      height: 2,
      status: "READY",
    })),
  });
  const category = await db.category.create({ data: { name: randomUUID() } });
  const area = await db.area.create({
    data: { name: randomUUID(), city: "Demo" },
  });
  const listing = {
    title: "Demo",
    description: "Book",
    priceVnd: 1000,
    condition: "GOOD",
    categoryId: category.id,
    area: area.id,
    photoIds: ids.slice(0, 5),
    coverId: ids[0],
  };
  const create = (input, key = randomUUID()) =>
    call("post", "/listings", input, owner).set("Idempotency-Key", key);
  for (const photoIds of [[], ids, [ids[0], ids[0]], [ids[1]]])
    await create({ ...listing, photoIds }).expect(400);
  await call("post", "/media/images", null, owner)
    .field("purpose", "LISTING")
    .attach("file", Buffer.from("bad"), "a.png")
    .expect(400);
  const key = randomUUID();
  const original = (await create(listing, key).expect(201)).body.data;
  const path = "/listings/" + original.id;
  const mine = await call("get", "/me" + path, null, owner).expect(200);
  assert.deepEqual(mine.body.data.photoIds, listing.photoIds);
  const race = await Promise.all(
    ["Updated", "Second"].map((title) =>
      call("patch", path, { version: 1, title }, owner),
    ),
  );
  assert.deepEqual(race.map((x) => x.status).sort(), [200, 409]);
  await call("patch", path, { version: 1, title: "Stale" }, owner).expect(409);
  const latest = await call("get", "/me" + path, null, owner).expect(200);
  assert.equal(
    latest.body.data.title,
    race[0].status === 200 ? "Updated" : "Second",
  );
  const capped = randomUUID() + "@example.test";
  const before = sent.length;
  await post("register", { email: capped, password, publicName: "Rate" }).expect(200);
  for (let n = 0; n < 3; n++)
    await post("resend-verification", { email: capped }).expect(200);
  assert.equal(sent.length - before, 3, "cap per address and purpose");
  const stranger = { ...credentials, email: randomUUID() + "@example.test" };
  await post("register", { ...stranger, publicName: "Other" }).expect(200);
  await post("verify-email", { token: sent.at(-1).token }).expect(200);
  const other = (await post("login", stranger).expect(200)).body.data
    .accessToken;
  await call("patch", path, { version: 2, title: "Other" }, other).expect(403);
  await call("get", "/me" + path, null, other).expect(403);
  await call("delete", path + "?version=2", null, other).expect(403);
  await call("post", "/listings", listing, other)
    .set("Idempotency-Key", randomUUID())
    .expect(403);
  assert.equal(
    (await create(listing, key).expect(201)).body.data.id,
    original.id,
  );
  await create({ ...listing, title: "Different" }, key).expect(409);
  const parallel = randomUUID();
  const pair = await Promise.all([
    create(listing, parallel).expect(201),
    create(listing, parallel).expect(201),
  ]);
  assert.equal(pair[0].body.data.id, pair[1].body.data.id);
  assert.equal(await db.listing.count({ where: { sellerId: accountId } }), 2);
  let version = 2;
  for (const status of ["HIDDEN", "ACTIVE", "SOLD", "ACTIVE"]) {
    const result = await call(
      "patch",
      path + "/status",
      { version, status },
      owner,
    ).expect(200);
    assert.equal(result.body.data.version, ++version);
    assert.equal(result.body.data.status, status);
  }
  await call("delete", path + "?version=" + version, null, owner).expect(200);
  await call("get", "/me" + path, null, owner).expect(404);
  console.log("PASS listing lifecycle, isolation and concurrent retries");
  // listings
  await call(
    "post",
    "/me/deletion",
    { password },
    web.body.data.accessToken,
  ).expect(200);
  await post("login", credentials).expect(403);
  await post("restore-account", credentials).expect(200);
  const login = (await post("login", credentials).expect(200)).body.data;
  const removal = (
    await call("post", "/me/deletion", { password }, login.accessToken).expect(
      200,
    )
  ).body.data;
  // A fast application clock must not bypass the database's expiry policy.
  await expireAccounts(db, new Date(removal.deleteAt));
  assert.equal(
    (await db.account.findUnique({ where: { id: accountId } })).status,
    "PENDING_DELETE",
  );
  // Move only this fixture into the past, relative to PostgreSQL's clock.
  const [due] = await db.$queryRaw`
    UPDATE "Account" SET "deleteAt" = now() - interval '1 second'
    WHERE id = ${accountId}::uuid AND status = 'PENDING_DELETE'
    RETURNING "deleteAt"`;
  await expireAccounts(db, new Date(due.deleteAt.getTime() - 1));
  assert.equal(
    (await db.account.findUnique({ where: { id: accountId } })).status,
    "PENDING_DELETE",
  );
  await expireAccounts(db, due.deleteAt);
  assert.equal(
    (await db.account.findUnique({ where: { id: accountId } })).status,
    "DELETED",
  );
  await post("restore-account", credentials).expect(401);
  console.log("PASS authentication integration");
}
test()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
