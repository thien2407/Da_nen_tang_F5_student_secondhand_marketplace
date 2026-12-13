const assert = require("node:assert/strict");
const { createProvider } = require("../dist/modules/ai/geminiClient");
const { interpret } = require("../dist/modules/ai/intent");
const { aiSettings } = require("../dist/modules/ai/config");
const settings = aiSettings({
  AI_ENABLED: "true",
  GEMINI_API_KEY: "fixture-only".repeat(3),
  GEMINI_MODEL: "gemini-3.1-flash-lite",
  AI_DAILY_LIMIT: "20",
  AI_TIMEOUT_MS: "15000",
  AI_PROVIDER_DAILY_LIMIT: "3",
});
assert(settings);
let count = 0;
async function transport(url, init) {
  count++;
  assert.match(String(url), /gemini-3.1-flash-lite:generateContent/);
  const body = JSON.parse(init.body);
  assert.equal(body.generationConfig.responseMimeType, "application/json");
  assert.ok(body.generationConfig.responseJsonSchema.properties.keyword);
  assert.ok(body.systemInstruction);
  assert.ok(!init.body.includes("person@example.test"));
  if (count > 1)
    return Response.json(
      { error: { message: "quota", code: 429 } },
      { status: 429 },
    );
  return Response.json({
    candidates: [
      { content: { parts: [{ text: JSON.stringify({ keyword: "bàn" }) }] } },
    ],
  });
}
async function check() {
  const provider = createProvider(settings, transport);
  const call = () =>
    interpret(
      provider,
      new AbortController().signal,
      "Tìm bàn person@example.test",
      [],
    );
  assert.deepEqual(await call(), { keyword: "bàn" });
  await assert.rejects(call(), (e) => e.status === 429);
  assert.equal(count, 2);
  console.log("PASS real SDK serialization, mocked HTTP, 429 without replay");
}
check().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
