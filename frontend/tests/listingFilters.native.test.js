import { test, expect } from "@jest/globals";
import { matching } from "../src/features/listings/presentation/sort";
import { conditions } from "../src/features/listings/presentation/conditions";
const rows = ["ACTIVE", "SOLD", "HIDDEN", "REMOVED", "DELETED"].map(
  (status, i) => ({
    status,
    id: String(i),
    title: i === 1 ? "Sách cũ" : "Máy tính",
    priceVnd: [350, 100, 200, 400, 50][i],
  }),
);
test("UI-05 owner results exclude deleted, retain removed, and never mutate server order", () => {
  expect(matching(rows, "ALL", "", 2).map((x) => x.id)).toEqual([
    "1",
    "2",
    "0",
    "3",
  ]);
  expect(matching(rows, "ALL", " MÁY ", 3).map((x) => x.id)).toEqual([
    "3",
    "0",
    "2",
  ]);
  expect(matching(rows, "SOLD", "sách", 1)).toEqual([rows[1]]);
  expect(matching(rows, "ALL", "", 0, "2")[0]).toBe(rows[2]);
  expect(rows.map((x) => x.id)).toEqual(["0", "1", "2", "3", "4"]);
});
test("UI-05 condition choices preserve enum values", () =>
  expect(conditions.map((x) => x.id)).toEqual([
    "NEW",
    "LIKE_NEW",
    "GOOD",
    "FAIR",
    "POOR",
  ]));
