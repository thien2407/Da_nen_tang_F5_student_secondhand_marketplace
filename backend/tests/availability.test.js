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
