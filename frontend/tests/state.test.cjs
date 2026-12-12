const { test } = require("node:test");
const assert = require("node:assert/strict");

test("account switches clear cached responses, selection and filters", async () => {
  const { createAppState } = await import("../src/app/providers/state.ts");
  const { session, filters, selection, queryClient, changeAccount } = createAppState();
  changeAccount("first");
  filters.setState({ search: "book" });
  selection.setState({ listingId: "sample" });
  queryClient.setQueryData(["first", "listings"], ["item"]);
  changeAccount("first");
  assert.equal(filters.getState().search, "book");
  changeAccount("second");
  assert.equal(session.getState().accountId, "second");
  assert.equal(filters.getState().search, "");
  assert.equal(selection.getState().listingId, null);
  assert.equal(queryClient.getQueryData(["first", "listings"]), undefined);
  changeAccount(null);
  assert.equal(session.getState().accountId, null);
});
