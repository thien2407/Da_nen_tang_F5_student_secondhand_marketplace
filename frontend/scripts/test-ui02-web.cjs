// Run against the isolated F10 fixture. No remote requests or persistent browser profile.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const path = require("node:path");
async function run() {
  const b = await chromium.launch({ channel: "chrome", headless: true });
  const base = "http://127.0.0.1:3150",
    api = "http://127.0.0.1:3149";
  const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(5000);
  let block = "",
    requests = [],
    errors = [];
  const pages = [];
  p.on("response", async (response) => {
    const url = new URL(response.url());
    if (
      url.pathname.endsWith("/listings") &&
      response.request().method() === "GET" &&
      response.ok() &&
      !url.searchParams.get("q") &&
      url.searchParams.get("sort") === "newest" &&
      Array.from(url.searchParams.keys()).every((k) =>
        ["cursor", "sort"].includes(k),
      )
    ) {
      try {
        pages.push({
          cursor: url.searchParams.get("cursor"),
          ids: (await response.json()).data.items.map((x) => x.id),
        });
      } catch {
        /* cancelled navigation */
      }
    }
  });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (![api, base].includes(url.origin)) return route.abort();
    if (
      url.pathname.endsWith("/listings") &&
      route.request().method() === "GET"
    ) {
      requests.push(url.searchParams);
      if (
        (block === "first" && !url.searchParams.has("cursor")) ||
        (block === "next" && url.searchParams.has("cursor"))
      )
        return route.abort();
    }
    return route.continue();
  });
  const btn = (name) =>
    p.getByRole("button", { name, exact: typeof name === "string" }).first();
  const click = (name) => btn(name).click();
  const txt = (s) =>
    p
      .getByText(s, { exact: typeof s === "string" })
      .filter({ visible: true })
      .first();
  const snap = async (id) => {
    await p.waitForTimeout(270);
    if (process.env.UI_CAPTURE_DIR)
      await p.screenshot({
        path: path.join(process.env.UI_CAPTURE_DIR, id + ".png"),
      });
    console.log(id);
  };
  const home = async () => {
    await p.goto(base + "/market");
    await btn(/^Giáo trình/).waitFor();
    await p.evaluate(() => document.fonts.ready);
  };
  const radio = (name) => p.getByRole("radio", { name, exact: true }).click();
  const query = async (term) => {
    const input = p.getByLabel("Từ khóa tìm kiếm");
    await input.fill(term);
    await input.press("Enter");
  };
  const list = () => btn(/^Giáo trình/);
  const scroll = async (delta) => {
    await p.mouse.move(150, 565);
    await p.mouse.wheel(0, delta);
    await p.waitForTimeout(420);
  };
  try {
    await home();
    await snap("1683");
    await click("Xem tất cả");
    await btn("Sách mẫu").waitFor();
    await snap("1734");
    await click("Sách mẫu");
    await list().waitFor();
    await snap("1757");
    await click("Tìm sản phẩm");
    await query("Giáo trình");
    await btn("Sửa tìm kiếm").waitFor();
    await list().waitFor();
    await snap("1805");
    await click("Sửa tìm kiếm");
    await click("Xóa từ khóa");
    await btn("Xóa tất cả").waitFor();
    await snap("1790");
    await click("Xóa tất cả");
    await snap("1926");
    await click("Hủy");
    await click("Xóa tất cả");
    await click("Xóa lịch sử");
    await btn("Xóa tất cả").waitFor({ state: "hidden" });
    await query("noSuchProductUi02");
    await btn("Tìm kiếm lại").waitFor();
    await snap("1841");
    await click("Tìm kiếm lại");
    await query("Giáo trình");
    await list().waitFor();
    await click("Bộ lọc");
    await snap("1860");
    const initial = requests.length;
    await radio("Mới");
    await p.getByLabel("Giá tối thiểu").fill("100");
    await p.getByLabel("Giá tối đa").fill("50");
    assert.ok(await btn("Áp dụng").isDisabled());
    await click("Đóng");
    assert.equal(requests.length, initial);
    await click("Bộ lọc");
    assert.equal(await p.getByLabel("Giá tối thiểu").inputValue(), "");
    await click("Chọn khu vực");
    await snap("1941");
    await click(/^(Cổng trường VKU|Khu mẫu)$/);
    await click("Chọn trường học");
    await snap("1958");
    await click(/VKU Demo|Trường Đại học Công nghệ Thông tin và Truyền thông Việt - Hàn/);
    await radio("Còn tốt");
    await p.getByLabel("Giá tối thiểu").fill("1000");
    await click("Áp dụng");
    await list().waitFor();
    await p.waitForTimeout(350);
    const applied = requests.at(-1);
    for (const k of ["area", "school", "condition", "minPrice", "q"])
      assert.ok(applied.has(k), k);
    await click("Sắp xếp sản phẩm");
    await snap("1914");
    await radio("Giá thấp đến cao");
    await click("Áp dụng");
    await list().waitFor();
    await p.waitForTimeout(350);
    assert.equal(requests.at(-1).get("sort"), "price_asc");
    await scroll(690);
    const visible = async () =>
      p
        .getByRole("button", { name: /^Giáo trình/ })
        .evaluateAll((nodes) =>
          nodes
            .map((el) => [
              el.innerText.split("\n")[0],
              el.getBoundingClientRect().top,
            ])
            .filter(([, y]) => y > 60 && y < 500),
        );
    const [first] = await visible();
    assert.ok(first);
    await click(new RegExp("^" + first[0] + "\\b"));
    await p.waitForURL("**/listings/*");
    await p.goBack();
    await btn("Sửa tìm kiếm").waitFor();
    await p.waitForTimeout(600);
    const after = (await visible())[0];
    assert.equal(after?.[0], first[0]);
    assert.ok(Math.abs(after[1] - first[1]) < 5);
    console.log("scroll restored");
    await home();
    await click("Thông báo");
    await snap("1933");
    await click("Để sau");
    await click("Chọn khu vực");
    await click(/^(Cổng trường VKU|Khu mẫu)$/);
    await list().waitFor();
    await click("Về trang chủ");
    block = "first";
    await p.goto(base + "/market");
    await btn("Thử lại").waitFor();
    await snap("1975");
    await click("Đóng");
    block = "";
    await click("Thử lại");
    await list().waitFor();
    block = "next";
    await click("Khám phá ngay");
    await list().waitFor();
    for (let i = 0; i < 10 && !(await btn("Thử tải thêm").count()); i++)
      await scroll(2200);
    await btn("Thử tải thêm").scrollIntoViewIfNeeded();
    await snap("1989");
    block = "";
    const cursor = requests.at(-1).get("cursor");
    assert.ok(cursor);
    await click("Thử tải thêm");
    await btn("Thử tải thêm").waitFor({ state: "hidden" });
    await p.waitForTimeout(550);
    assert.equal(requests.at(-1).get("cursor"), cursor);
    const pageOne = pages.find((x) => !x.cursor),
      pageTwo = pages.find((x) => x.cursor === cursor);
    assert.ok(pageOne && pageTwo);
    const ids = pageOne.ids.concat(pageTwo.ids);
    assert.ok(ids.length >= 30);
    assert.equal(new Set(ids).size, ids.length);
    await p.goto(base + "/market/categories");
    await btn("Sách mẫu").waitFor();
    await click("Quay lại");
    await btn("Khám phá ngay").waitFor();
    await p.goto(base + "/market/search");
    await query("Giáo trình 199");
    await list().waitFor();
    assert.equal(new URL(p.url()).searchParams.get("q"), "Giáo trình 199");
    await p.reload();
    await list().waitFor();
    assert.equal(requests.at(-1).get("q"), "Giáo trình 199");
    await click("Xóa từ khóa");
    await btn("Tìm sản phẩm").waitFor();
    assert.equal(new URL(p.url()).searchParams.has("q"), false);
    await click("Tìm sản phẩm");
    await click("Xóa từ khóa Giáo trình 199");
    await btn("Xóa từ khóa Giáo trình 199").waitFor({ state: "hidden" });
    await click("Sách mẫu");
    await list().waitFor();
    await txt("Sách mẫu").waitFor();
    await click("Bộ lọc");
    await radio("Mới");
    await btn("Đặt lại").click();
    await click("Áp dụng");
    await list().waitFor();
    await home();
    await click("Thông báo");
    await click("Đăng ký");
    await p.waitForURL("**/account/register");
    await p.emulateMedia({ colorScheme: "dark" });
    await home();
    await click("Bộ lọc");
    await snap("dark02");
    await click("Đóng");
    await p.setViewportSize({ width: 320, height: 680 });
    await click("Xem tất cả");
    await snap("small02");
    await click("Quay lại");
    await p.setViewportSize({ width: 1366, height: 900 });
    await click("Khám phá ngay");
    await list().waitFor();
    await snap("wide02");
    assert.deepEqual(errors, []);
    console.log("PASS UI-02");
  } catch (e) {
    console.error((await p.innerText("body")).slice(0, 330), errors);
    await snap("failure");
    throw e;
  } finally {
    await b.close();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
