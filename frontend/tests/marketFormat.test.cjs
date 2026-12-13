const test = require("node:test");
const assert = require("node:assert/strict");

test("H10.18.04 offline and comparison use Vietnamese dates and prices", async () => {
  const { marketTime, money, offlineCaption } =
    await import("../src/shared/marketFormat.ts");
  const at = new Date(2026, 11, 14, 18, 45).getTime();
  assert.match(marketTime(at), /14\/12\/2026/);
  assert.equal(money(6500000), "6.500.000 ₫");
  assert.equal(money(0), "0 ₫");
  assert.equal(offlineCaption(500000, at),
    "500.000 ₫ · Bản lưu ngoại tuyến lúc " + marketTime(at));
});
