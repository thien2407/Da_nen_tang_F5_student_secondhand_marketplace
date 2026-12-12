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
