// Run with playwright-core on NODE_PATH and local demo credentials in F10_EMAIL / F10_PASSWORD and F10_SECOND_EMAIL / F10_SECOND_PASSWORD.
// Use an isolated seeded database and Expo Web on 127.0.0.1:3150 (API :3149).
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
async function run() {
  const base = "http://127.0.0.1:3150";
  assert.ok(process.env.F10_EMAIL && process.env.F10_PASSWORD);
  const browser = await chromium.launch({ headless: true, channel: "chrome" });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(7000);
    const button = (name) =>
      page
        .getByRole("button", { name, exact: typeof name === "string" })
        .first();
    const click = async (name) => button(name).click();
    const text = (s) =>
      page
        .getByText(s, { exact: typeof s === "string" })
        .filter({ visible: true })
        .first()
        .waitFor();
    const back = () => page.goBack();
    let search = 0,
      ai = 0,
      price = 191000,
      hidden = false,
      removes = 0;
    const writes = new Map();
    await page.route("**/*", async (route) => {
      const req = route.request(),
        url = new URL(req.url());
      if (![base, "http://127.0.0.1:3149"].includes(url.origin))
        return route.abort();
      if (
        req.method() === "GET" &&
        url.pathname.endsWith("/listings") &&
        url.searchParams.get("q") === "h16empty"
      )
        search++;
      if (req.method() === "POST" && url.pathname.endsWith("/ai/compare")) {
        ai++;
        return route.abort();
      }
      if (
        req.method() === "PUT" &&
        url.pathname.endsWith("/favorite") &&
        !req.postDataJSON().present
      ) {
        const body = req.postDataJSON();
        const first = writes.get(url.pathname);
        if (!first) {
          writes.set(url.pathname, body);
          return route.fulfill({
            status: 503,
            headers: {
              "access-control-allow-origin": base,
              "access-control-allow-credentials": "true",
            },
            json: { code: "UNAVAILABLE" },
          });
        }
        assert.deepEqual(body, first);
        removes++;
      }
      if (
        req.method() === "GET" &&
        /\/listings\/[a-f0-9-]{36}$/.test(url.pathname)
      ) {
        const response = await route.fetch();
        if (response.status() === 200) {
          const json = await response.json();
          if (json.data.title === "Giáo trình 191") {
            if (hidden)
              return route.fulfill({
                response,
                status: 404,
                json: { code: "NOT_FOUND" },
              });
            json.data.priceVnd = price;
            return route.fulfill({ response, json });
          }
        }
        return route.fulfill({ response });
      }
      return route.continue();
    });
    await page.goto(base + "/market");
    await page.getByRole("tab", { name: "Cá nhân" }).click();
    const inputs = page.locator("input:visible");
    await inputs.nth(-2).fill(process.env.F10_EMAIL);
    await inputs.last().fill(process.env.F10_PASSWORD);
    await click("Đăng nhập");
    await button("Trợ lý mua sắm").waitFor();
    await page.reload();
    await button("Trợ lý mua sắm").waitFor();
    await click("Tìm sản phẩm");
    const field = page.getByLabel("Từ khóa tìm kiếm");
    await field.fill("h16empty");
    await field.press("Enter");
    await button("Bỏ bộ lọc và tìm lại").waitFor();
    const before = search;
    const sent = page.waitForRequest(
      (r) =>
        r.method() === "GET" &&
        new URL(r.url()).searchParams.get("q") === "h16empty",
    );
    await click("Bỏ bộ lọc và tìm lại");
    await sent;
    await page.waitForTimeout(500);
    assert.equal(search, before + 1);
    await click("Bộ lọc");
    const filterRequest = page.waitForRequest(
      (r) =>
        r.method() === "GET" &&
        new URL(r.url()).searchParams.get("condition") === "NEW",
    );
    await page.getByRole("radio", { name: "Mới", exact: true }).click();
    await click("Áp dụng");
    await filterRequest;
    await page.waitForTimeout(500);
    const filtered = search;
    await click("Bỏ bộ lọc và tìm lại");
    await page.waitForTimeout(750);
    assert.equal(search, filtered + 1, "fresh results after clearing filters");
    await click("Xem tất cả tin");
    await click("Về trang chủ");
    const open = async (i) => {
      await click(new RegExp("^Giáo trình " + i));
      await text("Hỏi trợ lý về tin này");
    };
    await open(191);
    await click("Thêm vào so sánh");
    await text(/1\/3/);
    await back();
    price = 355000;
    await open(192);
    await click("Thêm vào so sánh");
    await text(/Giáo trình 191 · 355.000/);
    await click("Xem tin · Giáo trình 191");
    await text(/2\/3/);
    await text(/Giáo trình 191 · 355.000/);
    await back();
    await click("Nhận xét thêm bằng AI");
    hidden = true;
    await click("So sánh 2 sản phẩm");
    await text(/Tin không còn khả dụng/);
    assert.equal(ai, 0);
    await click("Chọn lại sản phẩm");
    await text(/Tin không còn khả dụng/);
    await click("Bỏ tin 1");
    await back();
    for (const i of [189, 188]) {
      const tile = button(new RegExp("^Giáo trình " + i)).locator("..");
      const saved = tile.getByRole("button", { name: "♥ Đã lưu" });
      if (!(await saved.count()))
        await tile.getByRole("button", { name: "♡ Lưu tin" }).click();
      await saved.waitFor();
    }
    await page.getByRole("tab", { name: "Yêu thích", exact: true }).click();
    await button(/^bỏ lưu$/i).waitFor();
    await page.context().setOffline(true);
    await page.waitForTimeout(1300);
    for (let i = 0; i < 2; i++) {
      await click(/^bỏ lưu$/i);
      await page
        .getByRole("button", { name: /chờ đồng bộ · bỏ lưu/i })
        .nth(i)
        .waitFor();
    }
    await page
      .getByRole("button", { name: /chờ đồng bộ · bỏ lưu/i })
      .nth(1)
      .waitFor();
    await page.context().setOffline(false);
    await text(/Chưa có tin đã lưu/i);
    assert.equal(removes, 2);
    assert.equal(writes.size, 2);
    await text(/GIÁO TRÌNH 192/i);
    await back();
    await page.getByRole("tab", { name: "Cá nhân" }).click();
    await click("Đăng xuất");
    await click("Xác nhận");
    await text("Đăng nhập");
    assert.ok(
      process.env.F10_SECOND_EMAIL &&
        process.env.F10_SECOND_PASSWORD &&
        process.env.F10_SECOND_EMAIL !== process.env.F10_EMAIL,
    );
    await inputs.nth(-2).fill(process.env.F10_SECOND_EMAIL);
    await inputs.last().fill(process.env.F10_SECOND_PASSWORD);
    await click("Đăng nhập");
    await button("Trợ lý mua sắm").waitFor();
    await open(190);
    assert.equal(
      await page
        .getByText(/Bỏ · Giáo trình 192/)
        .filter({ visible: true })
        .count(),
      0,
    );
    await back();
    await page.getByRole("tab", { name: "Yêu thích", exact: true }).click();
    await text(/GIÁO TRÌNH 190/i);
    assert.equal(
      await page
        .getByText(/GIÁO TRÌNH 192/i)
        .filter({ visible: true })
        .count(),
      0,
    );

    console.log(
      "PASS H16 login refresh, search, comparison, unavailable listing, AI guard and two queued writes",
    );
  } finally {
    await browser.close();
  }
}
run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
