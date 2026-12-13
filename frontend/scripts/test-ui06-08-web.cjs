const fs = require("fs"),
  pw = require("playwright-core"),
  path = require("path"),
  out = path.resolve(process.env.UI_CAPTURE_DIR) + "/",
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
    const marked = new Map();
    let rejectNext = false;
    let errors = [],
      mode = "data",
      visited = new Set(),
      screens = [],
      reads = 0,
      role = "ADMIN";
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", (r) => {
      let u = new URL(r.request().url()),
        a = u.pathname.slice(7);
      if (u.pathname.includes("socket.io") || u.origin !== site)
        return r.abort();
      if (!u.pathname.startsWith("/api/v1/"))
        return r.fulfill({
          path:
            path.resolve(process.env.UI_WEB_DIR) +
            (u.pathname.includes(".") ? u.pathname : "/index.html"),
        });
      if (a.startsWith("/media/images/"))
        return r.fulfill({
          contentType: "image/jpeg",
          body: require("child_process").execFileSync("git", [
            "show",
            "8c03a1e:backend/uploads/demo-headphones.jpg",
          ]),
        });
      visited.add(r.request().method() + " " + a);
      let now = new Date().toISOString(),
        other = items[1].id,
        context = {
          name: "Ngọc Thiện",
          buying: true,
          status: "ACTIVE",
          title: items[0].title,
          price: "250000",
          avatarId: null,
          coverId: id,
        },
        user = {
          id: other,
          publicName: "Ngọc Thiện",
          status: "ACTIVE",
          role: "USER",
          createdAt: now,
          restriction:
            mode === "restricted"
              ? {
                  id,
                  endsAt: "2030-12-01T00:00:00Z",
                  violationType: "Đăng trùng",
                  severity: "Nhẹ",
                  reason: "Nhiều tin trùng nội dung",
                }
              : null,
          listings: 3,
          reports: 1,
        },
        fav = items.map((x, i) => ({
          listingId: x.id,
          snapshot: i < 2 ? x : null,
          availability: i < 2 ? "ACTIVE" : i === 2 ? "SOLD" : "UNAVAILABLE",
          present: true,
          version: 1,
          revision: String(i + 1),
          deletedAt: null,
        })),
        data = {
          ["/listings/" + id]: {
            ...items[0],
            seller: { ...user, id },
            createdAt: now,
          },
          "/me/listings": { items: mode === "duplicate" ? [] : [items[0]] },
          ["/me/listings/" + id]: items[0],
          "/areas": { items: [area] },
          "/categories": { items: [cat] },
          ["/listings/" + other]: items[1],
          "/me": { ...user, id, role },
          "/auth/refresh": {
            accountId: id,
            accessToken: "fixture",
            sessionId: id,
          },
          "/favorites": { items: fav },
          "/favorites/changes": { items: fav },
          "/conversations": {
            items: [
              {
                conversationId: id,
                listingId: id,
                otherAccountId: other,
                listingStatus: "ACTIVE",
                canSend: true,
                context,
                activityAt: now,
                unreadCount: 2,
                preview: "Mình gặp nhau ở thư viện nhé!",
              },
            ],
          },
          ["/conversations/" + id + "/messages"]: {
            items: [id, other].map((v, i) => ({
              messageId: v,
              clientMessageId: v,
              conversationId: id,
              createdAt: now,
              senderId: i ? id : other,
              type: "TEXT",
              text: i
                ? "Mình nhận ở đâu được bạn?"
                : "Mình gặp nhau ở thư viện nhé!",
            })),
          },
          "/notifications": {
            items: ["MESSAGE_CREATED", "LISTING_WARNED", "REPORT_RESOLVED"].map(
              (type, i) => ({
                notificationId: items[i].id,
                eventId: items[i].id,
                type,
                targetId: id,
                createdAt: now,
                readAt: i === 1 ? now : (marked.get(items[i].id) ?? null),
              }),
            ),
          },
          "/notifications/unread-count": {
            unreadCount: mode === "empty" ? 0 : 2 - marked.size,
          },
          "/admin/dashboard": {
            users: 54,
            restricted: 2,
            listings: 36,
            reports: 7,
            pending: 3,
          },
          "/admin/users": { items: [user] },
          ["/admin/users/" + other]: user,
          "/admin/listings": {
            items: items.map((i) => ({ ...i, seller: user, createdAt: now })),
          },
          ["/admin/listings/" + id]: {
            ...items[0],
            seller: user,
            createdAt: now,
          },
          ["/admin/reports/" + id]: {
            id,
            reason: "OTHER",
            status: "PENDING",
            createdAt: now,
            listing: { ...items[0], seller: user },
            reporter: user,
            description: "Kiểm tra lại tình trạng sản phẩm.",
          },
          "/admin/reports": {
            items: [
              {
                id,
                title: items[0].title,
                status: "PENDING",
                reason: "OTHER",
                createdAt: now,
              },
            ],
          },
          "/admin/categories": {
            items: [{ ...cat, status: "ACTIVE", sortOrder: 1 }],
          },
          "/admin/audit-logs": {
            items: [
              {
                id,
                actorId: other,
                targetId: id,
                action: "LISTING_REMOVED",
                createdAt: now,
              },
            ],
          },
        }[a] ?? { id, items: [], readAt: now, unreadCount: 0 };
      if (mode === "error" && a === "/conversations")
        return r.fulfill({
          status: 503,
          json: { error: { code: "UNAVAILABLE" } },
        });
      if (a === "/notifications") {
        const type = u.searchParams.get("type");
        data.items = data.items.filter(
          (n) =>
            (!type || n.type === type) &&
            (u.searchParams.get("unreadOnly") !== "true" || !n.readAt),
        );
        if (mode === "duplicate")
          data.items.push({ ...data.items[0], notificationId: items[3].id });
      }
      if (a.startsWith("/notifications/") && a.endsWith("/read")) {
        reads++;
        const notificationId = a.split("/")[2];
        if (r.request().method() !== "PATCH" || notificationId !== items[0].id)
          return r.fulfill({
            status: 400,
            json: { error: { code: "BAD_REQUEST" } },
          });
        if (rejectNext) {
          rejectNext = false;
          return r.fulfill({
            status: 503,
            json: { error: { code: "UNAVAILABLE" } },
          });
        }
        return new Promise((resolve) =>
          setTimeout(() => {
            marked.set(notificationId, now);
            resolve(
              r.fulfill({
                json: {
                  data: {
                    notificationId,
                    readAt: now,
                    unreadCount: 2 - marked.size,
                  },
                },
              }),
            );
          }, 850),
        );
      }
      if (a === "/conversations" && mode === "direct") data.items = [];
      if (mode === "empty" && data.items) data.items = [];
      return r.fulfill({
        json: {
          data,
          meta: {
            nextCursor: null,
            canSend: true,
            context,
            listingId: id,
            unavailableViewed: [],
            soldViewed: [],
          },
        },
      });
    });
    const wait = (ms) => p.waitForTimeout(ms),
      body = () => p.locator("body").innerText(),
      click = (t) => p.getByText(t, { exact: true }).last().click(),
      go = async (url) => {
        await p.goto(site + url);
        await wait(720);
      },
      snap = async (name) => {
        await wait(180);
        let text = await body();
        if (
          !text.trim() ||
          (await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1,
          ))
        )
          throw Error(name + " overflow/empty");
        await p.screenshot({ path: out + name + ".png" });
        screens.push(name);
      };
    const other = items[1].id,
      pages = {
        E01: "/favorites",
        F01: "/chat",
        F02: "/chat/" + id,
        H01: "/notifications",
        K01: "/moderation/K01",
        K02: "/moderation/K02",
        K03: "/moderation/K03/" + other,
        K04: "/moderation/K04",
        K05: "/moderation/K05/" + id,
        K06: "/moderation/K06",
        K07: "/moderation/K07/" + id,
        K08: "/moderation/K08",
        K11: "/moderation/K11",
      };
    const message = "Bạn có tin nhắn mới · Chưa đọc",
      retry = "Thử lại đánh dấu đã đọc",
      failed = "Chưa cập nhật được dấu đã đọc.";
    async function confirmRead(expected) {
      await p.getByText("1 thông báo chưa đọc", { exact: true }).waitFor();
      const content = await body();
      if (
        reads !== expected ||
        content.includes(retry) ||
        content.includes(failed)
      )
        throw Error("read result");
      await click("Quay lại");
      await p
        .getByText("Báo cáo đã được xử lý · Chưa đọc", { exact: true })
        .waitFor();
      if ((await body()).includes(message)) throw Error("stale unread row");
    }
    for (let [name, url] of Object.entries(pages)) {
      await go(url);
      console.log(
        name,
        (await body()).replaceAll("\n", " ").slice(0, 123),
        errors[0] || "",
      );
      await snap(name);
      if (name === "E01" && !visited.has("GET /listings/" + id))
        throw Error("missing cover request");
      if (name === "E01") {
        await click("Đã xem");
        await p
          .getByText("Bạn chưa xem sản phẩm nào.", { exact: true })
          .waitFor();
        await snap("J03-empty");
        await go("/favorites");
        await click("Quản lý");
        await click("Chọn");
        await snap("E03");
        await click("Bỏ lưu (1)");
        await snap("E-O02");
      }
      if (name === "F01") {
        await click("Ẩn hội thoại");
        await snap("F-O09");
      }
      if (name === "F02") {
        await click("Chọn ảnh");
        await snap("F03");
        await click("Đóng");
        await click("•••");
        await snap("F05");
      }
      if (name === "H01") {
        if (
          !(await body()).includes("Tin đăng nhận cảnh báo") ||
          !(await body()).includes("Báo cáo đã được xử lý")
        )
          throw Error("missing notification types");
        await click("Đọc tất cả");
        await snap("H-O04");
        await click("Đóng");
        await click("Chưa đọc");
        if ((await body()).includes("Lọc · Tin đăng nhận cảnh báo"))
          throw Error("unread filter");
        await snap("H02");
        await click("Bạn có tin nhắn mới · Chưa đọc");
        await snap("H03");
        if (reads !== 1 || (await body()).includes("Đánh dấu đã đọc"))
          throw Error("duplicate read");
        await confirmRead(1);
      }
      if (name === "K01") {
        await click("Tài khoản quản trị");
        await snap("K-O01");
      }
    }
    marked.clear();
    rejectNext = true;
    await go("/notifications");
    await click("Chưa đọc");
    await click(message);
    await p.getByText(retry, { exact: true }).waitFor();
    if (
      reads !== 2 ||
      !(await body()).includes(failed) ||
      !(await body()).includes("2 thông báo chưa đọc")
    )
      throw Error("failed read changed badge");
    await click(retry);
    await confirmRead(3);
    marked.clear();
    mode = "duplicate";
    await go("/notifications");
    if (
      (await p
        .getByText("Bạn có tin nhắn mới · Chưa đọc", { exact: true })
        .count()) !== 1
    )
      throw Error("dedup");
    await click("Lọc · Tin đăng nhận cảnh báo");
    await wait(380);
    if ((await body()).includes("Bạn có tin nhắn mới · Chưa đọc"))
      throw Error("type");
    await snap("H01-filter");
    await click("Tin đăng nhận cảnh báo");
    await click("Mở nội dung liên quan");
    await p.getByText("Tin từ thông báo", { exact: true }).waitFor();
    await snap("owned-notice");
    if (!visited.has("GET /me/listings/" + id)) throw Error("owner detail");
    mode = "direct";
    await go("/chat/" + id);
    await click("•••");
    await p.getByText("Báo cáo tin đăng", { exact: true }).waitFor();
    await snap("F05-direct");
    mode = "data";
    await go("/listings/" + id);
    await click("Chỉnh sửa tin");
    await p.getByText("Hủy chỉnh sửa", { exact: true }).waitFor();
    await snap("owned-edit");
    if ((await body()).includes("Tin từ thông báo")) throw Error("edit intent");
    mode = "empty";
    for (let [n, k] of [
      ["E02", "E01"],
      ["F06", "F01"],
      ["H04", "H01"],
    ]) {
      await go(pages[k]);
      await snap(n);
      if (n === "E02") {
        await click("Đã xem");
        await p.getByPlaceholder("Tìm tin đã xem").fill("Không khớp 123");
        await p
          .getByText(/Không tìm thấy sản phẩm phù hợp/)
          .first()
          .waitFor();
      }
    }
    mode = "data";
    role = "USER";
    await go(pages.K01);
    await snap("K00");
    if (!(await body()).includes("không có quyền")) throw Error("gate");
    role = "ADMIN";
    await go("/favorites");
    await click("Thứ tự ban đầu");
    await snap("E-O01");
    await click("Đã xem");
    await snap("J03");
    await go("/moderation/K01");
    await click("7 ngày");
    await snap("K-O02");
    await go("/moderation/K02");
    await click("Đang hạn chế");
    await snap("K-O04");
    await go("/moderation/K03/" + items[1].id);
    await p
      .getByText("Quyền tài khoản", { exact: true })
      .last()
      .evaluate((el) => el.scrollIntoView());
    await snap("K-O05");
    let inputs = p.locator("input,textarea");
    if ((await inputs.count()) !== 4) throw Error("Expected restriction form");
    for (let [i, t] of [
      "Lặp nội dung",
      "Đăng trùng",
      "Nhẹ",
      "2030-12-01 18:00",
    ].entries())
      await inputs.nth(i).fill(t);
    await snap("K-O07");
    await click("Hạn chế đăng bán và gửi tin");
    await snap("K-O08");
    mode = "restricted";
    await go("/moderation/K03/" + items[1].id);
    await p.locator("input,textarea").first().fill("Đã giải quyết");
    await click("Khôi phục quyền sớm");
    await snap("K-O09");
    mode = "data";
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
    let total = 0;
    for (let k of ["E01", "F02", "H01", "K01"]) {
      await go(pages[k]);
      for (let [width, height] of dims) {
        await p.setViewportSize({ width, height });
        await wait(140);
        if (
          await p.evaluate(
            () => document.documentElement.scrollWidth > innerWidth + 1,
          )
        )
          throw Error(k + " overflow " + width);
        if (
          k === "F02" &&
          !(await p
            .getByText("Gửi", { exact: true })
            .evaluate(
              (el) => el.getBoundingClientRect().bottom <= innerHeight + 1,
            ))
        )
          throw Error("composer missing");
        if ([320, 667, 768, 1440].includes(width)) await snap(k + "-" + width);
        total++;
      }
    }
    await p.emulateMedia({ colorScheme: "dark" });
    await p.setViewportSize({ width: 390, height: 844 });
    await go("/chat");
    await snap("F01-dark");
    if (errors.length) throw Error(errors.join(" "));
    console.log(total + " layouts, " + screens.length + " captures");
    fs.writeFileSync(
      out + "report.json",
      JSON.stringify({ screens, visited: [...visited], total, dims }),
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e.message.slice(0, 600));
  process.exitCode = 1;
});
