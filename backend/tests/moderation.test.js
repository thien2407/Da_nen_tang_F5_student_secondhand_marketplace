const { randomUUID: uuid, scryptSync } = require("node:crypto");
const jwt = require("jsonwebtoken");
const request = require("supertest");
const { PrismaClient } = require("@prisma/client");
const { createApp } = require("../dist/app");
const { moderationRouter } = require("../dist/modules/moderation/controller");
const { currentRestriction } = require("../dist/modules/moderation/access");
const {
  expireRestrictions,
} = require("../dist/modules/moderation/restrictions");
const { catalogRouter } = require("../dist/modules/catalog/controller");
const { listingRouter } = require("../dist/modules/listings/controller");
const { authRouter } = require("../dist/modules/auth/controller");
const { mediaRouter } = require("../dist/modules/listings/media");
const { withChatAccess } = require("../dist/modules/availability/chat");
const url = process.env.TV3_TEST_DATABASE_URL;
jest.setTimeout(60000);
(url ? describe : describe.skip)(
  "US9 · PostgreSQL (dedicated test database only)",
  () => {
    if (url && !/^\/[a-z0-9_]*test[a-z0-9_]*$/i.test(new URL(url).pathname))
      throw Error("Use a dedicated test database");
    if (
      url &&
      !["127.0.0.1", "localhost", "[::1]"].includes(new URL(url).hostname)
    )
      throw Error("Use localhost only");
    const db = new PrismaClient({ datasourceUrl: url });
    const runtime = process.env.TV3_RUNTIME_DATABASE_URL;
    if (url && runtime) {
      const target = new URL(runtime);
      const fixture = new URL(url);
      if (target.host !== fixture.host || target.pathname !== fixture.pathname)
        throw Error("Runtime must use the same test database");
    }
    const appDb = new PrismaClient({ datasourceUrl: runtime || url });
    const secret = uuid(),
      pw = uuid(),
      salt = uuid(),
      events = [];
    const hash =
      salt +
      "." +
      scryptSync(pw, salt, 64, {
        N: 131072,
        maxmem: 160 * 1024 * 1024,
      }).toString("hex");
    const png = Buffer.from(
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
      "base64",
    );
    const provider = {
      upload: async (data, bytes) => ({
        ...data,
        providerAssetId: uuid(),
        format: "png",
        sizeBytes: bytes.length,
        width: 1,
        height: 1,
      }),
      read: () => "data:image/png;base64," + png.toString("base64"),
    };
    const app = createApp(
      { info: () => {} },
      {
        ...require("../dist/communication").communication(appDb, secret),
        moderation: moderationRouter(appDb, secret, async (e) => {
          events.push(e);
        }),
        auth: authRouter(appDb, async () => "", secret),
        catalog: catalogRouter(appDb),
        listings: listingRouter(appDb, secret),
        media: mediaRouter(appDb, secret, provider),
      },
    );
    const api = (user, path, method = "get", body) => {
      const r = request(app)[method]("/api/v1" + path);
      if (user) r.set("Authorization", "Bearer " + user.token);
      if (method === "post") r.set("Idempotency-Key", uuid());
      if (body) r.send(body);
      return r;
    };
    async function createUser(role = "USER") {
      const id = uuid(),
        email = id + "@example.test";
      await db.account.create({
        data: {
          id,
          email,
          passwordHash: hash,
          publicName: "TV3 " + id,
          role,
          verifiedAt: new Date(),
        },
      });
      const s = await db.session.create({
        data: {
          accountId: id,
          refreshHash: uuid(),
          expiresAt: new Date(Date.now() + 3600000),
        },
      });
      return {
        id,
        email,
        token: jwt.sign({ sid: s.id }, secret, { subject: id }),
      };
    }
    const login = (u) =>
      api(null, "/auth/login", "post", { email: u.email, password: pw });
    let admin, other, buyer, seller, second, area, category, product;
    async function asset(user, purpose = "LISTING") {
      return (
        await db.mediaAsset.create({
          data: {
            ownerId: user.id,
            purpose,
            status: "READY",
            providerAssetId: uuid(),
            mimeType: "image/png",
            sizeBytes: png.length,
            width: 1,
            height: 1,
          },
        })
      ).id;
    }
    async function data(owner, categoryId = category.id) {
      const coverId = await asset(owner);
      return {
        title: "TV3 " + uuid(),
        description: "Kiểm tra",
        categoryId,
        area: area.id,
        coverId,
        photoIds: [coverId],
        condition: "GOOD",
        priceVnd: 120000,
      };
    }
    async function listing(
      owner = seller,
      status = "ACTIVE",
      categoryId = category.id,
    ) {
      const {
        coverId,
        area: areaId,
        photoIds,
        ...fields
      } = await data(owner, categoryId);
      expect(photoIds).toContain(coverId);
      return db.listing.create({
        data: {
          ...fields,
          areaId,
          sellerId: owner.id,
          status,
          photos: { create: { assetId: coverId, isCover: true, position: 0 } },
        },
      });
    }
    beforeAll(async () => {
      [admin, other, buyer, seller, second] = await Promise.all([
        createUser("ADMIN"),
        createUser("ADMIN"),
        createUser(),
        createUser(),
        createUser(),
      ]);
      area = await db.area.create({ data: { name: uuid(), city: "Đà Nẵng" } });
      category = await db.category.create({ data: { name: uuid() } });
      product = await listing();
    });
    afterAll(() => Promise.all([db.$disconnect(), appDb.$disconnect()]));
    const post = (u, body = {}) =>
      api(u, "/reports", "post", {
        listingId: product.id,
        reason: "R01",
        ...body,
      });
    const review = (id, a = admin) =>
      api(a, "/admin/reports/" + id + "/review", "patch");
    const decide = (id, status, reason = "Đã kiểm tra", a = admin) =>
      api(a, "/admin/reports/" + id + "/resolution", "patch", {
        status,
        reason,
      });
    const restrict = (u, body = {}) =>
      api(admin, "/admin/users/" + u.id + "/restrictions", "post", {
        reason: "Đăng tin trùng",
        violationType: "Spam",
        severity: "Nhẹ",
        endsAt: new Date(Date.now() + 3600000).toISOString(),
        ...body,
      });
    const restore = (u, restrictionId) =>
      api(admin, "/admin/users/" + u.id + "/restrictions/current", "delete", {
        restrictionId,
        reason: "Đã khắc phục",
      });
    const status = (u, status) =>
      api(admin, "/admin/users/" + u.id + "/status", "patch", {
        status,
        reason: "Quyết định quản trị",
      });
    const moderate = (p, action, reason = "Vi phạm quy định") =>
      api(admin, "/admin/listings/" + p.id + "/moderation", "post", {
        action,
        reason,
        version: p.version,
      });
    const chat = (u, id, kind) =>
      db.$transaction((tx) =>
        withChatAccess(
          tx,
          u.id,
          { operation: kind === "read" ? "read" : "send", chatId: id },
          async () => kind,
        ),
      );
    test("T070.01 K01–K08, K11 reject guests and users on reads and writes", async () => {
      for (const path of [
        "dashboard",
        "users",
        "users/" + buyer.id,
        "listings",
        "listings/" + product.id,
        "reports",
        "reports/" + uuid(),
        "categories",
        "audit-logs",
      ]) {
        await api(null, "/admin/" + path).expect(401);
        await api(buyer, "/admin/" + path).expect(403);
      }
      await api(buyer, "/admin/categories", "post", { name: "abc" }).expect(
        403,
      );
      const {
        body: { data: d },
      } = await api(admin, "/admin/dashboard").expect(200);
      expect(d.users).toBe(await db.account.count());
      expect(d.listings).toBe(await db.listing.count());
      const from = "2099-01-01T00:00:00Z";
      expect(
        (await api(admin, "/admin/dashboard?from=" + from).expect(200)).body
          .data.users,
      ).toBe(0);
      await api(admin, "/admin/dashboard?from=" + from + "&to=" + from).expect(
        400,
      );
      const page = (await api(admin, "/admin/users?limit=1").expect(200)).body;
      const next = (
        await api(
          admin,
          "/admin/users?limit=1&cursor=" + page.meta.nextCursor,
        ).expect(200)
      ).body;
      expect(page.data.items[0].id).not.toBe(next.data.items[0].id);
      expect(JSON.stringify(page)).not.toMatch(/passwordHash|refreshHash/);
    });
    test("T070.02 R01–R07 and Unicode boundary", async () => {
      for (let i = 1; i <= 7; i++) {
        const { body } = await post(buyer, {
          listingId: (await listing()).id,
          reason: "R0" + i,
          description: "📷".repeat(500),
        }).expect(200);
        expect(body.data.status).toBe("PENDING");
      }
      await post(buyer, { reason: "R08" }).expect(400);
      await post(buyer, { description: "x".repeat(501) }).expect(400);
    });
    test("T070.03 duplicate concurrent submissions and in review", async () => {
      const listingId = (await listing()).id;
      const results = await Promise.all([
        post(buyer, { listingId }),
        post(buyer, { listingId }),
      ]);
      expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
      await review(results.find((r) => r.status === 200).body.data.id).expect(
        200,
      );
      await post(buyer, { listingId }).expect(409);
    });
    test("T070.04 owner cannot report", () => post(seller).expect(403));
    test("T070.05 independent reporters, exact target P14", async () => {
      const listingId = (await listing()).id;
      for (const u of [buyer, second]) {
        const { id } = (await post(u, { listingId }).expect(200)).body.data;
        const r = (await api(admin, "/admin/reports/" + id).expect(200)).body
          .data;
        expect(r.reporter.id).toBe(u.id);
        expect(r.listing.id).toBe(listingId);
      }
      expect(
        (await api(admin, "/admin/reports?listingId=" + listingId).expect(200))
          .body.data.items,
      ).toHaveLength(2);
    });
    test("T070.06 multipart evidence, no evidence, wrong owner/purpose and private reads", async () => {
      const uploaded = await api(buyer, "/media/images", "post")
        .field("purpose", "REPORT_EVIDENCE")
        .attach("file", png, "proof.png")
        .expect(200);
      const evidenceId = uploaded.body.data.assetId;
      await api(admin, "/media/images/" + evidenceId).expect(403);
      await post(second, { evidenceId }).expect(403);
      await post(buyer, { evidenceId: await asset(buyer) }).expect(403);
      const listingId = (await listing()).id;
      const { id } = (await post(buyer, { listingId, evidenceId }).expect(200))
        .body.data;
      expect(
        (await api(admin, "/admin/reports/" + id)).body.data.evidenceId,
      ).toBe(evidenceId);
      await api(admin, "/media/images/" + evidenceId).expect(200);
      await api(seller, "/media/images/" + evidenceId).expect(403);
      await api(buyer, "/media/images/" + evidenceId, "delete").expect(409);
      const otherId = (await post(second, { listingId }).expect(200)).body.data
        .id;
      expect(
        (await api(admin, "/admin/reports/" + otherId)).body.data.evidenceId,
      ).toBeNull();
    });
    test("T070.07 resolve or reject only after review, then allow another submission", async () => {
      for (const result of ["RESOLVED", "REJECTED"]) {
        const listingId = (await listing()).id;
        const { id } = (await post(buyer, { listingId })).body.data;
        await decide(id, result).expect(409);
        await review(id).expect(200);
        await decide(id, result).expect(200);
        await decide(id, result).expect(409);
        expect(
          (await api(buyer, "/me/reports/" + id).expect(200)).body.data.status,
        ).toBe(result);
        await post(buyer, { listingId }).expect(200);
      }
    });
    test("T070.08 required reasons, no partial writes", async () => {
      const { id } = (await post(buyer, { listingId: (await listing()).id }))
        .body.data;
      await review(id).expect(200);
      for (const status of ["RESOLVED", "REJECTED"])
        await decide(id, status, "  ").expect(400);
      expect(await db.notification.count({ where: { targetId: id } })).toBe(0);
      await moderate(product, "REMOVE", " ").expect(400);
    });
    test("T070.09 seller and unrelated users cannot access reporter identity", async () => {
      const { id } = (await post(buyer, { listingId: (await listing()).id }))
        .body.data;
      for (const u of [seller, second])
        await api(u, "/me/reports/" + id).expect(404);
      await api(seller, "/admin/reports/" + id).expect(403);
      const { body } = await api(buyer, "/me/reports/" + id).expect(200);
      expect(body.data).not.toHaveProperty("reporterId");
    });
    test("T070.10 CL-08 active session, new session, history, sale, chat policy and control", async () => {
      const u = await createUser(),
        input = await data(u);
      const c = await db.chat.create({
        data: { buyerId: u.id, listingId: product.id, sellerId: seller.id },
      });
      for (const invalid of [
        { severity: " " },
        { violationType: "" },
        { reason: "" },
        { endsAt: undefined },
        { endsAt: new Date(0).toISOString() },
      ])
        await restrict(u, invalid).expect(400);
      const { id, endsAt } = (await restrict(u).expect(200)).body.data;
      expect(
        (await api(u, "/me").expect(200)).body.data.restriction.endsAt,
      ).toBe(endsAt);
      const session = {
        ...u,
        token: (await login(u).expect(200)).body.data.accessToken,
      };
      for (const logged of [u, session]) {
        await api(logged, "/listings", "post", input).expect(403);
        await expect(chat(logged, c.id, "read")).resolves.toBe("read");
        for (const kind of ["text", "image"])
          await expect(chat(logged, c.id, kind)).rejects.toMatchObject({
            status: 403,
          });
        await expect(
          db.$transaction((tx) =>
            withChatAccess(
              tx,
              u.id,
              { operation: "create", listingId: product.id },
              async () => true,
            ),
          ),
        ).rejects.toMatchObject({ status: 403 });
      }
      await post(u).expect(200);
      await api(u, "/listings").expect(200);
      await api(second, "/listings", "post", await data(second)).expect(201);
      await restore(u, id).expect(200);
      await api(u, "/listings", "post", input).expect(201);
      for (const kind of ["text", "image"])
        await expect(chat(u, c.id, kind)).resolves.toBe(kind);
    });
    test("FE24.02–03 same session automatically regains posting and chat at the chosen deadline", async () => {
      const u = await createUser();
      const item = await listing();
      const input = await data(u);
      const open = await api(u,"/conversations","post",{listingId:item.id}).expect(200);
      const messages="/conversations/"+open.body.data.conversationId+"/messages";
      const send=()=>api(u,messages,"post",{clientMessageId:uuid(),text:"Còn hàng không?"});
      await send().expect(200);
      const end=new Date(Date.now()+5000);
      const decision=await restrict(u,{endsAt:end.toISOString()}).expect(200);
      const where={id:decision.body.data.id};
      expect((await db.restriction.findUniqueOrThrow({where})).endsAt).toEqual(end);
      expect((await api(u,"/me").expect(200)).body.data.restriction.endsAt).toBe(end.toISOString());
      await api(u,"/listings","post",input).expect(403);
      await send().expect(403);
      await api(u,messages).expect(200);
      await api(u,"/listings/"+item.id).expect(200);
      await api(u,"/listings/"+item.id+"/favorite","put",{version:0,present:true,operationId:uuid()}).expect(200);
      expect((await api(u,"/favorites").expect(200)).body.data.items[0].listingId).toBe(item.id);
      expect(Date.now()).toBeLessThan(end.getTime());
      await new Promise(resolve=>setTimeout(resolve,end.getTime()-Date.now()+100));
      // No early restore, re-login or simulated clock. Authorization must work even before the next job.
      expect((await api(u,"/me").expect(200)).body.data.restriction).toBeNull();
      await send().expect(200);
      await api(u,"/listings","post",input).expect(201);
      await expireRestrictions(appDb);
      await expireRestrictions(appDb);
      expect((await db.restriction.findUniqueOrThrow({where})).restoredAt).toEqual(end);
      expect(await db.notification.count({where:{recipientId:u.id,type:"USER_RESTORED"}})).toBe(1);
    });
    test("T070.11 early restoration targets the selected restriction only", async () => {
      const u = await createUser();
      const { id } = (await restrict(u).expect(200)).body.data;
      await restore(u, uuid()).expect(409);
      await restore(u, id).expect(200);
      await restore(u, id).expect(409);
      expect(await db.audit.count({ where: { targetId: u.id } })).toBe(2);
    });
    test("T070.12 exact deadline and repeatable expiry job", async () => {
      const u = await createUser();
      const end = new Date(Date.now() + 60000);
      await restrict(u, { severity: "Nặng", endsAt: end.toISOString() }).expect(
        200,
      );
      expect(
        await currentRestriction(db, u.id, new Date(+end - 1)),
      ).toBeTruthy();
      expect(await currentRestriction(db, u.id, end)).toBeNull();
      await expireRestrictions(appDb, undefined, end);
      await expireRestrictions(appDb, undefined, end);
      expect(
        await db.notification.count({
          where: { recipientId: u.id, type: "USER_RESTORED" },
        }),
      ).toBe(1);
    });
    test("T070.13 SC-017 disabled, session revocation, re-enable and pending deletion", async () => {
      const u = await createUser(),
        p = await listing(u);
      const hidden = await Promise.all(
        ["SOLD", "HIDDEN", "REMOVED", "DELETED"].map((s) => listing(u, s)),
      );
      const c = await db.chat.create({
        data: { buyerId: u.id, listingId: product.id, sellerId: seller.id },
      });
      const restriction = (await restrict(u).expect(200)).body.data;
      const feed = async () =>
        (await api(second, "/listings").query({ q: p.title }).expect(200)).body
          .data.items;
      expect(await feed()).toHaveLength(1);
      await status(u, "DISABLED").expect(200);
      await api(u, "/me").expect(401);
      await login(u).expect(403);
      await expect(chat(u, c.id, "text")).rejects.toMatchObject({
        status: 403,
      });
      expect(await feed()).toHaveLength(0);
      for (const path of [
        "/listings/" + p.id,
        "/users/" + u.id,
        "/users/" + u.id + "/listings",
      ])
        await api(second, path).expect(404);
      await status(u, "ACTIVE").expect(200);
      await api(u, "/me").expect(401);
      await login(u).expect(200);
      expect(await feed()).toHaveLength(1);
      for (const h of hidden)
        await api(second, "/listings/" + h.id).expect(404);
      expect((await currentRestriction(db, u.id)).id).toBe(restriction.id);
      expect(await db.audit.count({ where: { targetId: u.id } })).toBe(3);
      await db.account.update({
        where: { id: u.id },
        data: {
          status: "PENDING_DELETE",
          deleteAt: new Date(Date.now() + 86400000),
        },
      });
      await status(u, "ACTIVE").expect(409);
      await restore(u, restriction.id).expect(409);
      await expireRestrictions(appDb, undefined, new Date(restriction.endsAt));
      expect(
        (await db.account.findUnique({ where: { id: u.id } })).status,
      ).toBe("PENDING_DELETE");
    });
    test("T070.14 warn, remove, keep history and favorites, restore exact prior state", async () => {
      for (const before of ["ACTIVE", "SOLD", "HIDDEN"]) {
        const p = await listing(seller, before);
        const c = await db.chat.create({
          data: { buyerId: buyer.id, listingId: p.id, sellerId: seller.id },
        });
        await db.favorite.create({
          data: { accountId: buyer.id, listingId: p.id, present: true },
        });
        const warn = (await moderate(p, "WARN").expect(200)).body.data;
        expect(warn.status).toBe(before);
        const removed = (await moderate(warn, "REMOVE").expect(200)).body.data;
        await moderate(warn, "REMOVE").expect(409);
        await api(seller, "/listings/" + p.id + "/status", "patch", {
          status: "ACTIVE",
          version: removed.version,
        }).expect(409);
        await api(buyer, "/listings/" + p.id).expect(404);
        const {
          availableListings,
        } = require("../dist/modules/moderation/catalog");
        expect(await availableListings(db, [p.id])).toHaveLength(0);
        await expect(chat(buyer, c.id, "text")).rejects.toMatchObject({
          status: 409,
        });
        await expect(chat(buyer, c.id, "read")).resolves.toBe("read");
        expect(
          await db.favorite.count({
            where: { listingId: p.id, present: true },
          }),
        ).toBe(1);
        expect(
          (await moderate(removed, "RESTORE").expect(200)).body.data.status,
        ).toBe(before);
      }
    });
    test("T070.15 TK-01 full lifecycle, stale writes and previous use", async () => {
      const create = async () =>
        (
          await api(admin, "/admin/categories", "post", {
            name: uuid(),
          }).expect(200)
        ).body.data;
      const change = (c, patch) =>
        api(admin, "/admin/categories/" + c.id, patch ? "patch" : "delete", {
          expectedName: c.name,
          expectedStatus: c.status,
          ...patch,
        });
      const a = await create();
      await api(admin, "/admin/categories", "post", {
        name: " " + a.name + " ",
      }).expect(409);
      const b = (await change(a, { name: uuid() }).expect(200)).body.data;
      await change(a, { status: "INACTIVE" }).expect(409);
      const p = await listing(seller, "ACTIVE", b.id);
      const off = (await change(b, { status: "INACTIVE" }).expect(200)).body
        .data;
      expect(
        (await api(admin, "/admin/listings/" + p.id)).body.data.categoryId,
      ).toBe(b.id);
      await api(buyer, "/listings", "post", await data(buyer, b.id)).expect(
        400,
      );
      await change(off).expect(409);
      const on = (await change(off, { status: "ACTIVE" }).expect(200)).body
        .data;
      await db.listing.update({
        where: { id: p.id },
        data: { categoryId: category.id },
      });
      await change(on).expect(409);
      const unused = await create();
      await change(unused).expect(200);
      const logs = await db.audit.findMany({
        where: { targetId: { in: [unused.id, b.id] } },
      });
      expect(logs.map((l) => l.action)).toEqual(
        expect.arrayContaining([
          "CATEGORY_CREATED",
          "CATEGORY_UPDATED",
          "CATEGORY_DISABLED",
          "CATEGORY_ENABLED",
          "CATEGORY_DELETED",
        ]),
      );
      await api(admin, "/admin/categories?limit=2").expect(200);
    });
    test.each(["create", "rename"])("H12.12 concurrent category %s has one winner", async (operation) => {
      const path = "/admin/categories";
      const suffix = uuid();
      const name = "Laptop " + suffix;
      const names = [name, "  LAPTOP   " + suffix];
      const users = [admin, other];
      const originals = operation === "rename"
        ? await Promise.all(users.map(() => db.category.create({ data: { name: uuid() } })))
        : [];
      const replies = await Promise.all(users.map((user, i) => {
        const row = originals[i];
        return row
          ? api(user, path + "/" + row.id, "patch", {
              expectedName: row.name,
              expectedStatus: row.status,
              name: names[i],
            })
          : api(user, path, "post", { name: names[i] });
      }));
      expect(replies.map((r) => r.status).sort()).toEqual([200, 409]);
      const matches = await db.category.findMany({
        where: { name: { equals: name, mode: "insensitive" } },
      });
      expect(matches).toHaveLength(1);
      const ids = originals.length ? originals.map((r) => r.id) : [matches[0].id];
      const logs = await db.audit.findMany({ where: { targetId: { in: ids } } });
      expect(logs).toHaveLength(1);
      expect(logs[0].targetId).toBe(matches[0].id);
    });
    test("T070.16 read-only and redacted audit", async () => {
      const p = await listing();
      await moderate(
        p,
        "REMOVE",
        "Cảnh báo user@example.test token=hidden",
      ).expect(200);
      const r = await api(
        admin,
        "/admin/audit-logs?targetId=" + p.id + "&action=LISTING_REMOVED",
      ).expect(200);
      const path = "/admin/audit-logs/" + r.body.data.items[0].id;
      const entry = (await api(admin, path).expect(200)).body.data;
      expect(entry.actorId).toBe(admin.id);
      expect(entry.before.status).toBe("ACTIVE");
      expect(entry.after.status).toBe("REMOVED");
      expect(JSON.stringify(entry)).not.toMatch(/hidden|example.test|sellerId/);
      for (const m of ["delete", "patch", "post"])
        await api(admin, path, m, {}).expect(404);
    });
    test("T070.17 separate notifications, transactional rollback and no premature emit", async () => {
      const p = await listing();
      const { id } = (await post(buyer, { listingId: p.id })).body.data;
      await review(id).expect(200);
      const { change } = require("../dist/modules/moderation/events");
      const { resolve } = require("../dist/modules/moderation/service");
      const emitted = jest.fn();
      await expect(
        change(
          db,
          admin.id,
          async (ctx) => {
            await resolve(ctx, id, { status: "RESOLVED", reason: "test" });
            throw Error("rollback");
          },
          emitted,
        ),
      ).rejects.toThrow("rollback");
      expect(emitted).not.toHaveBeenCalled();
      expect(await db.notification.count({ where: { targetId: id } })).toBe(0);
      expect(await db.audit.count({ where: { targetId: id } })).toBe(1);
      await decide(id, "RESOLVED").expect(200);
      await moderate(p, "REMOVE").expect(200);
      const rows = await db.notification.findMany({
        where: { targetId: { in: [id, p.id] } },
      });
      expect(rows).toHaveLength(2);
      for (const [recipientId, targetId] of [
        [buyer.id, id],
        [seller.id, p.id],
      ]) {
        const row = rows.find((x) => x.recipientId === recipientId);
        expect(row.targetId).toBe(targetId);
        expect(events).toContainEqual({
          eventId: row.eventId,
          name: "notification.created",
          recipientId,
          targetId,
        });
      }
    });
    test("T070.17 K07 action is bound to the reported listing and private G01 notice", async () => {
      const p14 = await listing();
      const { id } = (
        await post(buyer, {
          listingId: p14.id,
          description: "Private details",
        }).expect(200)
      ).body.data;
      await review(id).expect(200);
      const endpoint = "/admin/reports/" + id + "/resolution";
      const reason = "Thông báo riêng người gửi";
      const moderation = {
        action: "REMOVE",
        version: p14.version,
        reason: "Chỉ dành cho chủ tin",
      };
      await api(admin, endpoint, "patch", {
        status: "REJECTED",
        reason,
        moderation,
      }).expect(400);
      await api(admin, endpoint, "patch", {
        status: "RESOLVED",
        reason,
        moderation: { ...moderation, listingId: product.id },
      }).expect(400);
      await api(admin, endpoint, "patch", {
        status: "RESOLVED",
        reason,
        moderation: { ...moderation, version: 12 },
      }).expect(409);
      expect(await db.notification.count({ where: { targetId: id } })).toBe(0);
      await api(admin, endpoint, "patch", {
        status: "RESOLVED",
        reason,
        moderation,
      }).expect(200);
      const own = (await api(seller, "/me/listings/" + p14.id).expect(200)).body
        .data;
      expect(own.status).toBe("REMOVED");
      expect(own.moderationReason).toBe(moderation.reason);
      const rows = (
        await api(seller, "/me/listings?status=REMOVED").expect(200)
      ).body.data.items;
      expect(rows.find((r) => r.id === p14.id).moderationReason).toBe(
        moderation.reason,
      );
      for (const secret of [buyer.id, id, "Private details", reason])
        expect(JSON.stringify(own)).not.toContain(secret);
      expect(
        (await api(buyer, "/me/reports/" + id).expect(200)).body.data
          .decisionReason,
      ).toBe(reason);
      expect(
        (await db.listing.findUnique({ where: { id: product.id } })).status,
      ).toBe("ACTIVE");
      expect(
        await db.notification.count({
          where: { targetId: { in: [p14.id, id] } },
        }),
      ).toBe(2);
    });
    test("T070.18 two admins: one review, one decision, one notification", async () => {
      const { id } = (await post(second, { listingId: (await listing()).id }))
        .body.data;
      const statuses = (rs) => rs.map((r) => r.status).sort();
      expect(
        statuses(await Promise.all([review(id), review(id, other)])),
      ).toEqual([200, 409]);
      expect(
        statuses(
          await Promise.all([
            decide(id, "RESOLVED"),
            decide(id, "REJECTED", "Không vi phạm", other),
          ]),
        ),
      ).toEqual([200, 409]);
      expect(await db.audit.count({ where: { targetId: id } })).toBe(2);
      expect(await db.notification.count({ where: { targetId: id } })).toBe(1);
    });
  },
);
