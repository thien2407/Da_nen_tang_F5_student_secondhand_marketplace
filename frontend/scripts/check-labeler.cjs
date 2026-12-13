const assert = require("node:assert/strict"),
  fs = require("fs"),
  path = require("path");
const root = path.resolve(__dirname, ".."),
  pkg = require("../package.json"),
  config = require("../eas.json");
assert.match(pkg.dependencies.expo, /58\./);
assert(pkg.dependencies["expo-dev-client"]);
assert(config.build.development.developmentClient);
for (const file of [
  "modules/vku-labeler/expo-module.config.json",
  "modules/vku-labeler/android/build.gradle",
])
  assert(fs.existsSync(path.join(root, file)), file);
console.log(
  "SDK 58 development configuration present. Native compilation and device inference still required.",
);
