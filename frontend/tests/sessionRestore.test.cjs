const { test } = require("node:test"),
  assert = require("node:assert/strict"),
  { randomUUID } = require("node:crypto");
const { createAppState } = require("../src/app/providers/state.ts");
const { sessionManager } = require("../src/features/auth/data/session.ts");
test("native cold start limits offline access to the saved draft owner, reconnect validates the session", async () => {
  let raw = null,
    mode = "offline";
  const storage = {
    readRefresh: async () => raw,
    writeRefresh: async (v) => {
      raw = v;
    },
    clearRefresh: async () => {
      raw = null;
    },
  };
  const data = {
    accountId: randomUUID(),
    accessToken: "access",
    refreshToken: "refresh",
  };
  const api = {
    interceptors: { response: { use() {} } },
    async post(path, body) {
      assert.equal(path, "/auth/refresh");
      assert.deepEqual(body, { refreshToken: "refresh" });
      if (mode === "offline") throw { code: "NETWORK" };
      if (mode === "expired") throw { status: 401 };
      return { data: { data } };
    },
  };
  await sessionManager(api, createAppState(), storage).accept(data);
  const state = createAppState(),
    auth = sessionManager(api, state, storage);
  await auth.restore();
  assert.equal(state.token(), null);
  assert.equal(state.session.getState().accountId, null);
  assert.equal(state.session.getState().localOwner, data.accountId);
  mode = "online";
  await auth.restore();
  assert.equal(state.token(), "access");
  assert.equal(state.session.getState().localOwner, null);
  const fresh = createAppState(),
    again = sessionManager(api, fresh, storage);
  mode = "offline";
  await again.restore();
  mode = "expired";
  await again.restore();
  assert.equal(fresh.session.getState().localOwner, null);
  assert.equal(raw, null);
  raw = "refresh";
  mode = "offline";
  await again.restore();
  assert.equal(fresh.session.getState().localOwner, null);
  await again.accept(data);
  await again.clear();
  await again.restore();
  assert.equal(fresh.session.getState().localOwner, null);
});
