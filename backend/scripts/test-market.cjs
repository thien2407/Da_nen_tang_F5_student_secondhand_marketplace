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
const mail = async (email, purpose, token) => {
  sent.push({ email, purpose, token });
  return randomUUID();
};
const app = createApp({ info() {} }, { auth: authRouter(db, mail, secret) });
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
  await post("register", { ...credentials, publicName: "Demo" }).expect(200);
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
  await post("verify-email", { token: verify }).expect(400);
  await post("resend-verification", { email }).expect(200);
  verify = sent.at(-1).token;
  await post("verify-email", { token: verify }).expect(200);
  await post("verify-email", { token: verify }).expect(400);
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
  await post("forgot-password", { email }).expect(200);
  const reset = sent.at(-1).token;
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
  await expireAccounts(db, new Date(Date.parse(removal.deleteAt) - 1));
  assert.equal(
    (await db.account.findUnique({ where: { id: accountId } })).status,
    "PENDING_DELETE",
  );
  await expireAccounts(db, new Date(removal.deleteAt));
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
