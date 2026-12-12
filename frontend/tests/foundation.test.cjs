const test = require("node:test");
const assert = require("node:assert/strict");

test("feature registry matches actual feature folders",async()=>{
  const {features}=await import("../src/app/bootstrap/features.ts");
  const dirs=require("node:fs").readdirSync("src/features",{withFileTypes:true});
  assert.deepEqual(Object.keys(features).sort(),dirs.filter(d=>d.isDirectory()).map(d=>d.name).sort());
});
