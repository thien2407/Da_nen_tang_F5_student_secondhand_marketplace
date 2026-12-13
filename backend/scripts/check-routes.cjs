const {
    paths,
  } = require("../../specs/001-student-marketplace/contracts/openapi.json"),
  assert = require("node:assert/strict");
const routers = [
  "auth/controller",
  "catalog/controller",
  "listings/controller",
  "listings/media",
  "moderation/controller",
].map((name, i) =>
  require("../dist/modules/" + name)[
    [
      "authRouter",
      "catalogRouter",
      "listingRouter",
      "mediaRouter",
      "moderationRouter",
    ][i]
  ]({}, () => {}, "test-only"),
);
routers.push(
  ...Object.values(
    require("../dist/communication").communication({}, "test-only"),
  ),
);
routers.push(require("../dist/modules/ai/controller").aiRouter({}, "test-only"));
const seen = new Set();
for (const router of routers)
  for (const { route } of router.stack) {
    if (!route) continue;
    const path = route.path.replace(/:(\w+)/g, "{$1}");
    for (const method of Object.keys(route.methods)) {
      assert(paths[path]?.[method], method + " " + path);
      seen.add(method + " " + path);
    }
  }
console.log(
  seen.size,
  "Express method/path pairs matched. Unmounted operations:",
  Object.entries(paths).flatMap(([p, ops]) =>
    Object.keys(ops)
      .filter(
        (m) =>
          /^(get|patch|post|put|delete)$/.test(m) && !seen.has(m + " " + p),
      )
      .map((m) => m + " " + p),
  ).length,
);

assert.equal(seen.size,72);
