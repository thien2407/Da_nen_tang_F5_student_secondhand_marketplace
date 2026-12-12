const { test } = require("node:test");
const assert = require("node:assert/strict");

test("form validation returns normalized values or field errors", async () => {
  const { formOptions } = await import("../src/shared/hooks/formOptions.ts");
  const { z } = await import("zod");
  const options = formOptions(z.object({ title: z.string().trim().min(1, "Required") }));
  const validate = title => options.resolver({ title }, undefined, { fields: {}, names: ["title"] });
  assert.equal((await validate("  ")).errors.title.message, "Required");
  assert.deepEqual((await validate("  Desk ")).values, { title: "Desk" });
});
