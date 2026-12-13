export type Notice = {
  notificationId: string;
  eventId: string;
  type: string;
  targetId: string;
  createdAt: string;
  readAt: string | null;
};

const labels: Record<string, string> = {
  MESSAGE_CREATED: "Bạn có tin nhắn mới",
  LISTING_WARNED: "Tin đăng nhận cảnh báo",
  LISTING_REMOVED: "Tin đăng đã bị gỡ",
  LISTING_RESTORED: "Tin đăng đã được khôi phục",
  REPORT_RESOLVED: "Báo cáo đã được xử lý",
  REPORT_REJECTED: "Báo cáo đã bị bác bỏ",
  USER_RESTRICTED: "Tài khoản bị hạn chế",
  USER_DISABLED: "Tài khoản đã bị khóa",
  USER_ENABLED: "Tài khoản đã được mở khóa",
  USER_RESTORED: "Tài khoản được khôi phục",
};

export const noticeTypes = Object.keys(labels);
export function noticeTitle(type: string) {
  return labels[type] ?? "Thông báo";
}

export function noticeDestination(notice: Pick<Notice, "type" | "targetId">) {
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(notice.targetId))
    return null;
  switch (notice.type) {
    case "MESSAGE_CREATED":
      return { screen: "conversation", id: notice.targetId } as const;
    case "LISTING_WARNED":
    case "LISTING_REMOVED":
    case "LISTING_RESTORED":
      return { screen: "sellerListing", id: notice.targetId } as const;
    case "REPORT_RESOLVED":
    case "REPORT_REJECTED":
      return { screen: "report", id: notice.targetId } as const;
    case "USER_RESTRICTED":
    case "USER_DISABLED":
    case "USER_ENABLED":
    case "USER_RESTORED":
      return { screen: "accountStatus" } as const;
    default:
      return null;
  }
}

export function uniqueNotifications(rows: readonly Notice[]) {
  const received = new Set<string>();
  return rows.filter((row) => {
    if (received.has(row.eventId)) return false;
    received.add(row.eventId);
    return true;
  });
}
