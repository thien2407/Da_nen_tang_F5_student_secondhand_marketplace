const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const base = "http://127.0.0.1:3150",
  api = "http://127.0.0.1:3149",
  dir = process.env.UI_CAPTURE_DIR;
async function main() {
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ headless: true, channel: "chrome" }),
    p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(5500);
  let mode = "",
    writes = 0,
    resolve;
  const gate = new Promise((r) => (resolve = r));
  const sleep = (ms) => p.waitForTimeout(ms),
    btn = (name) =>
      p
        .getByRole("button", { name, exact: true })
        .filter({ visible: true })
        .last(),
    click = (name) => btn(name).click(),
    see = (t) =>
      p
        .getByText(t, { exact: true })
        .filter({ visible: true })
        .last()
        .waitFor(),
    shot = async (k) => {
      await sleep(350);
      await p.screenshot({ path: dir + "/" + k + ".png" });
    };
  try {
    const items = (await (await p.request.get(api + "/api/v1/listings")).json())
        .data.items,
      url = base + "/listings/" + items[0].id;
    await p.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        value: async () => {
          throw new DOMException("cancel", "AbortError");
        },
      });
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async () => {
            throw Error();
          },
        },
      });
    });
    await p.route("**/*", async (r) => {
      const q = r.request(),
        u = new URL(q.url());
      if (![api, base].includes(u.origin)) return r.abort();
      if (q.method() === "POST" && u.pathname.endsWith("/reports")) {
        writes++;
        await gate;
        return r.fulfill({
          headers: {
            "access-control-allow-origin": base,
            "access-control-allow-credentials": "true",
          },
          json: { data: { id: items[2].id } },
        });
      }
      if (
        q.method() === "GET" &&
        u.origin === api &&
        u.pathname.endsWith("/listings/" + items[0].id)
      ) {
        let response = await r.fetch();
        if (mode)
          return r.fulfill({ response, status: 404, json: { code: mode } });
        const json = await response.json();
        json.data.photoIds = items.slice(0, 4).map((x) => x.coverId);
        return r.fulfill({ response, json });
      }
      return r.continue();
    });
    await p.goto(url);
    await see(items[0].title);
    await btn("Xem ảnh lớn").waitFor();
    const sizes = [
      [390, 844],
      [320, 568],
      [360, 800],
      [375, 667],
      [412, 915],
      [430, 932],
      [844, 390],
      [768, 1024],
      [820, 1180],
      [1024, 768],
      [1366, 768],
      [1440, 900],
      [1920, 1080],
    ];
    async function checkMore(k) {
      for (const [width, height] of sizes) {
        await p.setViewportSize({ width, height });
        await sleep(150);
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        if ([320, 844, 1366].includes(width)) await shot(k + "-" + width);
      }
      await p.setViewportSize({ width: 390, height: 844 });
    }
    for (let [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await sleep(120);
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      let box = await btn("Nhắn tin cho người bán").boundingBox();
      assert(box && box.x >= 0 && box.x + box.width <= width + 1);
      await shot(width === 390 ? 2172 : width);
    }
    console.log("13 sizes");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.emulateMedia({ colorScheme: "dark" });
    await shot("dark");
    await p.emulateMedia({ colorScheme: "light" });
    await click("Ảnh 2");
    await click("Xem ảnh lớn");
    await see("Đóng ảnh");
    await p.keyboard.press("ArrowRight");
    await shot(2192);
    await see("3/4");
    await click("Phóng to");
    await click("Thu nhỏ");
    await click("Đóng ảnh");
    await click("Chia sẻ tin");
    await see("Chia sẻ sản phẩm");
    await shot(2351);
    await click("Chia sẻ");
    await see("Đã hủy chia sẻ");
    await click("Sao chép liên kết");
    await see("Không thể thực hiện. Thử lại hoặc sao chép thủ công.");
    await shot(2426);
    await p.reload();
    await click("Nhắn tin cho người bán");
    await see("Để sau");
    await shot(2411);
    await click("Để sau");
    await click("Tùy chọn tin");
    await see("Báo cáo vi phạm");
    await shot(2336);
    await click("Đóng tùy chọn");
    await p.getByText("Người bán · Người bán", { exact: true }).last().click();
    await see("Tin đang bán");
    await shot(2209);
    await checkMore("seller");
    await click("Tùy chọn người bán");
    await shot(2368);
    for (let [state, k, t] of [
      ["LISTING_SOLD", 2300, "Tin đã bán."],
      ["NOT_FOUND", 2320, "Tin không còn khả dụng."],
    ]) {
      mode = state;
      await p.goto(url);
      await see(t);
      assert.equal(await btn("Nhắn tin cho người bán").count(), 0);
      await shot(k);
    }
    mode = "";
    await p.goto(base + "/market");
    await p.getByRole("tab", { name: "Cá nhân" }).click();
    const inputs = p.locator("input:visible");
    await inputs.nth(-2).fill(process.env.F10_SECOND_EMAIL);
    await inputs.last().fill(process.env.F10_SECOND_PASSWORD);
    await click("Đăng nhập");
    await btn("Trợ lý mua sắm").waitFor();
    await p.goto(url);
    await click("Tùy chọn tin");
    await p.getByText("Báo cáo vi phạm", { exact: true }).last().click();
    await see("Sản phẩm bị cấm");
    await shot(2242);
    await checkMore("report");
    await p.getByText("Sản phẩm bị cấm", { exact: true }).click();
    await click("Chọn ảnh");
    await see("Chọn tệp");
    await shot(2381);
    await p.keyboard.press("Escape");
    await click("Gửi báo cáo");
    await see("Đang gửi báo cáo");
    await shot(2478);
    resolve();
    await see("Đã gửi báo cáo");
    await shot(2403);
    assert.equal(writes, 1);
    console.log("PASS UI03");
  } catch (e) {
    console.log((await p.locator("body").innerText()).slice(-360));
    throw e;
  } finally {
    resolve();
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
