const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  blank,
  validate,
  changeStatus,
  canSend,
  publish,
  search,
  toggle,
  applyQueue,
  resolve,
  restrictUntil,
} = require("../src/market.ts");
const products = require("../src/products.json");
const casio = products[1],
  draft = { ...casio, id: "", mine: true, status: "DRAFT", area: "Hải Châu" };
test("FE08–11 catalog IDs, prices, sellers and display names match the home cards", () => {
  const home = JSON.stringify(require("../src/screens/1683.json"));
  for (const i of products) {
    assert.ok(home.includes("Product / " + i.id));
    assert.ok(
      home.includes(i.title + " " + i.price.toLocaleString("vi-VN") + "đ"),
    );
    assert.ok(i.seller);
  }
  assert.equal(new Set(products.map((p) => p.id)).size, 12);
  assert.deepEqual(
    search(
      [...products, { ...casio, status: "HIDDEN" }],
      "may tinh",
      3,
      "VKU",
      "Đà Nẵng",
      0,
      400000,
      "Còn như mới",
      "Giá tăng",
    ),
    [casio],
  );
  assert.deepEqual(
    search(products, "Casio", 0, "", "Hải Châu", 0, 400000, "", "Mới nhất"),
    [],
  );
});
test("FE12–13 ordered favorites replay is idempotent after reconnect", () => {
  const q = [
    { id: "P02", save: true },
    { id: "P02", save: false },
    { id: "P02", save: true },
    { id: "P03", save: false },
  ];
  const synced = applyQueue(["P03"], q);
  assert.deepEqual(synced, ["P02"]);
  assert.deepEqual(applyQueue(synced, q), synced);
  assert.deepEqual(toggle(synced, "P02"), []);
});
test("FE14/22 existing conversations continue only for active, hidden or sold items", () => {
  for (const status of [
    "ACTIVE",
    "SOLD",
    "HIDDEN",
    "REMOVED",
    "DELETED",
    "DRAFT",
  ]) {
    const i = { ...casio, status };
    assert.equal(canSend(i, false, false), status === "ACTIVE");
    assert.equal(
      canSend(i, true, false),
      ["ACTIVE", "SOLD", "HIDDEN"].includes(status),
    );
    assert.equal(canSend(i, true, true), false);
    assert.equal(canSend({ ...i, mine: true }, false, false), false);
  }
});
test("FE16–18 publishing preserves area, input and cover, rejects invalid drafts and retries", () => {
  assert.ok(validate(blank()));
  for (const v of [
    { price: -2 },
    { price: 0.1 },
    { title: "  " },
    { description: " " },
    { photos: [] },
    { photos: Array(6).fill("x") },
    { category: 0 },
    { condition: "" },
    { area: "" },
  ])
    assert.ok(validate({ ...draft, ...v }));
  assert.equal(validate({ ...draft, price: 0 }), "");
  const once = publish(products, draft, "M1");
  assert.equal(once[0].status, "ACTIVE");
  assert.equal(once[0].area, "Hải Châu");
  assert.equal(once[0].title, draft.title);
  assert.deepEqual(once[0].photos, draft.photos);
  assert.equal(publish(once, draft, "M1"), once);
});
test("FE19–21 stale edits and owner actions cannot restore moderated or deleted listings", () => {
  const i = publish([], draft, "M1")[0];
  for (const status of ["HIDDEN", "SOLD"]) {
    const other = changeStatus(i, status);
    assert.equal(changeStatus(other, "ACTIVE").status, "ACTIVE");
    const list = [other];
    assert.equal(publish(list, i, i.id), list);
  }
  const removed = changeStatus(i, "REMOVED", true);
  assert.equal(changeStatus(removed, "ACTIVE"), removed);
  assert.equal(changeStatus(removed, "ACTIVE", true).status, "ACTIVE");
  const deleted = changeStatus(i, "DELETED");
  assert.equal(changeStatus(deleted, "ACTIVE", true), deleted);
  assert.equal(changeStatus(casio, "SOLD"), casio);
});
test("FE24 no default restriction, duration selected by admin", () => {
  for (const n of [0, -1, NaN, 1.5])
    assert.equal(restrictUntil(n, "Spam", 100), 0);
  assert.equal(restrictUntil(3, "  ", 100), 0);
  assert.equal(restrictUntil(3, "Spam", 100), 259200100);
});
test("FE15/26 both outcomes require review and a reason", () => {
  for (const accept of [false, true]) {
    const t = { status: "PENDING", item: "P14" };
    assert.equal(resolve(t, "ok", accept), t);
    const active = { ...t, status: "IN_REVIEW" };
    assert.equal(resolve(active, " ", accept), active);
    const result = resolve(active, "Đối chiếu tin", accept);
    assert.equal(result.item, "P14");
    assert.equal(result.status, accept ? "RESOLVED" : "REJECTED");
    assert.equal(resolve(result, "Thử lại", !accept), result);
  }
});
test("FE16 two incomplete drafts survive switching, preserve cover and location", () => {
  const { hasDraft, loadDraft } = require("../src/market.ts");
  assert.equal(hasDraft(blank()), false);
  const first = { ...blank(), title: "Tin A", area: "Hải Châu" };
  const next = loadDraft(first, []);
  assert.deepEqual(next.draft, blank());
  const second = { ...next.draft, photos: ["cover", "back"] };
  const previous = loadDraft(second, next.drafts, 0);
  assert.deepEqual(previous.draft, first);
  assert.deepEqual(previous.drafts, [second]);
  assert.deepEqual(loadDraft(first, previous.drafts, 0).draft, second);
});
test("FE09 local Vietnamese budget suggestions only use available public items", () => {
  const { matchRequest } = require("../src/market.ts");
  assert.deepEqual(
    matchRequest(
      [...products, { ...casio, status: "REMOVED" }],
      "Máy tính dưới 400 nghìn",
      "",
    ).map((x) => x.id),
    ["P02"],
  );
  assert.deepEqual(matchRequest(products, "laptop", "400000"), []);
});
test("FE15 seven distinct BR-08 codes", () => {
  assert.deepEqual(
    require("../src/market.ts").reasons.map((r) => r.slice(0, 3)),
    ["R01", "R02", "R03", "R04", "R05", "R06", "R07"],
  );
});
test("FR-014 keeps 20 recent distinct searches per profile", () => {
  const { rememberSearch } = require("../src/market.ts");
  let history = [];
  for (let n = 0; n < 25; n++) history = rememberSearch(history, "Tin " + n);
  assert.equal(history.length, 20);
  assert.equal(rememberSearch(history, " tin 10 ").length, 20);
  assert.equal(rememberSearch(history, " tin 10 ")[0], "tin 10");
  assert.equal(history[19], "Tin 5");
});
test("FR-023 reset expires after 15 minutes, verification after one day, a used link stays invalid", () => {
  const { emailExpiry, emailState } = require("../src/market.ts");
  for (const [flow, ms] of [
    [107, 900000],
    [89, 86400000],
  ]) {
    const expiry = emailExpiry(flow, 0);
    assert.equal(emailState(expiry, false, ms - 1), "valid");
    assert.equal(emailState(expiry, false, ms), "expired");
    assert.equal(emailState(expiry, true, 0), "used");
  }
});
