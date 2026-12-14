export const reasons = {
  R01: "Lừa đảo hoặc gian lận",
  R02: "Sản phẩm bị cấm",
  R03: "Thông tin sai sự thật",
  R04: "Hình ảnh không phù hợp",
  R05: "Spam hoặc đăng trùng",
  R06: "Giá không chính xác",
  R07: "Lý do khác",
};
export type Reason = keyof typeof reasons;
export type Report = {
  id: string;
  listingId: string;
  status: string;
  reason: Reason;
  createdAt: string;
  decisionReason?: string | null;
  title?: string;
};
export function draft(
  listingId: string,
  reason: Reason,
  description: string,
  evidenceId?: string,
) {
  if (Array.from(description).length > 500)
    throw Error("Mô tả tối đa 500 ký tự.");
  return {
    listingId,
    reason,
    description: description.trim() || undefined,
    evidenceId,
  };
}
export type Stats = {
  users: number;
  listings: number;
  reports: number;
  pending: number;
  restricted: number;
};
export type Filters = Record<string, string | undefined>;
export function timeRange(days: number, now = Date.now()): Filters {
  return days
    ? {
        from: new Date(now - days * 86400000).toISOString(),
        to: new Date(now).toISOString(),
      }
    : {};
}
type Person = { id: string; publicName: string };
type Restriction = {
  id: string;
  endsAt: string;
  reason: string;
  violationType: string;
  severity: string;
};
export type User = Person & {
  status: string;
  role: string;
  restriction: Restriction | null;
  createdAt: string;
};
export type UserDetail = User & { listings: number; reports: number };
export function localMinute(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-") +
    " " +
    pad(d.getHours()) +
    ":" +
    pad(d.getMinutes())
  );
}
export function until(input: string) {
  const raw = input.trim();
  const value = raw.length === 10 ? raw + " 23:59" : raw;
  if (!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(value)) return;
  const d = new Date(value.replace(" ", "T") + ":00");
  if (d.getTime() > Date.now() && localMinute(d) === value)
    return d.toISOString();
}
export type Listing = {
  id: string;
  title: string;
  seller: Person;
  priceVnd: number;
  status: string;
  version: number;
  createdAt: string;
};
export type Detail = Listing & {
  description: string;
  previousStatus?: string;
  photoIds: string[];
};
export type Case = Report & {
  listing: Listing;
  reporter: Person;
  description?: string;
  evidenceId?: string;
};
export type Category = {
  id: string;
  name: string;
  status: string;
  used: boolean;
};
export type Log = {
  id: string;
  targetId: string;
  actorId: string;
  action: string;
  reason: string;
  createdAt: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
};
export const pages = {
  C05: "Báo cáo vi phạm",
  H03: "Kết quả báo cáo",
  K01: "Tổng quan",
  K02: "Tài khoản",
  K03: "Chi tiết tài khoản",
  K04: "Tin đăng",
  K05: "Kiểm duyệt tin",
  K06: "Báo cáo",
  K07: "Chi tiết báo cáo",
  K08: "Danh mục",
  K11: "Nhật ký quản trị",
};
export type Page = keyof typeof pages;
export type Destination = { page: Page; id?: string; filters?: Filters };
export function permitted(page: Page, role: string) {
  return (
    Object.hasOwn(pages, page) &&
    (role === "ADMIN" || page === "C05" || page === "H03")
  );
}
export function validRoute({ page, id }: Destination) {
  if (!Object.hasOwn(pages, page)) return false;
  const detail = ["C05", "H03", "K03", "K05", "K07"].includes(page);
  if (!id) return !detail;
  return (
    (detail || page === "K11") &&
    /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)
  );
}

export function restrictionField(value: string, max: number) {
  const length = Array.from(value.trim()).length;
  const error = value.includes("\0")
    ? "Ký tự không hợp lệ"
    : length > max
      ? "Vượt giới hạn"
      : length === 0
        ? "Bắt buộc nhập"
        : "";
  return {
    invalid: !!error,
    hint: length + "/" + max + (error ? " · " + error : ""),
  };
}
