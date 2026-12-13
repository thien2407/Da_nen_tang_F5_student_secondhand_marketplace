const test = require("node:test"),
  assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
test("Preview uses staging API and production does not inherit it", () => {
  const { preview, production } = require("../eas.json").build;
  const result = spawnSync(
    process.execPath,
    [require.resolve("../scripts/check-origin.cjs"), "staging"],
    { env: preview.env },
  );
  assert.equal(result.status, 0);
  assert.equal(
    preview.env.EXPO_PUBLIC_API_ORIGIN,
    "https://da-nen-tang-f5-student-secondhand.onrender.com",
  );
  assert.notEqual(
    production.env.EXPO_PUBLIC_API_ORIGIN,
    preview.env.EXPO_PUBLIC_API_ORIGIN,
  );
});
