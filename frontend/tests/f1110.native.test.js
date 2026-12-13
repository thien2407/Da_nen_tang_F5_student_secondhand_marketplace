import {
  releaseUpload,
  missingUpload,
  rejectedMedia,
} from "../src/features/listings/presentation/mediaLifecycle";
import { expect, test } from "@jest/globals";
import {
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
