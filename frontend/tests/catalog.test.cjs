const test = require("node:test");
const assert = require("node:assert/strict");
test("history isolates accounts, deduplicates, caps and clears", async () => {
  const { searchHistory } =
    await import("../src/features/catalog/data/history.ts");
  const map = new Map(),
    store = {
      getItem: (k) => map.get(k),
      setItem: (k, v) => map.set(k, v),
      removeItem: (k) => map.delete(k),
    };
  const a = searchHistory(store, "a"),
    b = searchHistory(store, "b");
  for (let i = 0; i < 22; i++) await a.add("Book " + i);
  await a.add("book 7");
  await b.add("B");
  assert.equal((await a.list()).length, 20);
  assert.equal((await a.list())[0].query, "book 7");
  await a.clear();
  assert.deepEqual(await a.list(), []);
  assert.equal((await b.list()).length, 1);
});

test("navigation preserves selected filters and offset within session", async () => {
  const { createAppState } = await import("../src/app/providers/state.ts");
  const state = createAppState();
  state.filters.setState({ school: "vku", sort: "price_desc" });
  state.scroll.offset = 244;
  state.selection.setState({ listingId: "one" });
  state.selection.setState({ listingId: null });
  assert.equal(state.filters.getState().school, "vku");
  assert.equal(state.scroll.offset, 244);
  state.changeAccount("another");
  assert.equal(state.scroll.offset, 0);
  assert.equal(state.filters.getState().school, "");
});

test("F02-03 third cover wins without mutating stored order", () => {
  const {
    coverFor,
    galleryFor,
  } = require("../src/features/catalog/domain/Browse.ts");
  const item = { photoIds: ["a", "b", "c"], coverId: "c" };
  assert.equal(coverFor(item), "c");
  assert.deepEqual(galleryFor(item), ["c", "a", "b"]);
  assert.deepEqual(item.photoIds, ["a", "b", "c"]);
  assert.equal(coverFor({ ...item, coverId: "bad" }), "a");
});

test("area preference refreshes active rows without reviving stale listings", async () => {
  const { rankedPage } = require("../src/features/catalog/domain/Browse.ts");
  let available = true,
    calls = 0;
  const browse = {
    page: async (input) => {
      calls++;
      assert.equal(input.maxPrice, "500");
      return {
        items:
          input.area === "X"
            ? available
              ? [{ id: "old" }, { id: "both" }]
              : []
            : [{ id: "other" }, { id: "both" }],
        nextCursor: input.area ? "local" : "all",
      };
    },
  };
  const input = { maxPrice: "500" };
  const first = await rankedPage(browse, input, "X");
  assert.equal(first.nextCursor, "all");
  assert.deepEqual(
    first.items.map((x) => x.id),
    ["old", "both", "other"],
  );
  available = false;
  assert.deepEqual(
    (await rankedPage(browse, input, "X")).items.map((x) => x.id),
    ["other", "both"],
  );
  await rankedPage(browse, { ...input, cursor: "all" }, "X");
  await rankedPage(browse, { ...input, area: "Y" }, "X");
  assert.equal(calls, 6);
});
