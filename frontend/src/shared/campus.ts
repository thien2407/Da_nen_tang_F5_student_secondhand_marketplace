// The public selectors receive id and name only. Aliases never create selectable records.
const aliases: Record<string, string> = {
  "bach khoa": "DUT DHBK BK",
  "kinh te": "DUE DHKT",
  "su pham": "UED DHSP",
  "ngoai ngu": "UFL UFLS DHNN",
  "su pham ky thuat": "UTE DHSPKT SPKT",
  "cong nghe thong tin va truyen thong viet han": "VKU CNTT",
};
function fold(s: string) {
  return s
    .normalize("NFD")
    .toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\bdai hoc\b/g, "dh");
}
function keys(name: string) {
  const normalized = fold(name);
  if (/\bvku\b/.test(normalized))
    return aliases["cong nghe thong tin va truyen thong viet han"];
  const base = normalized
    .replace(/^(truong )?dh /, "")
    .replace(/ (dut|due|ued|ufl|ute)$/, "");
  return Object.prototype.hasOwnProperty.call(aliases, base)
    ? aliases[base]
    : "";
}
export function schoolLabel(name: string) {
  const code = keys(name)?.split(" ")[0];
  return code && !fold(name).split(" ").includes(code.toLowerCase())
    ? name + " (" + code + ")"
    : name;
}
export function matchesCampus(name: string, term: string) {
  if (!term.trim()) return true;
  const query = fold(term).replace(/^truong dh /, "dh ");
  if (!query) return false;
  const normalized = fold(name);
  const tags = keys(name)?.toLowerCase().split(" ") ?? [];
  if (
    tags.includes("vku") &&
    query.length > 2 &&
    "dh cong nghe thong tin va truyen thong viet han".includes(query)
  )
    return true;
  return normalized.includes(query) || tags.includes(query);
}

export function campusOptions<T extends { name: string }>(
  items: readonly T[],
  term: string,
) {
  const campuses: T[] = [],
    others: T[] = [];
  for (const item of items) {
    if (matchesCampus(item.name, term))
      (keys(item.name) ? campuses : others).push(item);
  }
  return [...campuses, ...others];
}
