import { historyHint } from "../src/app/navigation/viewed";
import {
  releaseUpload,
  missingUpload,
  rejectedMedia,
} from "../src/features/listings/presentation/mediaLifecycle";
import { expect, test } from "@jest/globals";
import {
  latestInventory,
  initialEdit,
  ownedError,
  toForm,
} from "../src/features/listings/presentation/owned";
test("H11.01 · edit uses owner version and notification never opens editor", () => {
  const row = { id: "x", status: "ACTIVE", version: 7, priceVnd: 9000 };
  expect(initialEdit(row, "edit").version).toBe(7);
  expect(toForm(row).price).toBe("9000");
  expect(initialEdit(row, "notification")).toBeNull();
  expect(initialEdit({ ...row, status: "REMOVED" }, "edit")).toBeNull();
  expect(ownedError(404)).not.toEqual(ownedError(403));
});

test("H11.02 · only remove new uploads once, keep linked assets", async () => {
  const owned = new Set(["temp"]),
    calls = [];
  for (const id of ["linked", "temp", "temp"])
    await releaseUpload(id, owned, async (key) => {
      calls.push(key);
      throw Error("offline");
    });
  expect(calls).toEqual(["temp"]);
});
test("H11.02 · only definitive missing media allows replacement", async () => {
  expect(
    rejectedMedia(Object.assign(Error("Ảnh không khả dụng."), { status: 403 })),
  ).toBe(true);
  expect(rejectedMedia(Error("NETWORK"))).toBe(false);
  expect(
    await missingUpload(async () => {
      throw { status: 404 };
    }),
  ).toBe(true);
  await expect(
    missingUpload(async () => {
      throw Error("NETWORK");
    }),
  ).rejects.toThrow("NETWORK");
});
test("H11.06 · empty, offline and filtered viewed history are distinct", () => {
  expect(historyHint(0, 0, false)).toMatch(/thiết bị/);
  expect(historyHint(0, 0, true)).toMatch(/chưa xem/);
  expect(historyHint(2, 0, true)).toMatch(/Không tìm/);
  expect(historyHint(2, 1, false)).toBe("");
});

test("H11.08 · reconcile newer owner detail without changing order or cached list", () => {
  const other = { id: "other", version: 1 },
    old = { id: "a", status: "ACTIVE", version: 1 },
    fresh = { ...old, status: "HIDDEN", version: 2 };
  const rows = [other, old];
  expect(latestInventory(rows, fresh)).toEqual([other, fresh]);
  expect(rows[1]).toBe(old);
  expect(latestInventory([fresh], old)).toEqual([fresh]);
  expect(latestInventory(rows, { ...old, title: "equal" })).toBe(rows);
  expect(latestInventory([], fresh)).toEqual([fresh]);
  expect(latestInventory(undefined, fresh)).toEqual([fresh]);
  expect(latestInventory(rows)).toBe(rows);
});

test("FE16.07 · removing a browser photo never sends its bytes to the API", async () => {
  const owned = new Set(["data:image/jpeg;base64,abc", "blob:local", "file:///local.jpg"]);
  const calls = [];
  for (const id of owned) await releaseUpload(id, owned, async key => calls.push(key));
  expect(calls).toEqual([]);
});
