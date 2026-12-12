// Run only on the local test database with the exported Expo web bundle.
const { chromium } = require("playwright-core"),
  express = require("../backend/node_modules/express"),
  { PrismaClient } = require("../backend/node_modules/@prisma/client"),
  assert = require("node:assert/strict"),
  path = require("node:path");
const url = new URL(process.env.TEST_DATABASE_URL);
assert(["127.0.0.1", "localhost"].includes(url.hostname));
const db = new PrismaClient({ datasourceUrl: url.href }),
  origin = "http://127.0.0.1:37820";
process.env.APP_ORIGIN = origin;
const { createApp } = require("../backend/dist/app"),
  { catalogRouter } = require("../backend/dist/modules/catalog/controller"),
  { mediaRouter } = require("../backend/dist/modules/listings/media");
const api = createApp(
    { info() {} },
    {
      catalog: catalogRouter(db),
      media: mediaRouter(db, require("crypto").randomUUID()),
    },
  ),
  site = express(),
  dist = path.resolve("frontend/dist");
site.use(express.static(dist));
site.use((req, res) => res.sendFile(path.join(dist, "index.html")));
async function smoke() {
  const servers = [];
  let browser;
  try {
    for (const [app, port] of [
      [api, 37819],
      [site, 37820],
    ])
      await new Promise((ok, fail) => {
        const server = app.listen(port, "127.0.0.1", (err) =>
          err ? fail() : ok(),
        );
        servers.push(server);
      });
    browser = await chromium.launch({ channel: "chrome", headless: true });
    for (const viewport of [
      { width: 1366, height: 768 },
      { width: 390, height: 844 },
    ]) {
      const page = await browser.newPage({ viewport });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      const start = performance.now();
      await page.goto(origin + "/market");
      await page.getByPlaceholder("Tìm sản phẩm").waitFor({ timeout: 15000 });
      console.log(
        viewport.width,
        "market visible ms",
        Math.round(performance.now() - start),
      );
      const field = page.getByPlaceholder("Tìm sản phẩm");
      await field.fill("Giáo trình 100");
      await page
        .getByText("Giáo trình 100", { exact: true })
        .first()
        .waitFor({ timeout: 10000 });
      await page.reload();
      await field.waitFor();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser?.close();
    for (const s of servers) s.close();
    await db.$disconnect();
  }
}
smoke().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
