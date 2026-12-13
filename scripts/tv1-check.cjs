const cp = require("node:child_process"),
  assert = require("node:assert/strict");
function run(...args) {
  cp.execFileSync(process.execPath, args, { stdio: "inherit" });
}
const integration = process.argv.includes("--integration");
if (integration) {
  const url = new URL(process.env.TEST_DATABASE_URL);
  assert(
    ["127.0.0.1", "localhost"].includes(url.hostname) &&
      process.env.DATABASE_URL === url.href &&
      process.env.TV1_DISPOSABLE === "yes",
    "Use isolated local DB only",
  );
}

run("backend/scripts/check-routes.cjs");

if (integration) run("backend/scripts/db-check.cjs");

if (integration) run("backend/scripts/test-rls.cjs");

if (integration) {
  run("backend/scripts/test-catalog.cjs");
  run("backend/scripts/test-market.cjs");
}

run("scripts/check-architecture.cjs");
run("specs/001-student-marketplace/assignments/check.cjs");
run("specs/001-student-marketplace/contracts/build.cjs", "--validate");
