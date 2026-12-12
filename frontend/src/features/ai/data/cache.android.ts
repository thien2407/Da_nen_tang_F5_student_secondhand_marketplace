import storage from "expo-sqlite/kv-store";
import type { Category } from "../../catalog/domain/CatalogRepository";
import { appConfig } from "../../../core/config/environment";
const key =
  "active-categories-v1:" + appConfig.apiOrigin + ":" + appConfig.source;
export async function cached(): Promise<readonly Category[]> {
  const rows = JSON.parse((await storage.getItemAsync(key)) ?? "[]");
  return Array.isArray(rows) &&
    rows.every((r) => typeof r?.name === "string" && typeof r?.id === "string")
    ? rows
    : [];
}
export async function remember(rows: readonly Category[]) {
  await storage.setItemAsync(key, JSON.stringify(rows));
}
