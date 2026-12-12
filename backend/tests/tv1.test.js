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
