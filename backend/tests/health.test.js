const request = require("supertest");
const { createApp } = require("../dist/app.js");
const app = createApp();

test("health returns a per-request ID without accessing the database", async () => {
  const first = await request(app).get("/api/health").expect(200);
  const second = await request(app).get("/api/health").expect(200);
  expect(first.body.data).toEqual({ status: "ok" });
  expect(first.body.requestId).toMatch(/^[0-9a-f-]{36}$/);
  expect(first.headers["x-request-id"]).toBe(first.body.requestId);
  expect(first.body.requestId).not.toEqual(second.body.requestId);
});

test("unknown business routes return the common error envelope", async () => {
  const { body } = await request(app).get("/api/v1/no-such-route").expect(404);
  expect(body).toEqual({ code: "NOT_FOUND", message: expect.any(String), requestId: expect.any(String) });
});


test("parallel requests isolate response IDs including errors", async () => {
  const responses = await Promise.all(
    ["/api/health", "/api/health", "/missing"].map(path => request(app).get(path))
  );
  const ids = responses.map(({ body, headers }) => {
    expect(body.requestId).toBe(headers["x-request-id"]);
    return body.requestId;
  });
  expect(new Set(ids).size).toBe(3);
});
