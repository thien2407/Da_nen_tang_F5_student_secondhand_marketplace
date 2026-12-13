// Expo Web local + isolated F10 fixture only. Set UI_CAPTURE_DIR to keep screenshots.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
async function run() {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(6000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const shot = async (name) => {
      await p.waitForTimeout(350);
      if (process.env.UI_CAPTURE_DIR)
        await p.screenshot({
          path: require("node:path").join(
            process.env.UI_CAPTURE_DIR,
            name + ".png",
          ),
        });
    };
    const button = (name) =>
      p.getByRole("button", { name, exact: typeof name === "string" }).first();
    await p.goto("http://127.0.0.1:3150/market");
    await button(/^Giáo trình/).waitFor();
    await p.evaluate(() => document.fonts.ready);
    for (const width of [320, 360, 390, 430, 768, 1366, 390]) {
      await p.setViewportSize({ width, height: 844 });
      await p.waitForTimeout(300);
      assert.equal(await p.getByRole("tab").count(), 5);
      assert.ok(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            Array.from(document.querySelectorAll("[role=tab]")).every(
              (e) => e.getBoundingClientRect().right <= innerWidth + 1,
            ),
        ),
      );
      await shot("w" + width);
    }
    await p.emulateMedia({ colorScheme: "dark" });
    await shot("dark");
    await p.emulateMedia({ colorScheme: "light" });
    await button("Bộ lọc").click();
    await p.getByRole("radio", { name: "Mới", exact: true }).waitFor();
    await shot("filters");
    await button("Đóng").click();
    const req = p.waitForRequest((r) =>
      new URL(r.url()).searchParams.has("categoryId"),
    );
    await button("Điện tử").click();
    await req;
    await shot("category");
    await button("Về trang chủ").click();
    await button("Khám phá ngay").click();
    await button("Về trang chủ").waitFor();
    await shot("results");
    await button("Về trang chủ").click();
    await p.context().setOffline(true);
    await p
      .getByText(/Đang ngoại tuyến/)
      .first()
      .waitFor();
    await shot("offline");
    await p.context().setOffline(false);
    await p
      .getByText(/Đang ngoại tuyến/)
      .first()
      .waitFor({ state: "hidden" });
    const tab = (name) =>
      p.getByRole("tab", { name, exact: true }).first().click();
    for (const name of ["Tin nhắn", "Đăng bán", "Yêu thích"]) {
      await tab(name);
      await button("Đăng nhập").waitFor();
      await button("Để sau").click();
      await button("Khám phá ngay").waitFor();
    }
    if (process.env.F10_EMAIL && process.env.F10_PASSWORD) {
      await tab("Cá nhân");
      const fields = p.locator("input:visible");
      await fields.nth(-2).fill(process.env.F10_EMAIL);
      await fields.last().fill(process.env.F10_PASSWORD);
      await button("Đăng nhập").click();
      await button("Trợ lý mua sắm").waitFor();
      await shot("signed");
      for (const name of ["Tin nhắn", "Đăng bán", "Yêu thích", "Cá nhân"]) {
        await tab(name);
        await p
          .getByRole("tab", { name, exact: true, selected: true })
          .first()
          .waitFor();
        await tab("Trang chủ");
        await button("Trợ lý mua sắm").waitFor();
      }
    }
    assert.deepEqual(errors, []);
    console.log("PASS B01");
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
