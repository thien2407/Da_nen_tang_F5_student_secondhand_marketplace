const { test } = require("node:test");
const assert = require("node:assert/strict");

test("form validation returns normalized values or field errors", async () => {
  const { formOptions } = await import("../src/shared/hooks/formOptions.ts");
  const { z } = await import("zod");
  const options = formOptions(
    z.object({ title: z.string().trim().min(1, "Required") }),
  );
  const validate = (title) =>
    options.resolver({ title }, undefined, { fields: {}, names: ["title"] });
  assert.equal((await validate("  ")).errors.title.message, "Required");
  assert.deepEqual((await validate("  Desk ")).values, { title: "Desk" });
});

test("F02-10 form constraints before requests", () => {
  const {
    profileSchema,
    registerSchema,
    listingSchema,
  } = require("../src/shared/hooks/marketForms.ts");
  assert.equal(profileSchema.safeParse({ publicName: " " }).success, false);
  assert.equal(
    registerSchema.safeParse({ email: "bad", password: "x", publicName: "abc" })
      .error.issues.length,
    2,
  );
  const row = {
    title: "Book",
    area: "A",
    description: "used",
    price: "0",
    categoryId: "b",
    photoIds: ["a"],
    coverId: "a",
  };
  assert.ok(listingSchema.safeParse(row).success);
  assert.equal(
    listingSchema.safeParse({ ...row, coverId: "b", price: "-1" }).error.issues
      .length,
    2,
  );
});
