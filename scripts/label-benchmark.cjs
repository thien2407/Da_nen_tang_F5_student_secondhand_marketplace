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
