const fs = require("fs"),
  pw = require("playwright-core"),
  path = require("path"),
  out = path.resolve(process.env.UI_CAPTURE_DIR) + path.sep,
  web = path.resolve(process.env.UI_WEB_DIR),
  product = require("node:child_process").execFileSync("git", [
    "show",
    "8c03a1e:backend/uploads/demo-headphones.jpg",
  ]),
  site = "http://127.0.0.1:3255",
  id = "b11da9f1-79ba-453d-8417-ccae3a3dfe60",
  cat = { id, name: "Đồ điện tử" },
  area = { id, name: "Khu K • VKU" },
  items = ["ACTIVE", "HIDDEN", "SOLD", "REMOVED"].map((status, i) => ({
    title: [
      "Tai nghe Bluetooth JBL",
      "Tai nghe dự phòng",
      "Laptop học tập",
      "Sách Giải tích",
    ][i],
    description: "Còn hoạt động tốt, giao trực tiếp tại trường.",
    id: id.slice(0, -1) + i,
    photoIds: [id],
    coverId: id,
    priceVnd: 250000 + i * 50000,
    status,
    version: 1,
    condition: "GOOD",
    area: id,
    categoryId: id,
  }));
fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await pw.chromium.launch({ channel: "chrome", headless: true });
  try {
    const p = await b.newPage({ viewport: { width: 390, height: 844 } });
    p.setDefaultTimeout(3200);
    let errors = [],
      posts = [],
      fail = false;
    p.on("pageerror", (e) => errors.push(e.message));
    const removed = [];
    await p.route("**/*", async (r) => {
      let u = new URL(r.request().url()),
        a = u.pathname.slice(7);
      if (u.pathname.includes("socket.io") || u.origin !== site)
        return r.abort();
      if (!u.pathname.startsWith("/api/v1/"))
        return r.fulfill({
          path: web + (u.pathname.includes(".") ? u.pathname : "/index.html"),
        });
      if (a.startsWith("/media/images/") && r.request().method() === "DELETE") {
        removed.push(a);
        return r.fulfill({ status: 204 });
      }
      if (a.startsWith("/media/images/"))
        return r.fulfill({ contentType: "image/jpeg", body: product });
      if (a === "/listings" && r.request().method() === "POST") {
        posts.push(r.request().headers()["idempotency-key"]);
        if (fail) {
          await new Promise((resolve) => setTimeout(resolve, 1050));
          return r.abort();
        }
      }
      if (a === "/conversations") {
        if (r.request().method() !== "GET")
          throw Error("Unexpected conversation write");
        return r.fulfill({
          json: {
            data: {
              items: [0, 1].map((i) => ({
                conversationId: id.slice(0, -1) + (i + 5),
                listingId: items[i].id,
                otherAccountId: id,
                listingStatus: "ACTIVE",
                canSend: true,
                unreadCount: 1,
                preview: i ? "Khác tin" : "Sản phẩm còn không?",
              })),
            },
            meta: { nextCursor: null },
          },
        });
      }
      if (a.startsWith("/listings/") && r.request().method() !== "GET") {
        const row = items.find((x) => x.id === a.split("/")[2]);
        if (r.request().method() === "DELETE") row.status = "DELETED";
        else Object.assign(row, r.request().postDataJSON());
        row.version++;
      }
      return r.fulfill({
        json: {
          data:
            a === "/auth/refresh"
              ? { accountId: id, accessToken: "fixture", sessionId: id }
              : {
                  id,
                  assetId: id,
                  items:
                    a === "/categories"
                      ? [cat]
                      : a === "/areas"
                        ? [area]
                        : a === "/me/listings"
                          ? items
                          : [],
                },
          meta: { nextCursor: null },
        },
      });
    });
    const click = (name) =>
        p.getByRole("button", { name, exact: true }).last().click(),
      pause = () => p.waitForTimeout(135),
      snap = async (n) => {
        await p.waitForTimeout(
          n.includes("-") && /\d{3,}$/.test(n) ? 135 : 360,
        );
        await p.screenshot({ path: out + n + ".png" });
      };
    await p.goto(site + "/sell");
    await p.waitForTimeout(900);
    const dims = [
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
    async function matrix(n) {
      for (const [width, height] of dims) {
        await p.setViewportSize({ width, height });
        await snap(n + "-" + width);
        if (
          await p.evaluate(
            () =>
              document.body.scrollWidth > innerWidth + 1 ||
              Array.from(document.querySelectorAll("[role=button]")).some(
                (x) => x.getBoundingClientRect().right > innerWidth + 2,
              ),
          )
        )
          errors.push(n + width);
      }
      await p.setViewportSize({ width: 390, height: 844 });
    }
    await snap("D01");
    await matrix("D01");
    await click("+ Thêm ảnh");
    await snap("D02");
    const chooser = p.waitForEvent("filechooser");
    await click("Chọn từ thư viện");
    await (
      await chooser
    ).setFiles({ name: "demo.jpg", mimeType: "image/jpeg", buffer: product });
    await p.waitForTimeout(600);
    await snap("D03");
    await click("Bỏ ảnh");
    await snap("D-O07");
    await click("Đóng cửa sổ");
    await pause();
    await click("Tin của tôi");
    await snap("D-O08");
    await click("Tiếp tục chỉnh sửa");
    await pause();
    for (const [key, val] of [
      ["Tên sản phẩm", items[0].title],
      ["Giá (VNĐ)", "250000"],
      ["Mô tả", items[0].description],
    ])
      await p.getByLabel(key, { exact: true }).fill(val);
    for (const [key, val, n] of [
      ["Chọn danh mục ›", cat.name, "D06"],
      ["Còn tốt ›", null, "D07"],
      ["Chọn khu vực giao dịch ›", area.name, "D-O04"],
    ]) {
      await click(key);
      await snap(n);
      if (val) await click(val);
      await click("Xác nhận");
      await pause();
    }
    await click("Xem trước");
    await snap("D08");
    await matrix("D08");
    await click("Đăng tin");
    await snap("D-O11");
    fail = true;
    await click("Xác nhận");
    await snap("D09");
    await p.getByRole("button", { name: "Thử lại", exact: true }).waitFor();
    await snap("D11");
    fail = false;
    await click("Thử lại");
    await click("Xác nhận");
    await pause();
    await snap("D10");
    if (!posts[0] || posts.length !== 2 || posts[0] !== posts[1])
      throw Error("keys");
    await click("Quản lý tin đăng");
    await snap("G01");
    await matrix("G01");
    await click("Đang bán (1)");
    await snap("G02");
    await click("Đã bán (1)");
    await snap("G03");
    await click("Đang ẩn (1)");
    await snap("G04");
    await click("Tất cả (4)");
    await click("Mới nhất ↓");
    await snap("G-O04");
    await click("Mới nhất");
    const menu = () =>
      p
        .getByRole("button", { name: "Tùy chọn tin đăng", exact: true })
        .first()
        .click();
    for (const [key, n] of [
      ["Đã bán", "G07"],
      ["Ẩn tin", "G08"],
      ["Xóa tin", "G09"],
    ]) {
      await menu();
      if (n === "G07") await snap("G06");
      await click(key);
      await snap(n);
      await click("Hủy");
      await pause();
    }
    await p
      .getByRole("button", { name: "Trao đổi", exact: true })
      .first()
      .click();
    await p.getByText(/Sản phẩm còn không/).waitFor();
    if (await p.getByText(/Khác tin/).count()) throw Error("wrong thread");
    await snap("G11");
    await click("Đóng cửa sổ");
    await p.getByLabel("Tìm tin đăng").fill("Không tìm thấy");
    await snap("G10");
    await click("Xóa tìm kiếm");
    await menu();
    await click("Sửa tin");
    await snap("G05");
    await matrix("G05");
    await click("Xem trước");
    await click("Lưu thay đổi");
    await click("Xác nhận");
    await p.getByText("Đã lưu tin.").waitFor();
    await snap("G-O11");
    for (const [key, n, msg] of [
      ["Đã bán", "G-O12", "Đã đánh dấu đã bán."],
      ["Đăng lại", "again", "Đã đăng lại tin."],
      ["Ẩn tin", "G-O13", "Đã ẩn tin."],
      ["Xóa tin", "G-O16", "Đã xóa tin."],
    ]) {
      await menu();
      await click(key);
      await click("Xác nhận");
      await p.getByText(msg).waitFor();
      await snap(n);
    }
    if (removed.length)
      throw Error("unexpected delete on cancel or linked image");
    await p.goto(site + "/sell");
    await click("+ Thêm ảnh");
    const pick = p.waitForEvent("filechooser");
    await click("Chọn từ thư viện");
    await (
      await pick
    ).setFiles({ name: "new.jpg", mimeType: "image/jpeg", buffer: product });
    await click("Bỏ ảnh");
    const deleted = p.waitForRequest((req) => req.method() === "DELETE");
    await click("Xác nhận bỏ ảnh");
    await deleted;
    await pause();
    if (removed.length !== 1 || removed[0] !== "/media/images/" + id)
      throw Error("wrong upload released");
    if (errors.length) throw Error(JSON.stringify(errors));
    console.log("PASS 4 x 16, publish retry, edit, statuses, scoped chat");
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 600));
  process.exitCode = 1;
});
