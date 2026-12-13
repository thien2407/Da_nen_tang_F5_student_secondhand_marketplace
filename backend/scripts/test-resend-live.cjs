// Opt-in only. Sends exactly three logical messages to the approved test mailbox.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { PrismaClient } = require("@prisma/client");
const request = require("supertest");
const { createApp } = require("../dist/app");
const { authRouter } = require("../dist/modules/auth/controller");
const { configuredMail } = require("../dist/infrastructure/gmail");
const url = new URL(process.env.TEST_DATABASE_URL);
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.pathname, "/marketplace_test");
assert.equal(process.env.SEND_TEST_MAIL, "approve-three");
const email = process.env.TEST_MAILBOX;
assert.match(email, /^[^@\s,]+@[^@\s,]+$/);
const db = new PrismaClient({ datasourceUrl: url.href });
const provider = process.env.TEST_MAIL_PROVIDER ?? "resend";
assert.equal(process.env.MAIL_PROVIDER ?? "resend", provider);
const deliver = configuredMail(process.env, "https://localhost");
const tokens = [];
async function mail(to, purpose, token) {
  assert.equal(to, email);
  assert.ok(tokens.length < 3);
  const id = await deliver(to, purpose, token);
  tokens.push(token);
  console.log("accepted", purpose, id.slice(-8));
  return id;
}
const app = createApp({ info() {} }, { auth: authRouter(db, mail, randomUUID()) });
async function post(route, data, status = 200) {
  const result = await request(app).post("/api/v1/auth/" + route).send(data);
  console.log(route, result.status);
  assert.equal(result.status, status);
}
async function check() {
  const password = randomUUID(), newPassword = randomUUID();
  assert.equal(await db.account.count({ where: { email } }), 0);
  await post("register", { email, password, publicName: "QA" });
  await post("login", { email, password }, 403);
  await new Promise(resolve => setTimeout(resolve, 1200));
  await post("resend-verification", { email });
  assert.equal(tokens.length, 2);
  await post("verify-email", { token: tokens[0] }, 400);
  await post("verify-email", { token: tokens[1] });
  await post("login", { email, password });
  await new Promise(resolve => setTimeout(resolve, 1200));
  await post("forgot-password", { email });
  assert.equal(tokens.length, 3);
  await post("reset-password", { token: tokens[2], newPassword });
  await post("reset-password", { token: tokens[2], newPassword }, 400);
  await post("login", { email, password }, 401);
  await post("login", { email, password: newPassword });
  console.log("PASS local API + provider acceptance, inbox not asserted");
}
check().catch(() => {
  console.error("Mail smoke failed");
  process.exitCode = 1;
}).finally(() => db.$disconnect());
