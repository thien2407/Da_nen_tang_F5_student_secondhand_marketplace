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
