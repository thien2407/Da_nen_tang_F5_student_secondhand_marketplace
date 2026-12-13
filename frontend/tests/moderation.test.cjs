test("C05 mock · Unicode limit and optional fields", async () => {
  const { draft } =
    await import("../src/features/moderation/domain/useCases.ts");
  assert.equal(draft(id, "R01", " ").description, undefined);
  assert.doesNotThrow(() => draft(id, "R02", "📷".repeat(500)));
  assert.throws(() => draft(id, "R02", "a".repeat(501)));
});
