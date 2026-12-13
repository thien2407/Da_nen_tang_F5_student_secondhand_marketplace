const fs = require("node:fs"),
  assert = require("node:assert/strict"),
  yaml = require("../frontend/node_modules/js-yaml");
const { jobs } = yaml.load(
  fs.readFileSync(".github/workflows/release.yml", "utf8"),
);
assert.equal(jobs.signed.needs, "checks");
assert.match(jobs.signed.if, /result == 'success'/);
const steps = jobs.signed.steps,
  build = steps.find((s) => s.run?.includes("fastlane android")).run;
assert(steps.at(-1).uses.startsWith("actions/upload-artifact@"));
assert(!steps.at(-1).if);
assert.match(build, /set -euo pipefail/);
assert(
  build.indexOf("fastlane android") < build.indexOf("verify --print-certs"),
);
assert(build.includes("grep -Fx"));
for (const key of [
  "KEYSTORE_BASE64",
  "STORE_PASSWORD",
  "KEY_ALIAS",
  "KEY_PASSWORD",
  "SIGNING_SHA256",
])
  assert(build.includes(key + ":?"));
assert(!steps.some((s) => s["continue-on-error"]));
console.log("Static gates verified. Live workflow runs required.");
