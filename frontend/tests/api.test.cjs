const { test } = require("node:test");
const assert = require("node:assert/strict");

test("API client uses v1, preserves request ID and exposes structured errors", async () => {
  const { createApiClient } = await import("../src/core/api/client.ts");
  const { AxiosError } = await import("axios");
  const client = createApiClient("https://example.invalid/");
  assert.equal(client.getUri({ url: "/listings" }), "https://example.invalid/api/v1/listings");
  assert.throws(() => createApiClient("bad"));
  client.defaults.adapter = async (config) => {
    assert.equal(config.headers.get("Idempotency-Key"), "key1");
    throw new AxiosError("internal", "ERR_BAD_REQUEST", config, null, {
      status: 409, data: { code: "CONFLICT", message: "Changed", requestId: "r1" },
    });
  };
  await assert.rejects(client.post("/listings", {}, { headers: { "Idempotency-Key": "key1" } }),
    { code: "CONFLICT", requestId: "r1", status: 409 });
  client.defaults.adapter = async () => { throw new AxiosError("offline", "ERR_NETWORK"); };
  await assert.rejects(client.get("/me"), { code: "NETWORK" });
});
