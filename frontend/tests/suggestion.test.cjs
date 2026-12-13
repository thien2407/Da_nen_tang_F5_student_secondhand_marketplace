const test = require("node:test"),
  assert = require("node:assert/strict"),
  { suggest } = require("../src/features/ai/domain/suggestion.ts");
test("offer only mapped active categories above threshold without mutating a manual selection", () => {
  const c = Object.freeze({ name: "Sách", id: "a" }),
    labels = [{ text: "Book", confidence: 0.85 }];
  assert.equal(suggest(labels, [c]), c);
  assert.equal(suggest(labels, []), null);
  assert.equal(suggest([{ text: "Book", confidence: 0.74 }], [c]), null);
  assert.equal(suggest([{ text: "Laptop", confidence: 0.9 }], [c]), null);
});

test("mock catalog works without HTTP", async () => {
  const { browse } = require("../src/features/catalog/data/browse.ts");
  const repo = browse(
    {
      get() {
        throw Error("unexpected network");
      },
    },
    "mock",
  );
  assert.equal((await repo.search(" BÀN ")).length, 1);
  assert.equal((await repo.search("no match")).length, 0);
});

test("paging preserves combined filters", async () => {
  const { browse } = require("../src/features/catalog/data/browse.ts");
  const input = { q: "abc", minPrice: 10, categoryId: "books", cursor: "next" };
  const repo = browse(
    {
      get: async (path, { params }) => {
        assert.equal(path, "/listings");
        assert.deepEqual(params, input);
        return { data: { data: { items: [] }, meta: { nextCursor: null } } };
      },
    },
    "http",
  );
  assert.equal((await repo.page(input)).nextCursor, null);
});
