const { chromium } = require("playwright-core");
const { PrismaClient } = require("@prisma/client");
const url = new URL(process.env.TEST_DATABASE_URL);
if (url.hostname !== "127.0.0.1" || url.pathname !== "/marketplace_test")
  throw Error("Use isolated local test DB only");
const db = new PrismaClient({ datasourceUrl: url.href });
const { createApp } = require("../dist/app"),
  { aiRouter } = require("../dist/modules/ai/controller"),
  { authRouter } = require("../dist/modules/auth/controller"),
  { catalogRouter } = require("../dist/modules/catalog/controller");
const crypto = require("crypto"),
  secret = crypto.randomUUID(),
  token = crypto.randomUUID(),
  origin = "http://127.0.0.1:31672";
process.env.APP_ORIGIN = origin;
let page, server, web, browser, sid;
const accountId = crypto.randomUUID();
(async () => {
  await db.account.create({
    data: {
      id: accountId,
      email: accountId + "@example.test",
      passwordHash: "!disabled-fixture",
      publicName: "Demo",
      verifiedAt: new Date(),
    },
  });
  const s = await db.session.create({
    data: {
      accountId,
      refreshHash: crypto.createHash("sha256").update(token).digest("hex"),
      expiresAt: new Date(Date.now() + 600000),
    },
  });
  sid = s.id;
  const app = createApp(
    {
      info: (r) => {
        if (r.aiTask) console.log(r.aiTask, r.status, r.durationMs);
      },
    },
    {
      auth: authRouter(db, async () => "", secret),
      catalog: catalogRouter(db),
      ai: aiRouter(
        db,
        secret,
        { AI_PROVIDER_DAILY_LIMIT: 1000 },
        async ({ data }) =>
          data.items
            ? { order: data.items.map((i) => i.id), priority: "price" }
            : { keyword: "Giáo trình" },
      ),
    },
  );
  server = app.listen(31671, "127.0.0.1");
  const express = require("express");
  web = express()
    .use(express.static("../frontend/dist"))
    .listen(31672, "127.0.0.1");
  browser = await chromium.launch({ channel: "chrome", headless: true });
  const ctx = await browser.newContext({
    viewport: { width: 412, height: 870 },
  });
  await ctx.addCookies([
    { name: "vku_refresh", value: token, url: origin, httpOnly: true },
  ]);
  page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  page.on("pageerror", (e) => console.log(e.message.slice(0, 150)));
  page.on("response", (r) => {
    if (r.url().includes("/auth/")) console.log("auth", r.status());
  });
  await page.goto(origin);
  const click = async (t) => page.getByText(t, { exact: true }).last().click();
  await click("Tiếp tục với tư cách khách");
  await page
    .locator('input[placeholder="Tìm sản phẩm"]:visible')
    .first()
    .fill("Giáo trình");
  await click("Hiểu câu tìm kiếm bằng AI");
  await click("Áp dụng và sửa bộ lọc");
  await click("Trợ lý mua sắm");
  await page.getByLabel("Câu hỏi cho trợ lý").fill("Tìm giáo trình");
  await click("Gửi câu hỏi");
  await page.getByText("Xem tin và liên hệ", { exact: true }).first().waitFor();
  const choices = page.getByText(/^\+ Giáo trình/);
  await choices.first().click();
  await choices.first().click();
  await click("So sánh 2–3 món");
  await click("So sánh 2 sản phẩm");
  await page
    .getByText(/Chênh lệch giá/)
    .first()
    .waitFor();
  console.log("PASS web assistant and comparison");
})()
  .catch(async (e) => {
    console.log(e.message.slice(0, 950));
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    server?.close();
    web?.close();
    if (sid) {
      await db.aiDailyUsage.deleteMany({ where: { accountId } });
      await db.session.delete({ where: { id: sid } });
    }
    await db.account.deleteMany({ where: { id: accountId } });
    await db.$disconnect();
  });
