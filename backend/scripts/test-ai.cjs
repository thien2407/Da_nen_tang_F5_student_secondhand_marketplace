const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const request = require("supertest");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const { createApp } = require("../dist/app");
const { aiRouter } = require("../dist/modules/ai/controller");
const url = new URL(process.env.TEST_DATABASE_URL);
assert(
  ["localhost", "127.0.0.1"].includes(url.hostname) &&
    url.pathname === "/marketplace_test",
);
const db = new PrismaClient({ datasourceUrl: url.href });
const users = [randomUUID(), randomUUID()];
const secret = randomUUID();
async function test() {
  const tokens = [];
  for (const id of users) {
    await db.account.create({
      data: {
        id,
        email: id + "@example.test",
        passwordHash: "fixture",
        publicName: "fixture",
        verifiedAt: new Date(),
      },
    });
    const session = await db.session.create({
      data: {
        accountId: id,
        refreshHash: randomUUID(),
        expiresAt: new Date(Date.now() + 600000),
      },
    });
    tokens.push(jwt.sign({ sid: session.id, sub: id }, secret));
  }
  let calls = 0;
  const app = createApp(
    { info() {} },
    {
      ai: aiRouter(
        db,
        secret,
        { AI_PROVIDER_DAILY_LIMIT: 23 },
        async ({ data }) => {
          calls++;
          return data.items
            ? { order: data.items.map((i) => i.id), priority: "price" }
            : { keyword: "Giáo trình" };
        },
      ),
    },
  );
  const send = (i, mode = "search") =>
    request(app)
      [mode === "usage" ? "get" : "post"]("/api/v1/ai/" + mode)
      .set("Authorization", "Bearer " + tokens[i])
      .send(mode === "usage" ? undefined : { question: "Giáo trình" });
  const start = performance.now();
  const first = await send(0, "advice");
  assert.equal(first.status, 200, JSON.stringify(first.body));
  assert.ok(first.body.data.items.length);
  assert.equal(calls, 2);
  console.log("First advice ms", Math.round(performance.now() - start));
  const times = [];
  const results = await Promise.all(
    Array.from({ length: 22 }, async () => {
      const t = performance.now();
      const response = await send(0);
      if (response.status === 200) times.push(performance.now() - t);
      return response.status;
    }),
  );
  console.log("Concurrent responses", results);
  assert.equal(results.filter((i) => i === 200).length, 19);
  assert.equal(results.filter((i) => i === 429).length, 3);
  assert.equal((await send(0, "usage")).body.data.remaining, 0);
  assert.equal((await send(1, "usage")).body.data.remaining, 20);
  await send(1).expect(200);
  await send(1, "advice").expect(429);
  await send(1).expect(429);
  assert.equal(calls, 23);
  assert.equal((await send(1, "usage")).body.data.remaining, 18);
  console.log(
    "PASS account isolation, shared cap and second call, warm concurrent P95 ms",
    Math.round(times.sort((a, b) => a - b)[Math.ceil(times.length * 0.95) - 1]),
  );
}
test()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    const accountId = { in: users };
    await db.aiDailyUsage.deleteMany({ where: { accountId } });
    await db.session.deleteMany({ where: { accountId } });
    await db.account.deleteMany({ where: { id: accountId } });
    await db.$disconnect();
  });
