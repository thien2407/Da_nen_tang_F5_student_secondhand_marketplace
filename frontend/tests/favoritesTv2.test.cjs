const { test } = require("node:test");
const assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const {
  favoritesSchema,
  sqliteFavorites,
} = require("../src/features/favorites/data/sqlite.ts");
const {
  favoriteSync,
} = require("../src/features/favorites/domain/useCases.ts");

function setup(t) {
  const connection = new DatabaseSync(":memory:");
  t.after(() => connection.close());
  connection.exec(favoritesSchema);
  const db = {
    async runAsync(sql, ...args) {
      return connection.prepare(sql).run(...args);
    },
    async getFirstAsync(sql, ...args) {
      return connection.prepare(sql).get(...args) ?? null;
    },
    async getAllAsync(sql, ...args) {
      return connection.prepare(sql).all(...args);
    },
    async withExclusiveTransactionAsync(work) {
      connection.exec("BEGIN IMMEDIATE");
      try {
        await work(db);
        connection.exec("COMMIT");
      } catch (error) {
        connection.exec("ROLLBACK");
        throw error;
      }
    },
  };
  return sqliteFavorites(db);
}

const listing = { id: "p", title: "Bàn học", priceVnd: 10 };
const change = (version, revision, present = true) => ({
  listingId: listing.id,
  present,
  version,
  revision,
  deletedAt: null,
});

test("favorite intent is durable, ordered and scoped by account", async (t) => {
  const store = setup(t);
  await store.enqueue("alice", "first", "p", true, listing);
  await store.enqueue("alice", "second", "p", false);
  const view = await store.items("alice");
  assert.equal(view[0].present, false);
  assert.equal(view[0].status, "PENDING");
  assert.deepEqual(await store.items("bob"), []);
  assert.equal(await store.claim("bob", 100), null);
  const first = await store.claim("alice", 100);
  assert.equal(first.operationId, "first");
  assert.equal(first.baseVersion, 0);
  await store.acknowledge("alice", "first", change(1, "9007199254740993"));
  const second = await store.claim("alice", 100);
  assert.equal(second.operationId, "second");
  assert.equal(second.baseVersion, 1);
});

test("temporary failure keeps operation ID and version after a newer pull", async (t) => {
  const store = setup(t);
  let now = 1000,
    sends = 0;
  const received = [];
  const sync = favoriteSync(
    store,
    {
      async changes(_account, checkpoint) {
        return { items: sends ? [change(1, "1")] : [], nextCursor: null };
      },
      async set(_account, _id, input) {
        received.push(input);
        if (++sends === 1)
          throw Object.assign(new Error("timeout"), { code: "NETWORK" });
        return { present: true, version: 1, revision: "1" };
      },
    },
    () => now,
  );
  const { signal } = new AbortController();
  await store.enqueue("alice", "same", "p", true);
  await sync("alice", signal);
  assert.equal(await store.claim("alice", now + 500), null);
  assert.equal((await store.items("alice"))[0].error, "NETWORK");
  now += 1000;
  await sync("alice", signal);
  assert.deepEqual(received, [
    { operationId: "same", present: true, version: 0 },
    { operationId: "same", present: true, version: 0 },
  ]);
  assert.equal((await store.items("alice"))[0].status, "SYNCED");
});

test("manual resolution creates a replacement operation with server version", async (t) => {
  const store = setup(t);
  await store.enqueue("alice", "stale", "p", true);
  await store.claim("alice", 1);
  await store.reject("alice", "stale", {
    code: "VERSION_CONFLICT",
    current: change(4, "4", false),
  });
  assert.equal(await store.claim("alice", 100000), null);
  await store.retry("alice", "stale", "replacement");
  const queued = await store.claim("alice", 100000);
  assert.equal(queued.operationId, "replacement");
  assert.equal(queued.baseVersion, 4);
  await store.applyPage("alice", [
    change(3, "3", true),
    change(5, "11", false),
  ]);
  assert.equal(await store.checkpoint("alice"), "11");
  assert.equal(await store.checkpoint("bob"), "0");
});

test("viewed listings expire after 30 days and remain account scoped", async (t) => {
  const store = setup(t);
  const thirtyDays = 30 * 86400000;
  await store.saveViewed("alice", listing, 0);
  assert.deepEqual(await store.viewed("alice", thirtyDays - 1), [listing]);
  assert.deepEqual(await store.viewed("bob", 1), []);
  assert.deepEqual(await store.viewed("alice", thirtyDays), []);
});

test("removing an unavailable listing clears its snapshot without touching another owner or queued intent", async (t) => {
  const store = setup(t);
  await store.saveViewed("alice", listing);
  await store.saveViewed("bob", listing);
  await store.enqueue("alice", "queued", listing.id, true, listing);
  await store.removeListingSnapshot("alice", listing.id);
  assert.deepEqual(await store.viewed("alice"), []);
  assert.deepEqual(await store.viewed("bob"), [listing]);
  assert.equal((await store.items("alice"))[0].snapshot, null);
  assert.equal((await store.claim("alice", Date.now())).operationId, "queued");
});

test("removed listing cannot block a later valid favorite", async (t) => {
  const store = setup(t),
    sent = [];
  await store.enqueue("a", "one", "gone", true);
  await store.enqueue("a", "two", "valid", true);
  await favoriteSync(store, {
    changes: async () => ({ items: [], nextCursor: null }),
    set: async (_, id) => {
      sent.push(id);
      if (id === "gone")
        throw Object.assign(new Error(), { code: "NOT_FOUND", status: 404 });
      return { present: true, revision: "1", version: 1 };
    },
  })("a", new AbortController().signal);
  assert.deepEqual(sent, ["gone", "valid"]);
  assert.equal(await store.claim("a", 1), null);
});

test("new device hydrates missing snapshot only once", async (t) => {
  const store = setup(t);
  await store.applyPage("alice", [change(1, "1")]);
  let calls = 0;
  for (let i = 0; i < 2; i++)
    await store.hydrate(
      "alice",
      async () => {
        calls++;
        return listing;
      },
      new AbortController().signal,
    );
  assert.equal(calls, 1);
  assert.deepEqual((await store.items("alice"))[0].snapshot, listing);
  assert.deepEqual(await store.items("bob"), []);
});
