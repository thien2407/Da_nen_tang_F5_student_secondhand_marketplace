const test = require("node:test");
const assert = require("node:assert/strict");
const { summarize } = require("./ai-metrics.cjs");

function line(id, overrides = {}) {
  return JSON.stringify({ module: "http", msg: "response", requestId: String(id),
    platform: "web", aiTask: "search", durationMs: id, status: 200,
    providerCalls: 1, ...overrides });
}

test("nearest rank excludes usage and errors but retains failed provider calls", async () => {
  const lines = Array.from({ length: 20 }, (_, i) => line(20 - i));
  lines.push(line(21, { aiTask: "usage", providerCalls: 0 }),
    line(22, { status: 504, providerCalls: 2, durationMs: 15000 }),
    line(23, { platform: "android", status: 429, providerCalls: 0 }));
  const { metrics, requests } = await summarize(lines, "warm");
  assert.equal(requests, 23);
  assert.deepEqual(metrics["web/all-generation"], {
    successes: 20, providerCalls: 22, errors: { 504: 1 }, serverP95Ms: 19 });
  assert.equal(metrics["android/search"].serverP95Ms, null);
  assert.equal(metrics["web/usage"].providerCalls, 0);
});

test("reject missing data, bad windows, corrupt or repeated logs without echoing input", async () => {
  await assert.rejects(summarize([], "cold"), /No AI data/);
  await assert.rejects(summarize([line(1)]), /Specify/);
  await assert.rejects(summarize(["private"], "cold"), /^Error: Invalid NDJSON$/);
  await assert.rejects(summarize([line(1), line(1)], "cold"), /duplicate/);
  await assert.rejects(summarize([line(1, { platform: "private" })], "warm"), /Invalid/);
});

test("real Express and Pino records preserve platform without exporting request data", async () => {
  const { createApp } = require("../dist/app");
  const { createLogger } = require("../dist/infrastructure/logger");
  const { aiRouter } = require("../dist/modules/ai/controller");
  const lines = [];
  const log = createLogger({ write: value => lines.push(value) });
  const app = createApp(log, { ai: aiRouter({}, "fixture", null) });
  await require("supertest")(app).post("/api/v1/ai/search")
    .set("X-Platform", "android").send({ query: "private" }).expect(401);
  const report = await summarize(lines, "cold");
  assert.equal(report.window, "cold");
  assert.deepEqual(report.metrics["android/search"].errors, { 401: 1 });
  assert.doesNotMatch(JSON.stringify(report), /private|requestId/);
});
