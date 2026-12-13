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
  };
}
export type Api = ReturnType<typeof moderationApi>;
