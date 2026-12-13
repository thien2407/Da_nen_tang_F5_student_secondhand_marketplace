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
  };
}
export type Api = ReturnType<typeof moderationApi>;
