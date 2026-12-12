const test = require("node:test");
const assert = require("node:assert/strict");

test("feature registry matches actual feature folders", async () => {
  const { features } = await import("../src/app/bootstrap/features.ts");
  const dirs = require("node:fs").readdirSync("src/features", {
    withFileTypes: true,
  });
  assert.deepEqual(
    Object.keys(features).sort(),
    dirs
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort(),
  );
});

test("mock is offline and invalid live responses never fall back to mock", async () => {
  const { categories } =
    await import("../src/features/catalog/data/categories.ts");
  const api = { get: async () => ({ data: {} }) };
  assert.equal((await categories(api, "mock").categories())[0].name, "Sách");
  await assert.rejects(categories(api, "http").categories());
});

test("API reads current session for each request", async () => {
  const { createApiClient } = await import("../src/core/api/client.ts");
  let token = "fixture";
  const api = createApiClient("https://example.test", () => token);
  api.defaults.adapter = async (config) => ({
    data: config.headers.get("Authorization"),
  });
  assert.equal((await api.get("/me")).data, "Bearer fixture");
  token = null;
  assert.equal((await api.get("/me")).data, undefined);
});

test("rotation preserves filters and logout forgets credentials", async () => {
  const { createAppState } = await import("../src/app/providers/state.ts");
  const state = createAppState();
  state.setSession("a", "one");
  state.filters.setState({ search: "sách" });
  state.setSession("a", "two");
  assert.equal(state.filters.getState().search, "sách");
  assert.equal(state.token(), "two");
  state.changeAccount(null);
  assert.equal(state.token(), null);
});

test("initialize SQLite twice and roll back failed setup", async () => {
  const { DatabaseSync } = require("node:sqlite");
  const { initialize } = await import("../src/core/database/initialize.ts");
  const { draftSchema } =
    await import("../src/features/drafts/data/draftSchema.ts");
  const db = new DatabaseSync(":memory:");
  const storage = {
    openDatabase: async () => ({ execAsync: async (sql) => db.exec(sql) }),
  };
  await initialize(storage, draftSchema);
  await initialize(storage, draftSchema);
  await assert.rejects(initialize(storage, "DROP TABLE drafts; BAD SQL;"));
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM drafts").get().n, 0);
  assert.equal(await initialize(null, draftSchema), null);
  db.close();
});

test("late initial connectivity cannot override a newer event", async () => {
  const { monitor } = await import("../src/core/network/monitor.ts");
  let emit,
    removed = false;
  const states = [];
  const stop = monitor(
    {
      addNetworkStateListener(fn) {
        emit = fn;
        return {
          remove() {
            removed = true;
          },
        };
      },
      async getNetworkStateAsync() {
        return { isConnected: true };
      },
    },
    (online) => states.push(online),
  );
  emit({ isConnected: false });
  await Promise.resolve();
  emit({ isConnected: true, isInternetReachable: false });
  emit({ isConnected: true });
  stop();
  emit({ isConnected: false });
  assert.deepEqual(states, [false, false, true]);
  assert.ok(removed);
});

test("light palette follows design and dark mode swaps surfaces", async () => {
  const { colors, palette } = await import("../src/shared/theme/colors.ts");
  assert.deepEqual(colors, require("../../docs/design/tokens.json").palette);
  assert.equal(palette(null).paper, colors.paper);
  assert.notEqual(palette("light").paper, palette("dark").paper);
  assert.notEqual(palette("dark").ink, palette("dark").card);
  assert.equal(require("../app.json").expo.userInterfaceStyle, "automatic");
});

test("guest can open a product without losing the search term", async () => {
  const { browse } = await import("../src/features/catalog/data/browse.ts");
  const { createAppState } = await import("../src/app/providers/state.ts");
  const state = createAppState();
  state.filters.setState({ search: "bàn" });
  const repo = browse(null, "mock");
  const [item] = await repo.search(state.filters.getState().search);
  assert.equal((await repo.detail(item.id)).title, item.title);
  assert.equal(state.filters.getState().search, "bàn");
  assert.deepEqual(await repo.search("missing"), []);
  await assert.rejects(repo.detail("../invalid"));
});
