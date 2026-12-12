const {
  chatAllowed,
  ownerCanChange,
  canRestore,
  accountCanWrite,
} = require("../dist/modules/availability/policy");
test("stale listing cannot initiate contact", () => {
  for (const s of ["SOLD", "HIDDEN", "REMOVED", "DELETED"])
    expect(chatAllowed(s, "create", true, false)).toBe(false);
});

test("participants only and history retained", () => {
  for (const s of ["ACTIVE", "SOLD", "HIDDEN", "REMOVED", "DELETED"]) {
    expect(chatAllowed(s, "read", false, false)).toBe(false);
    expect(chatAllowed(s, "read", true, true)).toBe(true);
    expect(chatAllowed(s, "send", true, false)).toBe(
      !["REMOVED", "DELETED"].includes(s),
    );
  }
});

test("restriction lifted", () => {
  for (const b of [true, false]) {
    expect(accountCanWrite("ACTIVE", b)).toBe(!b);
    expect(chatAllowed("ACTIVE", "send", true, b)).toBe(!b);
  }
  expect(accountCanWrite("DISABLED", false)).toBe(false);
  expect(canRestore("ADMIN", "REMOVED", "SOLD", "SOLD")).toBe(true);
  expect(canRestore("USER", "REMOVED", "SOLD", "SOLD")).toBe(false);
});

test("deleted is terminal", () => {
  for (const s of ["ACTIVE", "SOLD", "HIDDEN", "REMOVED", "DELETED"]) {
    expect(ownerCanChange("DELETED", s)).toBe(false);
    expect(canRestore("ADMIN", "DELETED", s, s)).toBe(false);
  }
});
