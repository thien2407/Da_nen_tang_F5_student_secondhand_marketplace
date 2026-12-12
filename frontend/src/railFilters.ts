import type { Layout } from "./types";

// The prototype supplies notification identifiers rather than a category field.
const labels = {
  message: "Tin nhắn",
  favorite: "Yêu thích",
  listing: "Tin đăng",
  security: "Bảo mật",
  system: "Hệ thống",
};
const categories: Record<string, keyof typeof labels> = {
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

export type SampleNotification = {
  id: string;
  title: string;
  message: string;
  time: string;
  category: string;
};

function notificationId(row: Layout) {
  return row.children
    ?.find((child) => child.action?.name.startsWith("More / N"))
    ?.action?.name.slice("More / ".length);
}

export function notificationForRow(
  row: Layout,
): SampleNotification | undefined {
  const id = notificationId(row);
  if (!id) return;
  const [title, message, time] =
    row.children?.find((child) => child.style === 568)?.children ?? [];
  if (!title?.text || !message?.text || !time?.text) return;
  return {
    id,
    title: title.text,
    message: message.text,
    time: time.text,
    category: labels[categories[id]] ?? "Thông báo",
  };
}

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
        const id = notificationId(row);
        return !id || categories[id] === selected;
      });
      if (children.length <= 1) continue;
      matches += children.length - 1;
      rows.push({ ...item, children });
    } else rows.push(item);
  }
  return { rows, empty: matches === 0 };
}
