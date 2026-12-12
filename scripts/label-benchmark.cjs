const fs = require("fs"),
  crypto = require("crypto"),
  assert = require("assert/strict");
function candidates() {
  return ["backend/uploads", "docs/qa/fixtures"]
    .flatMap((dir) =>
      fs
        .readdirSync(dir)
        .filter(
          (name) =>
            name.endsWith(".jpg") &&
            (dir !== "backend/uploads" || name.startsWith("demo-")),
        )
        .map((name) => dir + "/" + name),
    )
    .map((file) => ({
      file,
      sha256: crypto
        .createHash("sha256")
        .update(fs.readFileSync(file))
        .digest("hex"),
      expected: /book/.test(file)
        ? "Sách mẫu"
        : /jacket|backpack/.test(file)
          ? "Thời trang"
          : /lamp/.test(file)
            ? "Nội thất"
            : "Điện tử",
      reviewed: false,
    }));
}
if (require.main === module && !process.argv[2])
  console.log(JSON.stringify(candidates(), null, 2));

function verify(rows) {
  assert.equal(rows.length, 30);
  const manifest = new Map(candidates().map((r) => [r.sha256, r.expected]));
  for (const row of rows)
    assert.equal(
      row.expected,
      manifest.get(row.sha256),
      "Unknown image or inconsistent label",
    );
  assert.equal(new Set(rows.map((r) => r.sha256)).size, 30);
  assert(new Set(rows.map((r) => r.expected)).size >= 3);
  for (const r of rows) {
    assert(
      r.reviewed === true &&
        r.offline === true &&
        r.physical === true &&
        r.device &&
        r.expected &&
        /^[a-f0-9]{64}$/.test(r.sha256) &&
        Number.isFinite(r.ms) &&
        r.ms > 0 &&
        "predicted" in r,
    );
  }
}

function score(rows) {
  const correct = rows.filter((r) => r.predicted === r.expected).length,
    fast = rows.filter((r) => r.ms <= 3000).length;
  return {
    total: rows.length,
    correct,
    fast,
    meanMs: rows.reduce((a, r) => a + r.ms, 0) / rows.length,
  };
}

function meetsTarget(result) {
  return result.total === 30 && result.correct >= 24 && result.fast >= 27;
}
module.exports = { candidates, verify, score, meetsTarget };
if (require.main === module && process.argv[2]) {
  const data = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
  assert(data.length);
  for (const [device, rows] of Object.entries(
    Object.groupBy(data, (r) => r.device),
  )) {
    verify(rows);
    const result = score(rows);
    console.log(device, result);
    for (const [name, subset] of Object.entries(
      Object.groupBy(rows, (r) => r.expected),
    ))
      console.log(name, score(subset));
    if (!meetsTarget(result)) process.exitCode = 1;
  }
}
