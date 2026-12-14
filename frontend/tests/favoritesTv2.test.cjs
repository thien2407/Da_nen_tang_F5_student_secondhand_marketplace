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
    {
      operationId: "same",
      present: true,
      version: 0,
      deviceId: received[0].deviceId,
      sequence: 1,
    },
    {
      operationId: "same",
      present: true,
      version: 0,
      deviceId: received[0].deviceId,
      sequence: 1,
    },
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
        return { ...listing, description: "details" };
      },
      new AbortController().signal,
    );
  assert.equal(calls, 1);
  assert.deepEqual((await store.items("alice"))[0].snapshot, {
    ...listing,
    description: "details",
  });
  assert.deepEqual(await store.items("bob"), []);
});

test("add then remove a gone listing drains both 404s before another listing", async (t) => {
  const s = setup(t),
    sent = [];
  await s.enqueue("a", "1", "gone", true);
  await s.enqueue("a", "2", "gone", false);
  await s.enqueue("a", "3", "live", true);
  await s.enqueue("b", "4", "gone", true);
  await favoriteSync(s, {
    changes: async () => ({ items: [], nextCursor: null }),
    set: async (_, id, m) => {
      sent.push(m.operationId);
      if (id === "gone")
        throw Object.assign(Error(), { status: 404, code: "NOT_FOUND" });
      return { version: 1, revision: "1", present: true };
    },
  })("a", new AbortController().signal);
  assert.deepEqual(sent, ["1", "2", "3"]);
  assert.deepEqual(
    (await s.items("a")).map((i) => i.listingId),
    ["live"],
  );
  assert.equal((await s.claim("b", 0)).operationId, "4");
});
test("expired session preserves a claim until reauthentication, forbidden is not discarded", async (t) => {
  const s = setup(t);
  await s.enqueue("a", "one", "p", true);
  let status = 401;
  const run = favoriteSync(s, {
    changes: async () => ({ items: [], nextCursor: null }),
    set: async () => {
      throw Object.assign(Error(), {
        status,
        code: status === 401 ? "UNAUTHENTICATED" : "FORBIDDEN",
      });
    },
  });
  await assert.rejects(run("a", new AbortController().signal));
  assert.equal((await s.claim("a", 0)).operationId, "one");
  status = 403;
  await run("a", new AbortController().signal);
  assert.equal((await s.items("a"))[0].error, "FORBIDDEN");
  assert.equal(await s.nextRetryAt("a"), null);
});

test("saved status refresh without delta clears stale details and respects owner", async (t) => {
  const s = setup(t),
    signal = new AbortController().signal;
  for (const id of ["a", "b"]) {
    await s.applyPage(id, [change(1, "1")]);
    await s.saveViewed(id, listing);
  }
  for (const state of ["SOLD", "UNAVAILABLE", "DELETED"]) {
    await s.refreshAvailability("a", new Map([["p", state]]), signal);
    assert.equal(
      (await s.items("a"))[0]?.availability,
      state === "DELETED" ? undefined : state,
    );
    assert.equal((await s.viewed("a")).length, state === "SOLD" ? 1 : 0);
    assert.equal(await s.checkpoint("a"), "1");
    assert.equal((await s.viewed("b")).length, 1);
  }
});

test("card hydration preserves newer viewed details and repeated toggles", async (t) => {
  const s = setup(t),
    full = { ...listing, description: "full", cachedUri: "file://photo" };
  await s.enqueue("a", "1", "p", true, listing);
  await s.applyPage("a", [change(1, "1")]);
  let count = 0;
  await s.hydrate(
    "a",
    async () => {
      count++;
      await s.saveViewed("a", full);
      return { ...full, description: "old" };
    },
    new AbortController().signal,
  );
  assert.equal(count, 1);
  await s.enqueue("a", "2", "p", false, listing);
  await s.enqueue("a", "3", "p", true, listing);
  assert.deepEqual((await s.items("a"))[0].snapshot, full);
});

test("native cover index uses actual reads, pins queued and saved covers by owner", async (t) => {
  const s = setup(t),
    item = { ...listing, cachedUri: "file://cover" };
  await s.saveViewed("a", item, 123);
  await s.touchCover("b", item.cachedUri, 15);
  await s.enqueue("a", "op", "p", true, item);
  assert.deepEqual((await s.coverIndex()).get("a|file://cover"), {
    pinned: true,
    lastUsed: 123,
  });
  await s.acknowledge("a", "op", change(1, "1"));
  await s.touchCover("a", item.cachedUri, 456);
  assert.deepEqual((await s.coverIndex()).get("a|file://cover"), {
    pinned: true,
    lastUsed: 456,
  });
  assert.equal((await s.coverIndex()).get("b|file://cover").pinned, false);
  await s.applyPage("a", [change(2, "2", false)]);
  assert.equal((await s.coverIndex()).get("a|file://cover").pinned, false);
});

test("retry incomplete cover even with an existing description", async (t) => {
  const s = setup(t),
    snap = { ...listing, description: "details", photoIds: ["cover"] };
  await s.applyPage("a", [change(1, "1")]);
  await s.saveViewed("a", snap);
  await s.hydrate(
    "a",
    async () => ({ ...snap, cachedUri: "file://cover" }),
    new AbortController().signal,
  );
  assert.equal((await s.items("a"))[0].snapshot.cachedUri, "file://cover");
});

test("concurrent favorite taps share one write per owner and listing and release on error", async () => {
  const {
    writeFavorite,
  } = require("../src/features/favorites/data/writeLock.ts");
  let calls = 0;
  const save = async () => {
    calls++;
  };
  await Promise.all([
    ...Array.from({ length: 10 }, () => writeFavorite("a", "p", save)),
    writeFavorite("b", "p", save),
    writeFavorite("a", "q", save),
  ]);
  assert.equal(calls, 3);
  await assert.rejects(
    writeFavorite("a", "p", async () => {
      throw Error();
    }),
  );
  await writeFavorite("a", "p", save);
  assert.equal(calls, 4);
});

test("viewed only unavailable item removed without affecting other accounts", async (t) => {
  const s = setup(t);
  for (const id of ["a", "b"]) await s.saveViewed(id, listing);
  await s.refreshAvailability(
    "a",
    new Map([["p", "UNAVAILABLE"]]),
    new AbortController().signal,
  );
  assert.equal((await s.viewed("a")).length, 0);
  assert.equal((await s.viewed("b")).length, 1);
});

test("resolving a conflict by accepting server unblocks the next ID only for the right owner", async (t) => {
  const s = setup(t);
  await s.enqueue("a", "first", "p", true);
  await s.enqueue("a", "next", "q", true);
  await s.claim("a", 0);
  await s.reject("a", "first", {
    code: "VERSION_CONFLICT",
    current: change(2, "2", false),
  });
  await s.acceptServer("b", "first");
  assert.equal(await s.claim("a", 1), null);
  await s.acceptServer("a", "first");
  assert.equal((await s.claim("a", 2)).operationId, "next");
  assert.equal((await s.items("a")).length, 1);
});

test("broken cover recovery drops the stale URI only and keeps offline details", async (t) => {
  const s = setup(t);
  await s.applyPage("a", [change(1, "1")]);
  await s.saveViewed("a", {
    ...listing,
    description: "ok",
    cachedUri: "file://old",
  });
  await s.clearMissingCover("a", "p", "other");
  assert.ok((await s.viewed("a"))[0].cachedUri);
  await s.clearMissingCover("a", "p", "file://old");
  assert.equal((await s.viewed("a"))[0].cachedUri, undefined);
  assert.equal((await s.items("a"))[0].snapshot.description, "ok");
});

test("H13.38 permanent operation collision retries with fresh ID or cancels without losing next item", async (t) => {
  const s = setup(t),
    signal = new AbortController().signal,
    calls = [];
  await s.enqueue("a", "one", "p", true);
  await s.enqueue("a", "two", "q", true);
  const sync = favoriteSync(s, {
    changes: async () => ({ items: [] }),
    set: async (_, id, m) => {
      calls.push(m.operationId);
      assert.equal(m.sequence, calls.length);
      throw { status: 409, code: "IDEMPOTENCY_CONFLICT" };
    },
  });
  await sync("a", signal);
  assert.ok((await s.items("a")).find((x) => x.blocked));
  await s.retry("a", "one", "fresh");
  await sync("a", signal);
  assert.deepEqual(calls, ["one", "fresh"]);
  await s.acceptServer("a", "fresh");
  assert.equal((await s.claim("a", 1)).operationId, "two");
});

test("H13.41 invalidate the damaged photo only for its owner and exact URI", () => {
  const {
      damagedCover,
    } = require("../src/features/favorites/data/photoCache.ts"),
    a = crypto.randomUUID(),
    file = {
      name: a + "_" + crypto.randomUUID() + ".jpg",
      uri: "cache/broken",
    };
  assert.equal(damagedCover([file], a, file.uri), file);
  assert.equal(damagedCover([file], crypto.randomUUID(), file.uri), undefined);
  assert.equal(damagedCover([file], a, "cache/valid"), undefined);
});

test("H13.42 viewed-only sold retains title, returns to active and is purged when hidden", async (t) => {
  const s = setup(t),
    signal = new AbortController().signal;
  await s.saveViewed("a", listing);
  for (const state of ["SOLD", "ACTIVE", "UNAVAILABLE"]) {
    await s.refreshAvailability("a", new Map([["p", state]]), signal);
    const [item] = await s.viewed("a");
    assert.equal(
      item?.title,
      state === "UNAVAILABLE" ? undefined : listing.title,
    );
    assert.equal(item?.availability, state === "SOLD" ? "SOLD" : undefined);
  }
});

test("H13.43 a rejected offline favorite keeps history until availability is reconciled", async (t) => {
  const {
    savedAvailability,
  } = require("../src/features/favorites/data/api.ts");
  const s = setup(t),
    signal = new AbortController().signal;
  const sold = { ...listing, id: crypto.randomUUID() },
    hidden = { ...listing, id: crypto.randomUUID() };
  for (const item of [sold, hidden]) {
    await s.saveViewed("a", item);
    await s.enqueue("a", crypto.randomUUID(), item.id, true, item);
  }
  await s.saveViewed("b", hidden);
  await favoriteSync(s, {
    changes: async () => ({ items: [], nextCursor: null }),
    set: async () => {
      throw Object.assign(new Error(), { status: 404, code: "NOT_FOUND" });
    },
  })("a", signal);
  assert.equal(await s.claim("a", Date.now()), null);
  assert.deepEqual(await s.items("a"), []);
  async function reconcile(get) {
    const ids = (await s.viewed("a")).map((item) => item.id);
    await s.refreshAvailability(
      "a",
      await savedAvailability({ get }, signal, ids),
      signal,
    );
  }
  await assert.rejects(
    reconcile(async () => {
      throw Error("offline");
    }),
    /offline/,
  );
  assert.equal((await s.viewed("a")).length, 2);
  await reconcile(async (_path, { params }) => {
    if (!params.viewed)
      return { data: { data: { items: [] }, meta: { nextCursor: null } } };
    assert.deepEqual(
      params.viewed.split(",").sort(),
      [sold.id, hidden.id].sort(),
    );
    return {
      data: {
        meta: {
          unavailableViewed: [sold.id, hidden.id],
          soldViewed: [sold.id],
        },
      },
    };
  });
  assert.deepEqual(await s.viewed("a"), [{ ...sold, availability: "SOLD" }]);
  assert.deepEqual(await s.viewed("b"), [hidden]);
});

test("F02-13 stable per installation, independent per account, monotone after ack", async (t) => {
  const a = setup(t),
    b = setup(t);
  for (const s of [a, b]) await s.enqueue("user", "op", "p", true);
  const first = await a.claim("user", 1);
  assert.equal(first.sequence, 1);
  assert.match(first.deviceId, /^[a-f0-9]{32}$/);
  assert.notEqual(first.deviceId, (await b.claim("user", 1)).deviceId);
  await a.acknowledge("user", "op", change(1, "1"));
  await a.enqueue("user", "next", "q", true);
  await a.enqueue("other", "x", "q", true);
  assert.equal((await a.claim("user", 2)).sequence, 2);
  const second = await a.claim("other", 3);
  assert.equal(second.deviceId, first.deviceId);
  assert.equal(second.sequence, 1);
});

test("FE20.02 keep prior sold card but purge unavailable listing",async t=>{
 const s=setup(t), signal=new AbortController().signal;
 await s.enqueue("a","1","p",true,listing);
 await s.refreshAvailability("a",new Map([["p","SOLD"]]),signal);
 assert.equal((await s.items("a"))[0].snapshot.title,listing.title);
 await s.refreshAvailability("a",new Map([["p","UNAVAILABLE"]]),signal);
 assert.equal((await s.items("a"))[0].snapshot,null);
});
