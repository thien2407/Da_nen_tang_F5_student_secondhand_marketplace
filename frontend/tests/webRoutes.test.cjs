const { test } = require("node:test"),
  assert = require("node:assert/strict");
const {
  linking: { config },
} = require("../src/app/navigation/routes.ts");
const {
    getPathFromState,
  } = require("../node_modules/@react-navigation/core/lib/module/getPathFromState.js"),
  {
    getStateFromPath,
  } = require("../node_modules/@react-navigation/core/lib/module/getStateFromPath.js");
test("F02-04 URL round trips and hosting rewrites", () => {
  for (const [name, path, id] of [
    ["Favorites", "/favorites"],
    ["Chat", "/chat"],
    ["Chat", "/chat/abc", "abc"],
    ["Notices", "/notifications"],
  ]) {
    const url = getPathFromState(
      { routes: [{ name, params: id ? { id } : undefined }] },
      config,
    );
    assert.equal(url, path);
    const route = getStateFromPath(url, config).routes.at(-1);
    assert.equal(route.name, name);
    assert.equal(route.params?.id, id);
    assert.ok(
      require("../vercel.json").rewrites.some(
        (r) =>
          r.source === (id ? "/chat/:path*" : path) &&
          r.destination === "/index.html",
      ),
    );
  }
});
