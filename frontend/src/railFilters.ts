import type { Layout } from "./types";

// The prototype supplies notification identifiers rather than a category field.
const categories: Record<string, string> = {
  N01: "message",
  N02: "favorite",
  N03: "listing",
  N04: "message",
  N05: "listing",
  N06: "favorite",
  N07: "security",
  N08: "system",
  N09: "system",
  N10: "system",
};

export function filterRail(items: Layout[], selected: string) {
  if (!selected) return { rows: items, empty: false };
  let matches = 0;
  const rows: Layout[] = [];
  for (const item of items) {
    if (item.action?.name.startsWith("Management Card")) {
      const status = selected === "Đã ẩn" ? "Người bán đã ẩn" : selected;
      if (!item.action.label.endsWith(status)) continue;
      matches++;
    }
    if (item.style === 575 && item.children) {
      const children = item.children.filter((row) => {
        const more = row.children?.find((c) =>
          c.action?.name.startsWith("More / N"),
        );
        return !more || categories[more.action!.name.slice(-3)] === selected;
      });
      if (children.length <= 1) continue;
      matches += children.length - 1;
      rows.push({ ...item, children });
    } else rows.push(item);
  }
  return { rows, empty: matches === 0 };
}
