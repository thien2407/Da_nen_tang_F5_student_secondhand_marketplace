const assert = require("node:assert/strict"),
  url = new URL(process.argv[2]);
assert(
  url.origin === process.argv[2] &&
    (url.protocol === "https:" || url.hostname === "127.0.0.1"),
);
fetch(url.origin + "/api/health", {
  redirect: "error",
  signal: AbortSignal.timeout(8000),
})
  .then(async (r) => {
    assert.equal(r.status, 200);
    assert.equal((await r.json()).data.status, "ok");
    console.log("Health OK");
  })
  .catch(() => {
    console.error("Health check failed");
    process.exitCode = 1;
  });
