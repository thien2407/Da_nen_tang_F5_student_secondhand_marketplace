const { settings } = require("../dist/modules/ai/config");
const result = settings.safeParse(process.env);
const missing = result.success ? [] : result.error.issues.map((x) => x.path[0]);
if (process.env.AI_ENABLED !== "true") missing.push("AI_ENABLED");
console.log(
  missing.length
    ? "Check " + missing.join(", ")
    : "Local AI configuration valid (no provider request)",
);
if (missing.length) process.exitCode = 1;
