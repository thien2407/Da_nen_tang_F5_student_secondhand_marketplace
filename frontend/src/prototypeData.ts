import type { Layout } from "./types";
import type { SampleNotification } from "./railFilters";

export function findLayout(
  root: Layout,
  matches: (node: Layout) => boolean,
): Layout | undefined {
  if (matches(root)) return root;
  for (const child of root.children ?? []) {
    const match = findLayout(child, matches);
    if (match) return match;
  }
}

export function mapLayout(
  root: Layout,
  update: (node: Layout) => Layout,
): Layout {
  const node = update(root);
  return node.children
    ? {
        ...node,
        children: node.children.map((child) => mapLayout(child, update)),
      }
    : node;
}
export function notificationDetail(
  root: Layout,
  notification: SampleNotification,
) {
  // The original H03 frame is the full text for this specific notification.
  if (notification.id === "N08") return root;

  return mapLayout(root, (node) => {
    if (node.style === 581) return { ...node, text: notification.category };
    if (node.style === 582) return { ...node, text: notification.time };
    if (node.style === 83) return { ...node, text: notification.title };
    const firstParagraph = node.children?.[0];
    if (node.style === 350 && firstParagraph?.style === 585) {
      return {
        ...node,
        children: [{ ...firstParagraph, text: notification.message }],
      };
    }
    return node;
  });
}

function productId(actionName?: string) {
  return actionName?.match(/^(?:Product \/|Manage item \/) (P\d+)$/)?.[1] ?? "";
}

export function createFavorites(
  home: Layout,
  list: Layout,
  management: Layout,
) {
  const catalog =
    findLayout(home, (node) => node.action?.name === "Product Grid / Home")
      ?.children ?? [];
  const initialGrid =
    findLayout(
      list,
      (node) =>
        node.children?.some((child) =>
          productId(child.children?.[0]?.action?.name),
        ) ?? false,
    )?.children ?? [];
  const initialManagement =
    findLayout(
      management,
      (node) =>
        node.children?.some((child) => productId(child.action?.name)) ?? false,
    )?.children ?? [];

  const initialIds = initialGrid.map((row) =>
    productId(row.children?.[0]?.action?.name),
  );
  const originalGridRows = new Map(
    initialIds.map((id, index) => [id, initialGrid[index]]),
  );
  const originalManagementRows = new Map(
    initialManagement.flatMap((row) => {
      const id = productId(row.action?.name);
      return id ? [[id, row] as const] : [];
    }),
  );
  const products = new Map(
    catalog.map((card) => [productId(card.action?.name), card]),
  );

  function isFavorite(changes: Record<string, boolean>, id: string) {
    return changes[id] ?? originalGridRows.has(id);
  }

  function favoriteIds(changes: Record<string, boolean>) {
    return [...new Set([...initialIds, ...Object.keys(changes)])].filter(
      (id) =>
        isFavorite(changes, id) &&
        (originalGridRows.has(id) || products.has(id)),
    );
  }

  function favoriteGrid(changes: Record<string, boolean>, sort?: string) {
    const rows = favoriteIds(changes).map((id) => {
      const original = originalGridRows.get(id);
      if (original) return original;
      const card = products.get(id)!;
      const template = initialGrid[0];
      return {
        ...template,
        children: [{ ...card, style: template.children![0].style }],
      };
    });
    const price = (row: Layout) =>
      Number(
        row.children?.[0]?.action?.label
          .match(/([\d.]+)đ/)?.[1]
          .replaceAll(".", "") ?? 0,
      );
    if (sort === "1") rows.reverse();
    if (sort === "2" || sort === "3") {
      rows.sort((a, b) =>
        sort === "2" ? price(a) - price(b) : price(b) - price(a),
      );
    }
    return rows;
  }

  function managedFavorites(changes: Record<string, boolean>) {
    const template = originalManagementRows.get(initialIds[0])!;
    const rows = favoriteIds(changes).map((id) => {
      const original = originalManagementRows.get(id);
      if (original) return original;
      const card = products.get(id)!;
      const metadata = card.children?.[1]?.children ?? [];
      const title = metadata[0]?.children?.[0]?.text ?? id;
      const price = metadata[1]?.text ?? "Giá chưa khả dụng";
      const photo = findLayout(
        card,
        (node) => node.asset?.endsWith(".png") ?? false,
      )?.asset;
      return {
        ...mapLayout(template, (node) => {
          if (node.style === 401) return { ...node, text: title };
          if (node.style === 402) return { ...node, text: price };
          if (photo && node.asset?.endsWith(".png"))
            return { ...node, asset: photo };
          return node;
        }),
        action: {
          name: "Manage item / " + id,
          label: title + " " + price + " Đang bán",
        },
      };
    });
    return [
      ...initialManagement.filter((row) => !productId(row.action?.name)),
      ...rows,
    ];
  }

  return { isFavorite, favoriteIds, favoriteGrid, managedFavorites };
}

export type SampleReport = {
  id: string;
  title: string;
  productId: string;
  reason: string;
  status: string;
};

export function sampleReport(label: string): SampleReport | undefined {
  const match = label.match(
    /^(R\d+) · (Tin đăng mẫu (P\d+)) (.+ · \d{2}\/\d{2}\/\d{4}) (Chờ xử lý|Đang xem xét|Đã xử lý|Không vi phạm)$/,
  );
  if (!match) return;
  const [, id, title, productId, reason, status] = match;
  return { id, title, productId, reason, status };
}

export function firstSampleReport(reportList: Layout) {
  const firstReportLabel = findLayout(
    reportList,
    (node) => node.action?.name === "Management Card → K07",
  )?.action?.label;
  return sampleReport(firstReportLabel ?? "")!;
}

const reportBadges: Record<string, { box: number; text: number }> = {
  "Chờ xử lý": { box: 734, text: 733 },
  "Đang xem xét": { box: 736, text: 735 },
  "Đã xử lý": { box: 760, text: 759 },
  "Không vi phạm": { box: 775, text: 753 },
};

function updateReportBadge(
  node: Layout,
  previous: string,
  status: string,
): Layout {
  const oldBadge = reportBadges[previous];
  const newBadge = reportBadges[status];
  if (!oldBadge || !newBadge) return node;
  if (node.style === oldBadge.box) return { ...node, style: newBadge.box };
  if (node.style === oldBadge.text && node.text === previous)
    return { ...node, text: status, style: newBadge.text };
  return node;
}

export function reportStatus(report: SampleReport, reviewing: boolean) {
  return reviewing && report.status === "Chờ xử lý"
    ? "Đang xem xét"
    : report.status;
}

export function reportDetails(
  root: Layout,
  defaultReport: SampleReport,
  report: SampleReport,
  reviewing: boolean,
) {
  const status = reportStatus(report, reviewing);
  return mapLayout(root, (node) => {
    if (node.text === defaultReport.id + " · " + defaultReport.title)
      return { ...node, text: report.id + " · " + report.title };
    if (node.text === defaultReport.reason)
      return { ...node, text: report.reason };
    const updated = updateReportBadge(node, defaultReport.status, status);
    if (!updated.children) return updated;
    return {
      ...updated,
      children: updated.children.filter((child) => {
        if (child.action?.label === "Bắt đầu xem xét")
          return status === "Chờ xử lý";
        if (child.action?.label.startsWith("Người dùng liên quan"))
          return report.id === defaultReport.id;
        return true;
      }),
    };
  });
}

export function reportedListing(root: Layout, report: SampleReport) {
  return mapLayout(root, (node) => {
    if (node.text === "Giáo trình tiếng Anh B1")
      return { ...node, text: report.title };
    if (node.text?.startsWith("P01 ·"))
      return { ...node, text: report.productId };
    if (node.text === "Đang bán") return { ...node, text: "Có báo cáo" };
    if (node.text === "Trạng thái hiển thị hiện tại của tin đăng.")
      return {
        ...node,
        text: "Tin đăng liên quan đến báo cáo " + report.id + ".",
      };
    if (node.children) {
      return {
        ...node,
        children: node.children.filter(
          (child) =>
            !child.text?.startsWith("Đăng 03/12/2026") &&
            !child.action?.label.startsWith("Người bán Nguyễn Minh Anh"),
        ),
      };
    }
    return node;
  });
}

export function updateReportRows(
  root: Layout,
  reviewing: Record<string, boolean>,
) {
  return mapLayout(root, (node) => {
    const report = sampleReport(node.action?.label ?? "");
    if (!node.action || !report || !reviewing[report.id]) return node;
    const status = reportStatus(report, true);
    return {
      ...mapLayout(node, (part) =>
        updateReportBadge(part, report.status, status),
      ),
      action: {
        ...node.action,
        label: node.action.label.slice(0, -report.status.length) + status,
      },
    };
  });
}
