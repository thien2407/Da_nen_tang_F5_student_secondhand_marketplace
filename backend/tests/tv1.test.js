const { actor } = require("../dist/modules/auth/service");
test("invalid bearer is refused before account lookup", async () => {
  const findUnique = jest.fn();
  await expect(
    actor({ account: { findUnique } }, "test-secret", {
      get: () => "Bearer invalid",
    }),
  ).rejects.toMatchObject({ status: 401 });
  expect(findUnique).not.toHaveBeenCalled();
});

const {
  editable,
  currentVersion,
  ownerCanChange,
} = require("../dist/modules/availability/policy");
test("only current and editable listings may change", () => {
  expect(currentVersion(3, 2)).toBe(false);
  expect(currentVersion(3, 3)).toBe(true);
  expect(editable("SOLD")).toBe(false);
  expect(editable("HIDDEN")).toBe(true);
  expect(ownerCanChange("REMOVED", "ACTIVE")).toBe(false);
});

test("admin can only restore the original allowed state", () => {
  const { canRestore } = require("../dist/modules/availability/policy");
  expect(canRestore("ADMIN", "REMOVED", "HIDDEN", "ACTIVE")).toBe(false);
  expect(canRestore("ADMIN", "REMOVED", "HIDDEN", "HIDDEN")).toBe(true);
  expect(canRestore("ADMIN", "REMOVED", "DELETED", "DELETED")).toBe(false);
});
