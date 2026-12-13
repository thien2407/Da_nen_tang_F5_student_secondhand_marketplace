const request = require("supertest");
const { Router } = require("express");
const { moduleRouter } = require("../dist/modules");
const { createApp } = require("../dist/app");

const catalog = Router().get("/sample", (_req, res) => res.sendStatus(204));
test("registered controllers receive relative paths", async () => {
  const app = require("express")().use(moduleRouter({ catalog }));
  await request(app).get("/sample").expect(204);
});

test("business endpoints are versioned", async () => {
  const app = createApp(undefined, { catalog });
  await request(app).get("/api/v1/sample").expect(204);
  await request(app).get("/sample").expect(404);
});

const { success } = require("../dist/shared/http");
test("created response includes correlation ID", async () => {
  const auth = Router().post("/sample", (_req, res) =>
    success(res, { ok: true }, 201),
  );
  const { body, headers } = await request(createApp(undefined, { auth }))
    .post("/api/v1/sample")
    .expect(201);
  expect(body).toEqual({
    data: { ok: true },
    requestId: headers["x-request-id"],
  });
});

test("bad JSON and controller exceptions are normalized", async () => {
  const auth = Router().post("/sample", () => {
    throw Error("internal details");
  });
  const app = createApp(undefined, { auth });
  await request(app).post("/api/v1/sample").type("json").send("{").expect(400);
  const res = await request(app).post("/api/v1/sample").expect(500);
  expect(res.text).not.toContain("internal details");
  expect(res.body.code).toBe("INTERNAL_ERROR");
});

const { authenticate } = require("../dist/middleware/authenticate");
const identity = authenticate(async (token) =>
  token === "unknown"
    ? null
    : {
        accountId: "demo",
        role: token === "admin" ? "ADMIN" : "USER",
        status: token === "disabled" ? "DISABLED" : "ACTIVE",
      },
);
test("only active verified principals reach a controller", async () => {
  const auth = Router().get("/session", identity, (_req, res) =>
    success(res, res.locals.actor.accountId),
  );
  const app = createApp(undefined, { auth });
  for (const [token, status] of [
    ["", 401],
    ["unknown", 401],
    ["disabled", 403],
    ["user", 200],
  ]) {
    await request(app)
      .get("/api/v1/session")
      .set("Authorization", "Bearer " + token)
      .expect(status);
  }
});

const { authorize } = require("../dist/middleware/authorize");
test("admin access depends on verified role", async () => {
  const auth = Router().get(
    "/admin",
    identity,
    authorize((a) => a.role === "ADMIN"),
    (_req, res) => res.sendStatus(204),
  );
  const app = createApp(undefined, { auth });
  await request(app)
    .get("/api/v1/admin")
    .set("Authorization", "Bearer user")
    .expect(403);
  await request(app)
    .get("/api/v1/admin")
    .set("Authorization", "Bearer admin")
    .expect(204);
});

const { validate } = require("../dist/middleware/validate");
test("controllers receive only parsed fields", async () => {
  const check = validate(({ body }) =>
    body?.name
      ? { data: { name: body.name } }
      : { fields: { name: "required" } },
  );
  const auth = Router().post("/form", check, (_req, res) =>
    success(res, res.locals.input),
  );
  const app = createApp(undefined, { auth });
  const invalid = await request(app).post("/api/v1/form").send({}).expect(400);
  expect(invalid.body.fields).toEqual({ name: "required" });
  const valid = await request(app)
    .post("/api/v1/form")
    .send({ name: "A", extra: true })
    .expect(200);
  expect(valid.body.data).toEqual({ name: "A" });
});

test("media service scopes provider operations to owner and purpose", async () => {
  const { mediaService } = require("../dist/infrastructure/media");
  const storage = {
    upload: async (_, key) => ({ providerAssetId: key, format: "png" }),
    read: () => "signed",
    remove: jest.fn(),
  };
  const media = mediaService(storage);
  const scope = { ownerId: "a", purpose: "AVATAR" };
  const asset = await media.upload(scope, Buffer.from("demo"));
  expect(media.read(scope, asset)).toBe("signed");
  expect(() => media.read({ ...scope, ownerId: "b" }, asset)).toThrow();
  await expect(
    media.remove({ ...scope, purpose: "CHAT" }, asset),
  ).rejects.toThrow();
  expect(storage.remove).not.toHaveBeenCalled();
  await media.remove(scope, asset);
  expect(storage.remove).toHaveBeenCalledTimes(1);
});

test("email links encode tokens, distinguish purposes and surface delivery failures", async () => {
  const { emailService } = require("../dist/infrastructure/email");
  const send = jest
    .fn()
    .mockResolvedValue({ data: { id: "sent" }, error: null });
  const mail = emailService("app@example.test", "https://example.test", send);
  for (const purpose of ["EMAIL_VERIFICATION", "PASSWORD_RESET"])
    expect(await mail("demo@example.test", purpose, "a&b")).toBe("sent");
  expect(send.mock.calls[0][0].text).toContain("account/verify?token=a%26b");
  expect(send.mock.calls[1][0].text).toContain("account/reset?token=a%26b");
  send.mockResolvedValue({ error: true });
  await expect(
    mail("demo@example.test", "PASSWORD_RESET", "demo"),
  ).rejects.toThrow();
});

test("H10.21.01 production requires a custom sender", () => {
  const { resendEmail } = require("../dist/infrastructure/email");
  const old = process.env.APP_ENV;
  try {
    process.env.APP_ENV = "production";
    const make = from => resendEmail("test", from, "https://example.test");
    expect(() => make("onboarding@resend.dev")).toThrow(/MAIL_FROM/);
    expect(() => make("")).toThrow(/MAIL_FROM/);
    expect(typeof make("hello@mail.example.test")).toBe("function");
  } finally {
    if (old === undefined) delete process.env.APP_ENV;
    else process.env.APP_ENV = old;
  }
});

test("H10.21.05 bounded retry, same key, redacted failures and no replay on 403", async () => {
  const { emailService } = require("../dist/infrastructure/email");
  const log = jest.spyOn(console, "warn").mockImplementation(() => {});
  try {
    const send = jest.fn().mockRejectedValueOnce(Error("secret"))
      .mockResolvedValueOnce({ data: { id: "ok" } })
      .mockResolvedValue({ error: { statusCode: 403, message: "secret" } });
    const mail = emailService("app@example.test", "https://example.test", send);
    const run = () => mail("private@example.test", "PASSWORD_RESET", "secret");
    expect(await run()).toBe("ok");
    expect(send.mock.calls[0][1].idempotencyKey).toBe(send.mock.calls[1][1].idempotencyKey);
    await expect(run()).rejects.toThrow("Email delivery failed");
    expect(send).toHaveBeenCalledTimes(3);
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/secret|private/);
  } finally { log.mockRestore(); }
});

test("H10.26.01 distinguish environments and preserve the exact verification URL", async () => {
  const { emailService } = require("../dist/infrastructure/email");
  const send = jest.fn(async () => ({data: {id:"sent"}}));
  const token = "A_-".repeat(14) + "c";
  for (const origin of ["https://localhost", "https://example.test"]) {
    await emailService("test@example.test",origin,send)("to@example.test","EMAIL_VERIFICATION",token);
    const message = send.mock.calls.at(-1)[0];
    expect(message.subject.includes("(local)")).toBe(origin.endsWith("localhost"));
    expect(message.text).toContain(new URL(origin).host);
    expect(message.text.split("\n").at(-1)).toBe(origin+"/account/verify?token="+token);
  }
});
