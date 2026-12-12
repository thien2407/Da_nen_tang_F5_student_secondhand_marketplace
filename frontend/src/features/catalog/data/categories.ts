import type { AxiosInstance } from "axios";
import type { CatalogRepository } from "../domain/CatalogRepository";

export function categories(
  api: AxiosInstance,
  source: string,
): CatalogRepository {
  if (source === "mock")
    return {
      async categories() {
        return [{ id: "b11da9f1-79ba-453d-8417-ccae3a3dfe60", name: "Sách" }];
      },
    };
  return {
    async categories() {
      const { data } = await api.get("/categories");
      const items: unknown = data?.data?.items;
      if (
        !Array.isArray(items) ||
        items.some(
          (x) => typeof x?.id !== "string" || typeof x?.name !== "string",
        )
      )
        throw new Error("Invalid category response");
      return items;
    },
  };
}
