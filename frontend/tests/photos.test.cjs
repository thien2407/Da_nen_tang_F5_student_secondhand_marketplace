const test = require("node:test");
const assert = require("node:assert/strict");
test("photo MIME and 5 MB input threshold", async () => {
  const { validatePhoto } = await import("../src/core/api/photoRules.ts");
  for (const type of ["image/jpeg", "image/png", "image/webp"])
    validatePhoto(type, 5242880);
  assert.throws(() => validatePhoto("image/png", 5242881));
  assert.throws(() => validatePhoto("image/gif", 1024));
  assert.throws(() => validatePhoto("image/png", 0));
});
