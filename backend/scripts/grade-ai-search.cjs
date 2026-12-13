const { isDeepStrictEqual } = require("node:util");
const { readFileSync } = require("node:fs");
const cases = [];
function add(question, keyword, fields) {
  cases.push({
    id: cases.length + 1,
    question,
    expected: { keyword, ...fields },
  });
}
add("Laptop dưới 7 triệu", "laptop", { maxPrice: 6999999 });
add("Laptop tối đa 7 triệu", "laptop", { maxPrice: 7000000 });
add("Bàn học từ 200k đến 500k", "bàn học", {
  minPrice: 200000,
  maxPrice: 500000,
});
add("Tai nghe trên 150 nghìn", "tai nghe", { minPrice: 150001 });
add("Chuột không quá 250k", "chuột", { maxPrice: 250000 });
add("Điện thoại tối thiểu 2 triệu", "điện thoại", { minPrice: 2000000 });
add("Máy tính bảng dưới 3,5 triệu", "máy tính bảng", { maxPrice: 3499999 });
add("Máy in từ 1 triệu", "máy in", { minPrice: 1000000 });
add("Đèn bàn 100k–300k", "đèn bàn", { minPrice: 100000, maxPrice: 300000 });
add("Màn hình không vượt quá 1.500.000 đ", "màn hình", { maxPrice: 1500000 });
add("Bàn phím mới hoàn toàn", "bàn phím", { condition: "NEW" });
add("Balo như mới", "balo", { condition: "LIKE_NEW" });
add("Máy ảnh tình trạng tốt", "máy ảnh", { condition: "GOOD" });
add("Quạt như mới dưới 200k", "quạt", {
  condition: "LIKE_NEW",
  maxPrice: 199999,
});
add("Tủ mới hoàn toàn tối đa 800k", "tủ", {
  condition: "NEW",
  maxPrice: 800000,
});
add("Sách sắp xếp giá tăng dần", "sách", { sort: "price_asc" });
add("Loa giá cao đến thấp", "loa", { sort: "price_desc" });
add("Xe đạp đăng mới nhất", "xe đạp", { sort: "newest" });
add("Ghế dưới 500k giá thấp trước", "ghế", {
  sort: "price_asc",
  maxPrice: 499999,
});
add("Ổ cứng từ 200k giá giảm dần", "ổ cứng", {
  sort: "price_desc",
  minPrice: 200000,
});
for (const keyword of [
  "laptop",
  "giáo trình",
  "xe đạp",
  "bàn học",
  "tai nghe",
]) {
  add("Tìm " + keyword + " của người bán trường VKU", keyword, {
    schoolId: "school",
  });
  add("Tìm " + keyword + " giao dịch tại khu vực X", keyword, {
    areaId: "area",
  });
}
function grade(records, refs) {
  if (!Array.isArray(records) || records.length !== 30)
    throw Error("Cần đủ 30 phản hồi");
  const failed = [];
  for (const { id, question, expected } of cases) {
    const matches = records.filter((row) => row.id === id);
    const row = matches[0];
    if (
      matches.length !== 1 ||
      row.question !== question ||
      !row.filters ||
      row.notice ||
      row.error
    ) {
      failed.push(id);
      continue;
    }
    const actual = { sort: "newest", ...row.filters };
    if (typeof actual.keyword === "string")
      actual.keyword = actual.keyword.trim().normalize("NFC").toLowerCase();
    const target = { sort: "newest", ...expected };
    for (const key of ["schoolId", "areaId"])
      if (target[key]) target[key] = refs[key];
    if (!isDeepStrictEqual(actual, target)) failed.push(id);
  }
  return { correct: 30 - failed.length, failed, pass: failed.length <= 3 };
}
if (require.main === module) {
  const file = process.argv[2];
  if (!file)
    console.log(
      JSON.stringify(
        cases.map(({ id, question }) => ({ id, question })),
        null,
        2,
      ),
    );
  else {
    const { records, refs } = JSON.parse(readFileSync(file, "utf8"));
    const uuid = require("zod").z.uuid();
    uuid.parse(refs.schoolId);
    uuid.parse(refs.areaId);
    const result = grade(records, refs);
    console.log(result);
    if (!result.pass) process.exitCode = 1;
  }
}
module.exports = { cases, grade };
