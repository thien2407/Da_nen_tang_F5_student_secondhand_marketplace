const { chromium } = require("playwright-core"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const base = "http://127.0.0.1:3150",
  api = "http://127.0.0.1:3149",
  dir = process.env.UI_CAPTURE_DIR;
async function main() {
  fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: "chrome" }),
    p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(5000);
  const sizes = [
    [320, 568],
    [360, 800],
    [375, 667],
    [390, 844],
    [412, 915],
    [430, 932],
    [667, 375],
    [844, 390],
    [600, 960],
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
  ];
  const sleep = (n) => p.waitForTimeout(n),
    button = (name) =>
      p
        .getByRole("button", { name, exact: true })
        .filter({ visible: true })
        .last(),
    click = (name) => button(name).click(),
    shot = async (n) => {
      await sleep(350);
      await p.screenshot({ path: dir + "/" + n + ".png" });
    },
    wait = (name) => button(name).waitFor(),
    go = async (mode) => {
      await p.goto(base + "/account/" + mode);
      await sleep(460);
    };
  async function matrix(key, control) {
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height });
      await sleep(130);
      const box = await button(control).boundingBox();
      assert(
        box && box.x >= -1 && box.x + box.width <= width + 1,
        key + " " + width,
      );
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if ([320, 667, 768, 1366].includes(width)) await shot(key + "-" + width);
    }
    await p.setViewportSize({ width: 390, height: 844 });
  }
  let blocked = 0;
  try {
    await p.route("**/*", (r) => {
      const q = r.request(),
        url = new URL(q.url());
      if (![base, api].includes(url.origin)) return r.abort();
      if (url.origin === api && url.pathname === "/socket.io/")
        return r.continue();
      if (
        !["GET", "OPTIONS", "HEAD"].includes(q.method()) &&
        !/\/auth\/(login|refresh|logout)$/.test(url.pathname)
      ) {
        console.log(q.method(), url.pathname);
        blocked++;
        return r.abort();
      }
      return r.continue();
    });
    await p.goto(base);
    await wait("Tiếp tục");
    await shot(19);
    await click("Tiếp tục");
    await shot(36);
    await click("Tiếp tục");
    await shot(55);
    await click("Bắt đầu ngay");
    await wait("Đăng nhập");
    await shot(75);
    await p.context().setOffline(true);
    await sleep(700);
    if (await p.getByText(/Đang ngoại tuyến/).count()) await shot(246);
    await p.context().setOffline(false);
    await sleep(500);
    await matrix("login", "Đăng nhập");
    await click("Đăng ký");
    await shot(89);
    await matrix("register", "Tạo tài khoản");
    await p.locator("input:visible").nth(1).fill("dummy-123");
    await click("Tạo tài khoản");
    await p.getByText("Mật khẩu nhập lại chưa khớp.").waitFor();
    await click("Quay lại đăng nhập");
    assert.equal(await p.locator("input:visible").last().inputValue(), "");
    await click("Quên mật khẩu?");
    await shot(107);
    await go("verify");
    await wait("Xác minh email");
    await shot(121);
    await p.route("**/auth/verify-email", (r) =>
      r.request().method() === "POST"
        ? r.fulfill({
            status: 410,
            json: { code: "EXPIRED" },
            headers: {
              "access-control-allow-origin": base,
              "access-control-allow-credentials": "true",
            },
          })
        : r.continue(),
    );
    await p.getByLabel("Mã xác minh", { exact: true }).fill("example");
    await click("Xác minh email");
    await p.getByText(/Liên kết đã hết hạn/).waitFor();
    await shot(250);
    await go("reset");
    await wait("Đặt lại mật khẩu");
    await shot(135);
    await p.route("**/auth/reset-password", (r) =>
      r.request().method() === "POST"
        ? r.fulfill({
            json: { data: {} },
            headers: {
              "access-control-allow-origin": base,
              "access-control-allow-credentials": "true",
            },
          })
        : r.continue(),
    );
    for (const [label, v] of [
      ["Mã khôi phục", "sample"],
      ["Mật khẩu mới", "example123"],
      ["Nhập lại mật khẩu mới", "example123"],
    ])
      await p.getByLabel(label, { exact: true }).fill(v);
    await click("Đặt lại mật khẩu");
    await p.getByText("Đã đặt lại mật khẩu.").waitFor();
    await shot(242);
    await go("login");
    await wait("Đăng nhập");
    await p.locator("input:visible").first().fill(process.env.F10_EMAIL);
    await p.locator("input:visible").last().fill(process.env.F10_PASSWORD);
    await click("Đăng nhập");
    await wait("Trợ lý mua sắm");
    await p.getByRole("tab", { name: "Cá nhân" }).click();
    await wait("Thông tin cá nhân");
    await shot(26480);
    await matrix("profile", "Thông tin cá nhân");
    await click("Thông tin cá nhân");
    await wait("Chỉnh sửa hồ sơ");
    await shot(26996);
    await click("Chỉnh sửa hồ sơ");
    await shot(27167);
    await click(/VKU Demo|Trường Đại học Công nghệ Thông tin và Truyền thông Việt - Hàn/);
    await shot(29321);
    await p.getByLabel("Tìm trường học", { exact: true }).fill("khongcotrung");
    await p.getByText(/Không tìm thấy trường/).waitFor();
    await shot(319);
    await p.keyboard.press("Escape");
    await sleep(300);
    await matrix("edit", "Lưu hồ sơ");
    await click("Đổi ảnh đại diện");
    await shot(27420);
    const [chooser] = await Promise.all([
      p.waitForEvent("filechooser"),
      click("Chọn từ thư viện"),
    ]);
    await chooser.setFiles(dir + "/75.png");
    await wait("Cắt vuông ở giữa");
    await shot(27431);
    await click("Cắt vuông ở giữa");
    await button("Dùng ảnh này").click({ trial: true, timeout: 15000 });
    await shot(27468);
    await click("Đóng");
    await button("Dùng ảnh này").waitFor({ state: "hidden" });
    await sleep(240);
    await p.locator("input:visible").first().fill("Hồ sơ thử nghiệm");
    await click("‹  Quay lại");
    await wait("Hủy");
    await shot(29368);
    await click("Xác nhận");
    await click("Khu vực tìm kiếm");
    await sleep(440);
    await shot(29348);
    await p.keyboard.press("Escape");
    await sleep(320);
    await click("Quay lại");
    await click("Đổi mật khẩu");
    await shot(27525);
    await click("‹  Quay lại");
    await click("Đã xem gần đây");
    await shot(27746);
    await click("‹  Quay lại");
    await click("Cài đặt và trợ giúp");
    await shot(27879);
    await click("Tối");
    await shot(28073);
    await click("Theo thiết bị");
    for (const [label, k] of [
      ["Trợ giúp và hỗ trợ", 28229],
      ["Điều khoản sử dụng", 28380],
      ["Chính sách quyền riêng tư", 28417],
    ]) {
      await click(label);
      await shot(k);
      await click("‹  Quay lại");
      if (!(await button("Trợ giúp và hỗ trợ").count()))
        await click("Cài đặt và trợ giúp");
    }
    await click("‹  Quay lại");
    await click("Yêu cầu xóa tài khoản");
    await shot(28500);
    await click("Hủy yêu cầu xóa");
    await click("Đăng xuất");
    await shot(28460);
    await click("Hủy");
    await click("Thông tin cá nhân");
    await click("Chỉnh sửa hồ sơ");
    await p.route("**/api/v1/me", (r) => {
      if (r.request().method() !== "PATCH") return r.continue();
      assert.deepEqual(Object.keys(r.request().postDataJSON()).sort(), [
        "publicName",
        "schoolId",
      ]);
      return r.fulfill({
        json: { data: {} },
        headers: {
          "access-control-allow-origin": base,
          "access-control-allow-credentials": "true",
        },
      });
    });
    await click("Lưu hồ sơ");
    await p.getByText("Đã cập nhật hồ sơ.").waitFor();
    await shot(244);
    assert.equal(blocked, 0);
    console.log("PASS UI04 4 x 16");
  } catch (e) {
    console.error(
      (await p.locator("body").innerText())
        .replace(/\S+@\S+/g, "***")
        .slice(-260),
    );
    throw e;
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
