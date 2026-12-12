const { createApp } = require("../dist/app.js");
const { createLogger } = require("../dist/infrastructure/logger.js");
const request = require("supertest");

test("HTTP logs contain only operational fields and match the response", async () => {
  const lines = [];
  const log = createLogger({ write: line => lines.push(line) });
  const response = await request(createApp(log))
    .post("/private-value?test=private-value")
    .set("X-Test", "private-value")
    .send({ message: "private-value" })
    .expect(404);
  expect(lines).toHaveLength(1);
  expect(lines[0]).not.toContain("private-value");
  expect(JSON.parse(lines[0])).toMatchObject({
    requestId: response.body.requestId, status: 404, module: "http",
    durationMs: expect.any(Number), code: "NOT_FOUND"
  });
});
