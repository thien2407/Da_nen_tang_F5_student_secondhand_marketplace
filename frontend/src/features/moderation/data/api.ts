import type { AxiosInstance } from "axios";
import type { QueryClient } from "@tanstack/react-query";
import type {
  Stats,
  Filters,
  Report,
  Case,
  Listing,
  Detail,
  Category,
  User,
  UserDetail,
  Log,
  Reason,
} from "../domain/useCases";
type Profile = Pick<User, "id" | "role" | "restriction">;
export function moderationApi(api: AxiosInstance) {
  const get = async <T>(url: string, params?: Filters): Promise<T> =>
    (await api.get(url, { params })).data.data;
  const list = async <T>(url: string, params: Filters) => {
    const { data } = await api.get(url, { params });
    return {
      items: data.data.items as T[],
      next: data.meta?.nextCursor as string | null,
    };
  };
  const send = async <T>(
    method: "post" | "patch" | "delete",
    url: string,
    data?: unknown,
  ): Promise<T> => (await api.request({ method, url, data })).data.data;
  return {
    me: () => get<Profile>("/me"),
    stats: (q: Filters) => get<Stats>("/admin/dashboard", q),
    users: (q: Filters) => list<User>("/admin/users", q),
    user: (id: string) => get<UserDetail>("/admin/users/" + id),
    restrict: (
      id: string,
      body: {
        reason: string;
        severity: string;
        violationType: string;
        endsAt: string;
      },
    ) => send("post", "/admin/users/" + id + "/restrictions", body),
    restore: (id: string, restrictionId: string, reason: string) =>
      send("delete", "/admin/users/" + id + "/restrictions/current", {
        reason,
        restrictionId,
      }),
    status: (id: string, status: "ACTIVE" | "DISABLED", reason: string) =>
      send("patch", "/admin/users/" + id + "/status", { status, reason }),
    listings: (q: Filters) => list<Listing>("/admin/listings", q),
    listing: (id: string) => get<Detail>("/admin/listings/" + id),
    moderate: (
      row: Listing,
      action: "WARN" | "REMOVE" | "RESTORE",
      reason: string,
    ) =>
      send("post", "/admin/listings/" + row.id + "/moderation", {
        action,
        reason,
        version: row.version,
      }),
    subject: (id: string) =>
      get<import("../../catalog/domain/Browse").Product>("/listings/" + id),
    reports: (q: Filters) => list<Report>("/admin/reports", q),
    report: (id: string) => get<Case>("/admin/reports/" + id),
    outcome: (id: string) => get<Report>("/me/reports/" + id),
    submit: (body: {
      listingId: string;
      reason: Reason;
      description?: string;
      evidenceId?: string;
    }) => send<Report>("post", "/reports", body),
    review: (id: string) => send("patch", "/admin/reports/" + id + "/review"),
    resolve: (
      id: string,
      status: "RESOLVED" | "REJECTED",
      reason: string,
      moderation?: {
        action: "WARN" | "REMOVE";
        version: number;
        reason: string;
      },
    ) =>
      send("patch", "/admin/reports/" + id + "/resolution", {
        status,
        reason,
        moderation,
      }),
    async image(id: string) {
      const { data } = await api.get<Blob>("/media/images/" + id, {
        responseType: "blob",
      });
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(Error("Không đọc được ảnh."));
        reader.readAsDataURL(data);
      });
    },
    categories: (q: Filters) => list<Category>("/admin/categories", q),
    create: (name: string) => send("post", "/admin/categories", { name }),
    category: (c: Category, patch?: { name?: string; status?: string }) =>
      send(patch ? "patch" : "delete", "/admin/categories/" + c.id, {
        expectedName: c.name,
        expectedStatus: c.status,
        ...patch,
      }),
    logs: (q: Filters) => list<Log>("/admin/audit-logs", q),
    log: (id: string) => get<Log>("/admin/audit-logs/" + id),
  };
}
export type Api = ReturnType<typeof moderationApi>;
export function refresh(client: QueryClient) {
  return client.invalidateQueries({
    predicate: (q) =>
      [
        "moderation",
        "public",
        "categories",
        "me",
        "my-listings",
        "favorites",
        "chat",
        "notifications",
        "listings",
      ].includes(String(q.queryKey[0])),
  });
}
