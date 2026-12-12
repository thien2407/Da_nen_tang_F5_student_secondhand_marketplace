const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const features = path.join(root, "src/features");

test("all feature domains remain independent of UI and adapters", () => {
  const dirs = fs.readdirSync(features, { withFileTypes: true }).filter(d => d.isDirectory());
  assert.ok(dirs.length >= 10);
  for (const d of dirs) {
    for (const layer of ["domain", "data", "presentation"]) {
      assert.ok(fs.statSync(path.join(features, d.name, layer)).isDirectory());
    }
    const domain = path.join(features, d.name, "domain");
    for (const f of fs.readdirSync(domain, {recursive:true}).filter(n => /\.tsx?$/.test(n))) {
      assert.doesNotMatch(fs.readFileSync(path.join(domain,f), "utf8"), /from\s+["'](?:react(?:-native)?|expo|axios|.*\/(?:data|presentation)\/)/);
    }
  }
});
test("design registry resolves to preserved assets", () => {
  const assets = JSON.parse(fs.readFileSync(path.resolve(root,"../docs/design/assets.json"),"utf8"));
  assert.equal(assets.length,160);
  for (const {name} of assets) assert.ok(fs.existsSync(path.join(root,"assets/design",name)),name);
});
