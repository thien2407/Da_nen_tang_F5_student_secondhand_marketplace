const assert = require("node:assert/strict");
const { test } = require("node:test");
const {
  createFavoriteLifecycle,
} = require("../src/features/favorites/data/lifecycle.ts");
const {
  trimFavoritePhotoCache,
} = require("../src/features/favorites/data/photoCache.ts");
const {
  followCommunication,
} = require("../src/features/chat/data/realtime.ts");
const {
  registerPushForSession,
  openPushTarget,
} = require("../src/features/notifications/data/push.ts");

const tick = () => new Promise((resolve) => setImmediate(resolve));

test("offline lifecycle resumes, cancels the old owner, refreshes the right cache and retries", async () => {
  const runs = [];
  const changed = [];
  let unblock;
  let timer;
  const favorite = createFavoriteLifecycle({
    run: async (id, signal) => {
      runs.push({ id, signal });
      if (id === "alice")
        await new Promise((resolve) => {
          unblock = resolve;
        });
    },
    changed: (id) => changed.push(id),
    nextRetryAt: async () => 1200,
    failed: assert.fail,
    now: () => 100,
    after: (callback, delay) => {
      assert.equal(delay, 1100);
      timer = callback;
      return () => {
        timer = undefined;
      };
    },
  });
  favorite.update("alice", false);
  assert.equal(runs.length, 0);
  favorite.update("alice", true);
  favorite.update("bob", true);
  assert.equal(runs[0].signal.aborted, true);
  unblock();
  await tick();
  assert.deepEqual(
    runs.map(({ id }) => id),
    ["alice", "bob"],
  );
  assert.deepEqual(changed, ["bob"]);
  timer();
  await tick();
  assert.deepEqual(changed, ["bob", "bob"]);
  favorite.dispose();
  assert.equal(timer, undefined);
});

test("photo eviction removes least recently used unpinned files and preserves drafts", async () => {
  const removed = [];
  const entries = Array.from({ length: 3 }, (_, i) => ({
    accountId: "alice",
    key: `photo-${i}`,
    bytes: 40,
    lastUsed: i,
    pinned: i === 0,
  }));
  const cache = {
    entries: async () => entries,
    remove: async (accountId, id) => {
      removed.push([accountId, id]);
    },
  };
  assert.deepEqual(await trimFavoritePhotoCache(cache, 80), {
    bytes: 80,
    withinLimit: true,
  });
  assert.deepEqual(removed, [["alice", "photo-1"]]);
  assert.deepEqual(await trimFavoritePhotoCache(cache, 30), {
    bytes: 40,
    withinLimit: false,
  });
});

test("realtime deduplicates by name and ID, loads missing state, and drops old sessions", async () => {
  let receive;
  let reconnect;
  let stopped = 0;
  const hits = [];
  const signal = new AbortController();
  followCommunication(
    {
      subscribe(fn, again) {
        receive = fn;
        reconnect = again;
        return () => {
          stopped++;
        };
      },
    },
    "alice",
    signal.signal,
    {
      inbox: async () => hits.push("inbox"),
      thread: async (id) => hits.push(id ?? "all-threads"),
      notifications: async () => hits.push("notifications"),
    },
  );
  const message = {
    name: "message.created",
    payload: { eventId: "e", conversationId: "chat" },
  };
  receive(message);
  receive(message);
  receive({
    name: "notification.created",
    payload: { eventId: "e", recipientId: "bob" },
  });
  receive({
    name: "notification.created",
    payload: { eventId: "e", recipientId: "alice" },
  });
  const read = {
    name: "notification.read.changed",
    payload: { eventId: "r", recipientId: "alice" },
  };
  receive(read);
  receive(read);
  reconnect();
  signal.abort();
  receive(message);
  reconnect();
  assert.equal(stopped, 1);
  assert.deepEqual(hits, [
    "inbox",
    "chat",
    "notifications",
    "notifications",
    "inbox",
    "all-threads",
    "notifications",
  ]);
});

test("denied push permission never calls registration, and a stale session never opens a push", async () => {
  const controller = new AbortController();
  const scope = {
    accountId: "alice",
    sessionId: "a",
    signal: controller.signal,
  };
  assert.equal(
    await registerPushForSession(
      {
        permission: async () => "denied",
        ask: assert.fail,
        registration: assert.fail,
      },
      assert.fail,
      controller.signal,
    ),
    false,
  );
  const opens = [];
  const provider = {
    permission: async () => "undetermined",
    ask: async () => true,
    registration: async () => ({
      installationId: "device",
      expoPushToken: "token",
      platform: "ANDROID",
    }),
  };
  assert.equal(
    await registerPushForSession(
      provider,
      async (input) => {
        assert.equal(input.installationId, "device");
      },
      controller.signal,
    ),
    true,
  );
  assert.equal(
    await openPushTarget(
      scope,
      "notice",
      { accountId: "alice", sessionId: "other" },
      assert.fail,
      assert.fail,
    ),
    false,
  );
  assert.equal(
    await openPushTarget(
      scope,
      "notice",
      scope,
      async () => "chat",
      (p) => opens.push(p),
    ),
    true,
  );
  assert.equal(
    await openPushTarget(
      scope,
      "notice",
      scope,
      async () => {
        controller.abort();
        return "denied";
      },
      assert.fail,
    ),
    false,
  );
  assert.deepEqual(opens, ["chat"]);
});

test("failed delta reads back off, reset on success and stop on expired session", async () => {
  const delays = [];
  let error = 503;
  const life = createFavoriteLifecycle({
    run: async () => {
      if (error) throw { status: error };
    },
    nextRetryAt: async () => null,
    changed() {},
    failed() {},
    after: (_, ms) => {
      delays.push(ms);
      return () => {};
    },
  });
  life.update("alice", true);
  await tick();
  life.schedule();
  await tick();
  error = 0;
  life.schedule();
  await tick();
  error = 503;
  life.schedule();
  await tick();
  error = 401;
  life.schedule();
  await tick();
  assert.deepEqual(
    delays.map((d) => Math.floor(d / 1000)),
    [1, 2, 1],
  );
  life.dispose();
});

test("socket renew recovers transient failure but stops on revoked session or logout", async () => {
  const { recoverSocket } = require("../src/features/chat/data/realtime.ts");
  let attempts = 0,
    calls = 0,
    timer;
  const scope = new AbortController();
  const r = recoverSocket(
    scope.signal,
    async () => {
      if (++attempts === 1) throw Error("offline");
      if (attempts === 3) throw { status: 401 };
    },
    () => calls++,
    () => true,
    (fn) => {
      timer = fn;
      return () => {};
    },
  );
  r.rejected();
  await tick();
  timer();
  await tick();
  assert.equal(calls, 1);
  r.reset();
  r.rejected();
  await tick();
  r.resume();
  await tick();
  assert.equal(attempts, 3);
  scope.abort();
  timer();
  await tick();
  assert.equal(calls, 1);
});

test("permission revocation and reconnection respect session lifetime", async () => {
  const {
    registrationLoop,
    registerPushForSession,
  } = require("../src/features/notifications/data/push.ts");
  let online = false,
    revoked = 0;
  const scope = new AbortController();
  const schedule = registrationLoop(
    scope.signal,
    async () => {
      await registerPushForSession(
        { permission: async () => "denied" },
        assert.fail,
        scope.signal,
        async () => {
          revoked++;
        },
      );
    },
    () => online,
  );
  schedule();
  await tick();
  assert.equal(revoked, 0);
  online = true;
  schedule();
  await tick();
  assert.equal(revoked, 1);
  scope.abort();
  schedule();
  await tick();
  assert.equal(revoked, 1);
});
