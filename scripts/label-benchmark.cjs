const fs = require("fs"),
  crypto = require("crypto"),
  assert = require("assert/strict");
function candidates() {
  return fs
    .readdirSync("backend/uploads")
    .filter((file) => /^demo-.*\.jpg$/.test(file))
    .map((file) => ({
      file,
      sha256: crypto
        .createHash("sha256")
        .update(fs.readFileSync("backend/uploads/" + file))
        .digest("hex"),
      expected: /book/.test(file)
        ? "Sách"
        : /jacket|backpack/.test(file)
          ? "Thời trang"
          : /lamp/.test(file)
            ? "Nội thất"
            : "Điện tử",
      reviewed: false,
    }));
}
if (!process.argv[2]) console.log(JSON.stringify(candidates(), null, 2));

function verify(rows) {
  assert.equal(rows.length, 30);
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
        r.ms >= 0 &&
        "predicted" in r,
    );
  }
}
