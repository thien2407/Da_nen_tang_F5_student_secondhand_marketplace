const test = require("node:test"),
  assert = require("node:assert/strict");
test("staging forwards only auth paths", () => {
  const r = require("../vercel.json").rewrites.filter((x) =>
    x.source.startsWith("/api"),
  );
  assert.deepEqual(r, [
    {
      source: "/api/v1/auth/:path*",
      destination:
        "https://da-nen-tang-f5-student-secondhand.onrender.com/api/v1/auth/:path*",
    },
  ]);
});
test("FE03 only staging Web uses the auth proxy", async () => {
  const { createApiClient } = await import("../src/core/api/client.ts");
  const origin = "https://da-nen-tang-f5-student-secondhand.onrender.com",
    web = "https://vku-market-web-staging.vercel.app";
  const client = createApiClient(origin);
  client.defaults.adapter = async (config) => ({
    config,
    data: config.baseURL,
    status: 200,
    statusText: "OK",
    headers: {},
  });
  try {
    global.window = { location: new URL(web) };
    for (const path of ["/auth/login", "/auth/refresh", "/auth/logout"])
      assert.equal((await client.post(path)).data, web + "/api/v1");
    assert.equal((await client.get("/listings")).data, origin + "/api/v1");
  } finally {
    delete global.window;
  }
  assert.equal((await client.post("/auth/refresh")).data, origin + "/api/v1");
});
